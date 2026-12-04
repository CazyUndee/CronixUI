#!/usr/bin/env node
/**
 * Dependency vulnerability audit against the npm registry advisory database.
 *
 * Why this exists: `npm audit` cannot run in this repo (the nested packages
 * are inside the root `workspaces` array but the root has no lockfile, so
 * npm walks up and fails with ENOLOCK — see the monorepo-layout host task).
 * This script queries the registry's bulk advisory endpoint directly for
 * every package pinned in a package-lock.json (cycle-7 method, persisted).
 *
 * Exit codes: 0 = clean (or only accepted advisories), 1 = findings,
 *            2 = usage/network error.
 *
 * Usage: node scripts/audit-deps.mjs [lockfile ...]
 *        (default: packages/react/package-lock.json, packages/typescript/package-lock.json)
 */

'use strict';

const fs = require('fs');
const https = require('https');
const path = require('path');

const ROOT = path.join(__dirname, '..');

/** Advisory ids accepted with justification (dev-only, no fix available...). */
const ACCEPTED = new Set([
  // deepmerge@4.3.1 LOW prototype-poisoning (dev-only via jest-config):
  // no patched release exists upstream (latest is 4.3.1) — accepted cycle 7.
  'deepmerge@4.3.1',
]);

function postBulk(chunk) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify(chunk); // { name: [version] }
    const req = https.request({
      hostname: 'registry.npmjs.org',
      path: '/-/npm/v1/security/advisories/bulk',
      method: 'POST',
      headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(body) },
    }, (res) => {
      let data = '';
      res.on('data', (d) => (data += d));
      res.on('end', () => {
        if (res.statusCode === 400) return reject(new Error('bulk endpoint rejected payload (need {"name":["version"]} form)'));
        if (res.statusCode !== 200) return reject(new Error('registry returned ' + res.statusCode));
        try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

async function auditLockfile(file) {
  const lock = JSON.parse(fs.readFileSync(file, 'utf8'));
  const deps = {};
  for (const [k, v] of Object.entries(lock.packages || {})) {
    if (v.version && k) deps[k.replace(/^node_modules\//, '')] = v.version;
  }
  const names = Object.keys(deps).filter(Boolean).sort();
  if (names.length === 0) return { file, findings: [] };

  const results = {};
  for (let i = 0; i < names.length; i += 100) {
    const chunk = {};
    for (const n of names.slice(i, i + 100)) chunk[n] = [deps[n]];
    Object.assign(results, await postBulk(chunk));
  }
  const findings = [];
  for (const [name, advisories] of Object.entries(results)) {
    for (const adv of advisories) {
      findings.push({
        severity: adv.severity,
        pkg: `${name}@${deps[name]}`,
        accepted: ACCEPTED.has(`${name}@${deps[name]}`),
        title: adv.title,
        url: adv.url,
      });
    }
  }
  return { file, findings };
}

(async () => {
  const args = process.argv.slice(2);
  const lockfiles = args.length
    ? args
    : ['packages/react/package-lock.json', 'packages/typescript/package-lock.json'];

  let total = 0;
  let unaccepted = 0;
  for (const rel of lockfiles) {
    const file = path.join(ROOT, rel);
    if (!fs.existsSync(file)) {
      console.error(`skipping ${rel}: not found`);
      continue;
    }
    const { findings } = await auditLockfile(file);
    for (const f of findings) {
      total++;
      const tag = f.accepted ? 'ACCEPTED' : f.severity.toUpperCase();
      if (!f.accepted) unaccepted++;
      console.log(`${tag.padEnd(10)} ${f.pkg.padEnd(24)} ${f.title} (${f.url})`);
    }
  }
  console.log('');
  if (total === 0) {
    console.log('No known advisories for any locked dependency.');
    process.exit(0);
  }
  console.log(`${total} advisory/findings total, ${unaccepted} unaccepted.`);
  process.exit(unaccepted > 0 ? 1 : 0);
})().catch((e) => {
  console.error('audit failed:', e.message);
  process.exit(2);
});
