/**
 * cronixui.d.ts <-> implementation drift check.
 *
 * The typed API surface (packages/web/src/cronixui.d.ts) drifted badly
 * before cycle 60: four exported classes (Table, Rating, FileInput,
 * Alert) were entirely undocumented, ToastOptions lacked closable/
 * maxVisible, Search.filter() was documented as taking a query argument
 * it never took, and the Search/CommandPalette options objects
 * (maxResults) were absent. Every one of those shipped while the types
 * file said nothing or said something wrong — nobody was checking it.
 *
 * This test pins the important direction: every name the .d.ts promises
 * must exist in the implementation. (The reverse — every implementation
 * detail being typed — is intentionally NOT enforced value-for-value; the
 * check below does at least flag exported classes missing a type entry.)
 *
 * Run: node tests/web/dts-drift.test.js
 */

'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const ROOT = path.join(__dirname, '..', '..');
const LIB = fs.readFileSync(
  path.join(ROOT, 'packages', 'web', 'src', 'cronixui.js'),
  'utf8'
);
const DTS = fs.readFileSync(
  path.join(ROOT, 'packages', 'web', 'src', 'cronixui.d.ts'),
  'utf8'
);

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

const CLASS_MAP = {
  ToggleInstance: 'CronixToggle',
  NavInstance: 'CronixNav',
  TabsInstance: 'CronixTabs',
  AccordionInstance: 'CronixAccordion',
  ModalInstance: 'CronixModal',
  DrawerInstance: 'CronixDrawer',
  PopoverInstance: 'CronixPopover',
  DropdownInstance: 'CronixDropdown',
  CommandPaletteInstance: 'CronixCommandPalette',
  SearchInstance: 'CronixSearch',
  AlertInstance: 'CronixAlert',
  TableInstance: 'CronixTable',
  PaginationInstance: 'CronixPagination',
  RatingInstance: 'CronixRating',
  FileInputInstance: 'CronixFileInput',
  FileUploadInstance: 'CronixFileUpload',
  CopyButtonInstance: 'CronixCopyButton',
  StepperInstance: 'CronixStepper',
  TreeViewInstance: 'CronixTreeView',
};

check('every typed instance class exists in the implementation', () => {
  const declared = new Set([...DTS.matchAll(/interface (\w+)/g)].map((m) => m[1]));
  for (const [iface, cls] of Object.entries(CLASS_MAP)) {
    assert.ok(
      declared.has(iface),
      iface + ' used in a constructor signature but its interface declaration is missing'
    );
    assert.ok(
      LIB.includes('class ' + cls),
      iface + ' (-> ' + cls + ') is typed but has no implementation'
    );
  }
});

check('every exported class has a type entry', () => {
  for (const cls of Object.values(CLASS_MAP)) {
    // Class is exported from the library object literal 'X: CronixX,'
    const exported = new RegExp('\\b' + cls + ',').test(LIB);
    if (!exported) continue; // only check classes the lib actually exports
    const ifaceName = Object.entries(CLASS_MAP).find(([, v]) => v === cls)[0];
    assert.ok(
      Object.values(CLASS_MAP).includes(cls) &&
        new Set([...DTS.matchAll(/interface (\w+)/g)].map((m) => m[1])).has(ifaceName),
      cls + ' is exported by the library but interface ' + ifaceName + ' is missing from the .d.ts'
    );
  }
});

// Reverse completeness (cycle 156): the CLASS_MAP itself must not go stale
// when a capability cycle adds a class — a new Cronix* class exported on
// the JS object literal but missing from CLASS_MAP silently escapes the
// drift checks above. Every component-constructor export in the object
// literal must have a mapping here (special forms like Toast/Validator/$
// are exempt; they are not 'new (el)' component constructors).
check('every exported component class is in the drift-check CLASS_MAP', () => {
  const objStart = LIB.indexOf('const CronixUI = {');
  const objEnd = LIB.indexOf('};', objStart);
  const obj = LIB.slice(objStart, objEnd);
  const exported = [...obj.matchAll(/^\s*([A-Za-z]+):\s*(Cronix\w+),/gm)].map((m) => m[2]);
  const mapped = new Set(Object.values(CLASS_MAP));
  const missing = exported.filter((c) => !mapped.has(c));
  assert.deepStrictEqual(missing, [],
    'exported component classes missing from the dts-drift CLASS_MAP (they escape the drift checks): ' +
    missing.join(', '));
});

check('documented option names exist in the implementation', () => {
  for (const opt of ['maxVisible', 'maxResults', 'closable', 'duration']) {
    assert.ok(
      DTS.includes(opt),
      'implementation option ' + opt + ' missing from the .d.ts'
    );
    assert.ok(LIB.includes(opt), 'option ' + opt + ' documented but absent from lib');
  }
});

check('Toast members match', () => {
  for (const m of ['show(', 'success(', 'error(', 'warning(', 'info(', 'hide(']) {
    assert.ok(
      LIB.includes(m),
      'Toast member ' + m + ' typed in .d.ts but absent from implementation'
    );
  }
});

check('Theme members match', () => {
  // Cycle-162: Theme is the second STATIC surface (after Toast) — its kind
  // escapes the component-constructor checks, so pin its members the same
  // way. setMode/toggle/mode/resolvedTheme/setStorageKey must all exist in
  // the implementation, and the d.ts entry must reference ThemeStatic.
  for (const m of ['setMode(', 'toggle(', 'mode()', 'resolvedTheme(', 'setStorageKey(']) {
    assert.ok(
      LIB.includes(m),
      'Theme member ' + m + ' typed in .d.ts but absent from implementation'
    );
  }
  assert.ok(/Theme: ThemeStatic/.test(DTS), 'Theme entry missing from the .d.ts statics');
  assert.ok(/interface ThemeStatic/.test(DTS), 'ThemeStatic interface missing from the .d.ts');
});

check('Tokens members match', () => {
  // Cycle-173: Tokens is the third STATIC surface. Pin its five members
  // in the implementation and the TokensStatic interface in the d.ts.
  for (const m of ['setToken(', 'getToken(', 'names()', 'reset(', 'isKnown(']) {
    assert.ok(
      LIB.includes(m),
      'Tokens member ' + m + ' typed in .d.ts but absent from implementation'
    );
  }
  assert.ok(/Tokens: TokensStatic/.test(DTS), 'Tokens entry missing from the .d.ts statics');
  assert.ok(/interface TokensStatic/.test(DTS), 'TokensStatic interface missing from the .d.ts');
});

check('Search.filter is documented without arguments', () => {
  // The old .d.ts claimed filter(query: string) — the real signature reads
  // the input element. Pin it so the docs cannot regress to the wrong form.
  const m = DTS.match(/interface SearchInstance[\s\S]*?filter\(([^)]*)\)/);
  assert.ok(m, 'SearchInstance.filter missing');
  assert.strictEqual(m[1].trim(), '', 'SearchInstance.filter should take no arguments');
});


// --- Keyboard parity inventory: Escape must close Dropdown in every package
check('every framework package closes Dropdown on Escape', () => {
  const targets = [
    path.join(ROOT, 'packages', 'web', 'src', 'cronixui.js'),
    path.join(ROOT, 'packages', 'solid', 'src', 'components', 'Dropdown.jsx'),
    path.join(ROOT, 'packages', 'react', 'src', 'components', 'Dropdown.tsx'),
    path.join(ROOT, 'packages', 'vue', 'src', 'components', 'CnDropdown.vue'),
    path.join(ROOT, 'packages', 'svelte', 'src', 'Dropdown.svelte'),
  ];
  const missing = [];
  for (const t of targets) {
    const src = fs.readFileSync(t, 'utf8');
    if (!src.includes("'Escape'") && !src.includes('"Escape"')) {
      missing.push(path.basename(t));
    }
  }
  assert.deepStrictEqual(missing, [],
    'packages missing Escape-close on Dropdown: ' + missing.join(', '));
});

if (failures > 0) {
  console.error('\n' + failures + ' dts-drift check(s) FAILED');
  process.exit(1);
}

// --- COMPONENTS.md must not document APIs that do not exist --------------
// Cycle 72 finding: FOR_AGENTS/COMPONENTS.md taught isOpen()/activeIndex()/
// next()/prev()/execute()/select(index) — none of which exist anywhere in
// the implementation. This check fails if the API doc names members that
// the implementation lacks (the reverse direction of the .d.ts checks).
// NOTE (cycle 131): this check runs AFTER the early exit above, so a failure
// here used to print FAIL yet still let the suite exit 0 — the runner then
// reported 'SUITE PASS'. The failure was real but invisible to the gate.
check('COMPONENTS.md documents only existing APIs', () => {
  const doc = fs.readFileSync(
    path.join(ROOT, 'FOR_AGENTS', 'COMPONENTS.md'),
    'utf8'
  );
  const reactIndex = fs.readFileSync(
    path.join(ROOT, 'packages', 'react', 'src', 'index.ts'),
    'utf8'
  );
  const impl = LIB + DTS + reactIndex;
  const banned = [
    'isOpen()',
    'activeIndex()',
    'Pagination.next(',
    'prev() /',
    'execute(index)',
    'select(index)',
    'filter(query)',
  ];
  // Cycle 131 amendment: the ban is contextual, not absolute. These strings
  // were banned because cycle 72 found them documented for components that
  // LACK them (Tabs isOpen(), etc.). When a later cycle adds a real API with
  // the same name (Drawer.isOpen(), cycle 131), the doc entry becomes
  // legitimate — so ban only when the name exists NOWHERE in the impl+dts
  // surface. Teaching a nonexistent API stays caught; new capabilities
  // their own documented methods are not.
  const offenders = banned.filter((b) => doc.includes(b) && !impl.includes(b));
  assert.deepStrictEqual(
    offenders, [],
    'COMPONENTS.md still documents nonexistent APIs: ' + offenders.join(', ')
  );
  // The new accurate entries must be present. The doc uses readable
  // shorthand (`setOn(value, {notify?})`); its real signature lives in the
  // .d.ts as `setOn(value: boolean, opts?: { notify?: boolean })` and in the
  // implementation as `setOn(on, opts)`. Verify each pair together.
  const required = [
    ['impl', 'validateFormGroup'],
    ['impl', 'maxVisible'],
    ['impl', 'useAppToast'],
    ['impl', 'sort(header'],
    ['impl', 'setOn(on, opts)'],
    ['dts', 'setOn(value: boolean, opts?: { notify?: boolean })'],
    ['impl', 'setPosition('],
    ['dts', 'currentStep(): number'],
    ['dts', 'selectedNode(): HTMLElement | null'],
    ['doc', 'setOn(value, {notify?})'],
  ];
  for (const [where, needed] of required) {
    const hay = where === 'impl' ? impl : where === 'dts' ? DTS : doc;
    assert.ok(hay.includes(needed),
      (where === 'doc' ? 'COMPONENTS.md' : where) + ' missing documented entry: ' + needed);
  }
});

if (failures > 0) {
  console.error('\n' + failures + ' dts-drift check(s) FAILED');
  process.exit(1);
}

console.log('\nAll .d.ts drift checks passed.');
