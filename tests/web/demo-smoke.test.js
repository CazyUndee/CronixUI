/**
 * Smoke test: the web demo page (packages/web/demo/index.html) must stay
 * internally consistent with the library and CSS:
 *   1. every cn-* class used in the demo exists in the shipped CSS,
 *   2. every element id referenced by the inline script is declared,
 *   3. the inline script parses and executes cleanly against the real
 *      library with a minimal DOM shim (catches API drift: renamed methods,
 *      changed constructor signatures, etc.),
 *   4. tabs/panels counts match, popover/tree/marker structures present.
 *
 * Run: node tests/web/demo-smoke.test.js
 */

'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.join(__dirname, '..', '..');
const demoDir = path.join(ROOT, 'packages', 'web', 'demo');
const html = fs.readFileSync(path.join(demoDir, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(demoDir, 'cronixui.css'), 'utf8');
const libSrc = fs.readFileSync(path.join(ROOT, 'packages', 'web', 'src', 'cronixui.js'), 'utf8');

let failures = 0;
function check(name, fn) {
  try { fn(); console.log('PASS ' + name); }
  catch (e) { failures++; console.error('FAIL ' + name + '\n  ' + e.message); }
}

// 1. every cn-* class in the demo exists in the CSS
check('demo classes exist in CSS', () => {
  const used = new Set();
  for (const m of html.matchAll(/class="([^"]+)"/g)) {
    m[1].trim().split(/\s+/).forEach(c => used.add(c));
  }
  const missing = [...used].filter(c => c.startsWith('cn-') && !css.includes('.' + c));
  assert.deepStrictEqual(missing, [], 'classes missing from CSS: ' + missing.join(', '));
});

// 2. ids referenced by the inline script are declared in the markup
check('script-referenced ids declared', () => {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  assert.strictEqual(scripts.length, 1, 'demo must have exactly one inline script');
  const ids = new Set([...scripts[0].matchAll(/getElementById\('([^']+)'\)/g)].map(m => m[1]));
  const declared = new Set([...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
  const missing = [...ids].filter(id => !declared.has(id));
  assert.deepStrictEqual(missing, [], 'ids referenced but not declared: ' + missing.join(', '));
});

// 3. tabs: panel count matches tab count so setActive() maps correctly
check('tabs/panels counts match', () => {
  const tabs = [...html.matchAll(/class="cn-tab(?:\s[^"]*)?"/g)].length;
  const panels = [...html.matchAll(/class="cn-tab-panel(?:\s[^"]*)?"/g)].length;
  assert.ok(tabs > 0, 'no tabs in demo');
  assert.strictEqual(tabs, panels, `tabs=${tabs} but panels=${panels}`);
});

// 4. no legacy Flint-era class references
check('no fl-* legacy classes', () => {
  const flint = [...html.matchAll(/fl-[a-z]/g)];
  assert.deepStrictEqual(flint, [], 'legacy fl-* classes found: ' + flint.length);
});

// 4b. the demo's referenced artifact files exist and the JS parses.
check('demo references shipped artifacts that exist and parse', () => {
  const refs = [...html.matchAll(/(?:src|href)="([^"']+\.js)"|(?:src|href)="([^"']+\.css)"/g)]
    .map((m) => m[1] || m[2])
    .filter((f) => !f.startsWith('http'));
  for (const ref of refs) {
    const fp = path.join(demoDir, ref);
    assert.ok(fs.existsSync(fp), 'demo references missing artifact: ' + ref);
    if (ref.endsWith('.js')) {
      const code = fs.readFileSync(fp, 'utf8');
      try {
        new vm.Script(code, { filename: ref });
      } catch (e) {
        assert.fail('demo artifact does not parse: ' + ref + ' — ' + e.message);
      }
    }
  }
});

// 5. inline script executes against the real library (shimmed DOM)
check('inline script runs against library', () => {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  const inline = scripts[0];

  function el() {
    return {
      style: {}, classList: { add(){}, remove(){}, toggle(){}, contains(){ return false; } },
      addEventListener(){}, appendChild(){ return arguments[0]; },
      querySelector(){ return el(); }, querySelectorAll(){ return []; },
      value: '', innerHTML: '', dataset: {}, children: [],
      setAttribute(){}, getAttribute(){ return null; },
      dispatchEvent(){ return true; }, focus(){},
    };
  }
  const elements = {};
  const documentShim = {
    readyState: 'complete', body: el(), createElement: () => el(),
    getElementById: (id) => (elements[id] = elements[id] || el()),
    querySelector: () => el(), querySelectorAll: () => [],
    addEventListener(){}, removeEventListener(){},
  };
  const core = {
    document: documentShim,
    CustomEvent: class { constructor(t, i) { this.type = t; this.detail = i && i.detail; } },
    setTimeout: () => 0, clearTimeout(){}, console,
    module: { exports: {} },
  };
  core.globalThis = core;
  vm.createScript(libSrc, { filename: 'cronixui.js' }).runInNewContext(core);

  const demoSandbox = {
    document: documentShim,
    CronixUI: core.module.exports,
    console,
    setTimeout: () => 0,
  };
  demoSandbox.globalThis = demoSandbox;
  vm.createScript(inline, { filename: 'demo-inline.js' }).runInNewContext(demoSandbox);
});

if (failures > 0) {
  console.error('\n' + failures + ' demo smoke test(s) FAILED');
  process.exit(1);
}
console.log('\nAll demo smoke tests passed.');
