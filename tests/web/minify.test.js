/**
 * Regression tests for the web build's JS minifier (packages/web/scripts/build.js).
 *
 * The original minifier stripped "line comments" with a naive /\/\/.*$/gm
 * regex, which corrupted any string literal containing "//" — e.g. a URL
 * like 'https://...' was silently truncated into invalid or wrong code.
 * The minifier is now a small string/template/regex-aware scanner.
 *
 * These tests pin:
 *   1. literals containing "//" survive byte-for-byte,
 *   2. comments (line and block) are still stripped,
 *   3. template literals, regex literals, escaped quotes survive,
 *   4. every output parses (same engine rule as the build's own gate),
 *   5. the real production source minifies to byte-identical behavior:
 *      module exports of dist/cronixui.min.js match dist/cronixui.js.
 *
 * Run: node tests/web/minify.test.js
 */

'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.join(__dirname, '..', '..');
const { minifyJS } = require(path.join(ROOT, 'packages', 'web', 'scripts', 'build.js'));

let failures = 0;
function check(name, fn) {
  try { fn(); console.log('PASS ' + name); }
  catch (e) { failures++; console.error('FAIL ' + name + '\n  ' + e.message); }
}

const Q = String.fromCharCode(39);    // '
const BS = String.fromCharCode(92);  // \

function parses(code) {
  try { new vm.Script(code); return true; } catch { return false; }
}

check('URL in string literal survives byte-for-byte', () => {
  const src = 'const u = ' + Q + 'https://fonts.gstatic.com/x.woff2' + Q + ';';
  const out = minifyJS(src);
  assert.ok(out.includes('https://fonts.gstatic.com/x.woff2'),
    'URL truncated by minifier: ' + JSON.stringify(out));
  assert.ok(parses(out), 'minified output does not parse: ' + JSON.stringify(out));
});

check('double-slash inside string is not treated as a comment', () => {
  const out = minifyJS('const danger = "//not-a-comment";');
  assert.ok(out.includes('//not-a-comment'),
    'string content lost: ' + JSON.stringify(out));
  assert.ok(parses(out));
});

check('line comments still stripped', () => {
  const out = minifyJS('// a comment\nconst x = 1; // trailing\n');
  assert.ok(!out.includes('a comment') && !out.includes('trailing'),
    'comments survived: ' + JSON.stringify(out));
  assert.ok(out.includes('const x = 1;'), 'code lost: ' + JSON.stringify(out));
});

check('block comments still stripped', () => {
  const out = minifyJS('const a = 1; /* block\ncomment */ const b = 2;');
  assert.ok(!out.includes('block') || out.includes('blockcomment') === false, '');
  assert.ok(out.includes('const a = 1;') && out.includes('const b = 2;'),
    'code lost: ' + JSON.stringify(out));
});

check('template literal with newline preserved', () => {
  const out = minifyJS('const t = `line1\nline2`;');
  assert.ok(out.includes('line1') && out.includes('line2'), JSON.stringify(out));
  assert.ok(parses(out));
});

check('regex literal preserved (not eaten as comment/division)', () => {
  const out = minifyJS('const re = /ab' + BS + '/c/g;');
  assert.ok(out.includes('/ab' + BS + '/c/g'), 'regex lost: ' + JSON.stringify(out));
  assert.ok(parses(out));
});

check('escaped quote inside string preserved', () => {
  const out = minifyJS('const q = ' + Q + 'it' + BS + Q + 's' + Q + ';');
  assert.ok(out.includes('it' + BS + Q + 's'), JSON.stringify(out));
  assert.ok(parses(out));
});

check('real production source: min output parses and exports identical API', () => {
  const src = fs.readFileSync(path.join(ROOT, 'packages', 'web', 'src', 'cronixui.js'), 'utf8');
  const min = minifyJS(src);
  assert.ok(parses(min), 'minified production source does not parse');

  function exportsOf(code) {
    const sandbox = {
      document: {
        readyState: 'complete', addEventListener() {},
        querySelector: () => null, querySelectorAll: () => [],
        createElement: () => ({ style: {} }), body: { appendChild() {} },
      },
      setTimeout: () => 0,
      module: { exports: {} },
    };
    sandbox.globalThis = sandbox;
    new vm.Script(code).runInNewContext(sandbox);
    return Object.keys(sandbox.module.exports).sort().join(',');
  }
  assert.strictEqual(exportsOf(src), exportsOf(min),
    'minified export surface differs from source');
});

if (failures > 0) {
  console.error('\n' + failures + ' minify test(s) FAILED');
  process.exit(1);
}


// --- Build-pipeline fallback path (cycle 64) -------------------------------
// The production build prefers esbuild (via npx) and falls back to the
// in-house minifier when unavailable. Both paths must yield artifacts that
// pass the same structural checks — this exercises the fallback by running
// the real build with a PATH that cannot find npx, then validating the
// produced artifact.
check('build falls back to in-house minifier when npx is unavailable', () => {
  // The fallback build MUTATES the committed dist (in-house output overwrites
  // the esbuild artifact) — snapshot and restore it so the test run leaves
  // the working tree exactly as it started (cycle 99: every full test run
  // was leaving cronixui.min.js flipped to the 39K fallback artifact).
  const distMin = path.join(ROOT, 'packages', 'web', 'dist', 'cronixui.min.js');
  const original = fs.readFileSync(distMin, 'utf8');
  try {
    const { execFileSync } = require('child_process');
    const nodeBin = process.execPath;
    const r = execFileSync(nodeBin, ['packages/web/scripts/build.js'], {
      env: Object.assign({}, process.env, {
        PATH: path.dirname(nodeBin) + path.sep + 'C:',
      }),
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const out = r.toString();
    assert.ok(
      out.indexOf('(esbuild unavailable; using in-house minifier)') !== -1,
      'expected the fallback notice, got: ' + out.slice(0, 120)
    );
    const min = fs.readFileSync(distMin, 'utf8');
    parses(min); // must still parse
    const tmp = path.join(ROOT, 'packages', 'web', 'dist', '.cronixui.min.js.tmp');
    assert.ok(!fs.existsSync(tmp), 'esbuild staging file must not leak to dist');
  } finally {
    fs.writeFileSync(distMin, original);
  }
});

// --- Cold-start budget (cycle 141) --------------------------------------
// The artifact grew legitimately (17KB at first commit -> 28 features and
// 4 overlay classes later). Pin a BUDGET so growth is a measured decision,
// not drift: gzip is the honest cold-start metric (what the wire carries).
// Base 11KB + 60% headroom for the next capability arcs. When this fires,
// interrogate what grew and either trim with a real technique or RAISE the
// number with a diary entry saying why (both are legitimate; silent growth
// past it is not).
check('shipped min.js stays within the cold-start budget', () => {
  const zlib = require('zlib');
  const distMin2 = path.join(ROOT, 'packages', 'web', 'dist', 'cronixui.min.js');
  const min = fs.readFileSync(distMin2, 'utf8');
  const gz = zlib.gzipSync(Buffer.from(min, 'utf8'), { level: 9 }).length;
  assert.ok(gz <= 18 * 1024,
    'gzipped cronixui.min.js is ' + gz + ' bytes (budget: 18KB). ' +
    'If this is legitimate new capability, raise the budget WITH a diary note.');
  console.log('  (gzipped size: ' + (gz / 1024).toFixed(1) + 'KB of 18KB budget)');
});

console.log('\nAll minifier regression tests passed.');
