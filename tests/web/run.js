#!/usr/bin/env node
/**
 * Runs the browser-side (node) test suites: everything under tests/web/.
 *
 * These are zero-dependency node suites (vm-based DOM shims, no jest), so
 * they run anywhere node runs — including CI's bare checkout — and take
 * seconds. They cover the shipped artifacts:
 *
 *   cronixui.test.js    core component behavior + input hardening (12 blocks)
 *   markdown-xss.test.js  MarkdownRenderer XSS regression in all 4 frameworks
 *   demo-smoke.test.js  demo page stays consistent with CSS + library + API
 *   svelte-timer.test.js StreamingText interval-explosion structural contract
 *   minify.test.js      web build minifier + artifacts (parses + export parity)
 *
 * Usage: node tests/web/run.js   (or: npm test --workspace . from repo root)
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const dir = __dirname;
const suiteArg = process.argv[2]; // optional: run a single suite by name

const suites = fs.readdirSync(dir)
  .filter(f => f.endsWith('.test.js'))
  .sort();

if (suites.length === 0) {
  console.error('No test suites found in ' + dir);
  process.exit(1);
}

const selected = suiteArg
  ? suites.filter(s => s.startsWith(suiteArg))
  : suites;

if (selected.length === 0) {
  console.error('No suite matches: ' + suiteArg + ' (available: ' + suites.join(', ') + ')');
  process.exit(1);
}

// Run suites CONCURRENTLY: each suite pays ~350ms of node boot, and the
// previous sequential loop summed those boots. Async spawn + one Promise.all
// barrier makes wall time max(suite) instead of sum(suites) — measured
// baseline 2.9-4.6s.
const t0 = Date.now();
const runs = selected.map(
  (suite) =>
    new Promise((resolve) => {
      const child = spawn(process.execPath, [path.join(dir, suite)], {
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      let stdout = '';
      let stderr = '';
      child.stdout.on('data', (d) => (stdout += d));
      child.stderr.on('data', (d) => (stderr += d));
      child.on('close', (code) => resolve({ suite, code, stdout, stderr }));
    })
);

Promise.all(runs).then((results) => {
  const failed = [];
  for (const { suite, code, stdout, stderr } of results) {
    if (code === 0) {
      console.log('SUITE PASS ' + suite);
    } else {
      failed.push(suite);
      console.error(stdout);
      console.error(stderr);
      console.error('SUITE FAIL ' + suite);
    }
  }
  console.log('');
  console.log(
    `${selected.length - failed.length}/${selected.length} suites passed in ${Date.now() - t0}ms`
  );
  if (failed.length > 0) {
    console.error('Failed: ' + failed.join(', '));
    process.exit(1);
  }
});
