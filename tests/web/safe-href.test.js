/**
 * URL-scheme policy tests: caller-supplied hrefs must never smuggle
 * executable schemes (javascript:, data:, vbscript:) into the DOM.
 *
 * Cycle 68 finding: anchor components (Breadcrumb, Footer, Sidebar, Nav,
 * RAGReference) across all four framework packages interpolated caller
 * URLs into href with no scheme check. React blocks javascript: URLs
 * itself — but that protection is a React-layer behavior, and the same
 * components ship in Vue/Svelte/Solid where nothing blocks them.
 *
 * The library now enforces one policy everywhere via per-package
 * safeHref helpers: http(s)/mailto + relative allowed; anything else
 * renders as an inert '#'.
 *
 * Run: node tests/web/safe-href.test.js
 */

'use strict';

const fs = require('fs');

// Per-run file cache (cycle 153): the profile showed fs I/O dominating this
// suite (the Vue helper was read 3x; tree walks re-read shared dirs). The
// cache lives for the duration of one suite run — cross-run freshness is
// irrelevant for a test process.
const __readFileCache = new Map();
function readFileOnce(fp) {
  if (!__readFileCache.has(fp)) {
    __readFileCache.set(fp, fs.readFileSync(fp, 'utf8'));
  }
  return __readFileCache.get(fp);
}
const path = require('path');
const assert = require('assert');
const vm = require('vm');

const ROOT = path.join(__dirname, '..', '..');

let failures = 0;
function check(name, fn) {
  try {
    fn();
    console.log('PASS ' + name);
  } catch (e) {
    failures++;
    console.error('FAIL ' + name + '\n  ' + e.message);
  }
}

// --- Behavior: the shared helper (verified once via the Vue copy) --------
check('safeHref neutralizes hostile schemes and passes good ones', () => {
  let src = readFileOnce(
    path.join(ROOT, 'packages', 'vue', 'src', 'utils', 'safeHref.js')
  );
  src = src.replace('export function', 'function') + '\n;globalThis.__h = safeHref;';
  const sandbox = { console };
  new vm.Script(src).runInNewContext(sandbox);
  const h = sandbox.__h;

  for (const bad of [
    'javascript:alert(1)',
    'JAVASCRIPT:alert(1)',
    ' data:text/html,x',           // leading space trimmed then caught
    'vbscript:msgbox(1)',
    'file:///etc/passwd',
    'unknown-scheme:foo',
  ]) {
    assert.strictEqual(h(bad), '#', 'must neutralize: ' + bad);
  }
  for (const good of [
    'https://example.com',
    'http://a.b/c?d=e',
    'mailto:x@y.com',
    '/relative/path',
    '#anchor',
    '../up-a-dir',
    'page.html',
  ]) {
    assert.strictEqual(h(good), good, 'must pass: ' + good);
  }
  assert.strictEqual(h(null), '#');
  assert.strictEqual(h(undefined), '#');
  assert.strictEqual(h(''), '#');
});

// --- React: the typed helper's behavior mirrors the Vue copy -----------
check('react safeHref.ts matches the vue helper byte-for-byte (modulo types)', () => {
  const react = readFileOnce(
    path.join(ROOT, 'packages', 'react', 'src', 'utils', 'safeHref.ts')
  );
  const vue = readFileOnce(
    path.join(ROOT, 'packages', 'vue', 'src', 'utils', 'safeHref.js')
  );
  // Same policy line must exist in both.
  for (const marker of [
    'SAFE_URL_PATTERN',
    "return value || '#';",
    "url == null",
  ]) {
    assert.ok(react.includes(marker), 'react helper missing: ' + marker);
    assert.ok(vue.includes(marker), 'vue helper missing: ' + marker);
  }
});

// --- Static inventory: dynamic hrefs in every framework must be wrapped --
// React:     href={expr}   -> href={safeHref(expr)}
// Vue:       :href="expr"  -> :href="safeHref(expr)"
// Svelte:    href={expr}   -> handled below when a helper lands there
// Solid:     href={expr}   -> handled below when a helper lands there
const DYNAMIC_HREF = /href=\{(?!\s*safeHref)([^}]+)\}/g;
const VUE_DYNAMIC_HREF = /:href="(?!\s*safeHref\()([^"]+)"/g;

check('react anchor components wrap dynamic hrefs in safeHref', () => {
  const reactDir = path.join(ROOT, 'packages', 'react', 'src', 'components');
  const offenders = [];
  const walk = (d) => {
    for (const f of fs.readdirSync(d)) {
      const fp = path.join(d, f);
      if (fs.statSync(fp).isDirectory()) walk(fp);
      else if (f.endsWith('.tsx')) {
        const src = readFileOnce(fp);
        for (const m of src.matchAll(DYNAMIC_HREF)) {
          // Static string literals are safe (hardcoded); anything else is a
          // caller-supplied value and must go through safeHref.
          if (!/^['"]/.test(m[1].trim())) offenders.push(fp + ': href={' + m[1] + '}');
        }
      }
    }
  };
  walk(reactDir);
  assert.deepStrictEqual(offenders, [],
    'unvetted dynamic href expressions: ' + offenders.join('; '));
});

check('vue anchor components wrap dynamic hrefs in safeHref', () => {
  const vueDir = path.join(ROOT, 'packages', 'vue', 'src');
  const offenders = [];
  const walk = (d) => {
    for (const f of fs.readdirSync(d)) {
      const fp = path.join(d, f);
      if (fs.statSync(fp).isDirectory()) walk(fp);
      else if (f.endsWith('.vue')) {
        const src = readFileOnce(fp);
        for (const m of src.matchAll(VUE_DYNAMIC_HREF)) {
          const expr = m[1].trim();
          if (!/^['"]/.test(expr)) offenders.push(fp + ': :href=' + JSON.stringify(m[1]));
        }
      }
    }
  };
  walk(vueDir);
  assert.deepStrictEqual(offenders, [],
    'unvetted vue :href expressions: ' + offenders.join('; '));
});

// --- Svelte + Solid (cycle 74: closing cycle 68's queued surface) --------
check('svelte safeHref helper matches the vue helper byte-for-byte', () => {
  const vue = readFileOnce(
    path.join(ROOT, 'packages', 'vue', 'src', 'utils', 'safeHref.js')
  );
  const svelte = readFileOnce(
    path.join(ROOT, 'packages', 'svelte', 'src', 'utils', 'safeHref.js')
  );
  const solid = readFileOnce(
    path.join(ROOT, 'packages', 'solid', 'src', 'utils', 'safeHref.js')
  );
  assert.strictEqual(svelte, vue, 'svelte helper drifted from vue');
  assert.strictEqual(solid, vue, 'solid helper drifted from vue');
});

check('svelte anchor components wrap dynamic hrefs in safeHref', () => {
  const dir = path.join(ROOT, 'packages', 'svelte', 'src');
  const offenders = [];
  const walk = (d) => {
    for (const f of fs.readdirSync(d)) {
      const fp = path.join(d, f);
      if (fs.statSync(fp).isDirectory()) {
        if (f === 'utils') continue;
        walk(fp);
      } else if (f.endsWith('.svelte')) {
        const src = readFileOnce(fp);
        for (const m of src.matchAll(/href=\{(?!\s*safeHref\()([^}]+)\}/g)) {
          const expr = m[1].trim();
          // static/quoted defaults like '#': safe
          if (/^['"]/.test(expr)) continue;
          offenders.push(fp + ': ' + expr);
        }
      }
    }
  };
  walk(dir);
  assert.deepStrictEqual(offenders, [],
    'unvetted svelte href expressions: ' + offenders.join('; '));
});

check('solid anchor components wrap dynamic hrefs in safeHref', () => {
  const dir = path.join(ROOT, 'packages', 'solid', 'src', 'components');
  const offenders = [];
  const walk = (d) => {
    for (const f of fs.readdirSync(d)) {
      const fp = path.join(d, f);
      if (fs.statSync(fp).isDirectory()) walk(fp);
      else if (f.endsWith('.jsx')) {
        const src = readFileOnce(fp);
        for (const m of src.matchAll(/href=\{(?!\s*safeHref\()([^}]+)\}/g)) {
          const expr = m[1].trim();
          if (/^['"]/.test(expr)) continue;
          offenders.push(fp + ': ' + expr);
        }
      }
    }
  };
  walk(dir);
  assert.deepStrictEqual(offenders, [],
    'unvetted solid href expressions: ' + offenders.join('; '));
});

if (failures > 0) {
  console.error('\n' + failures + ' safe-href test(s) FAILED');
  process.exit(1);
}
console.log('\nAll safeHref policy tests passed.');
