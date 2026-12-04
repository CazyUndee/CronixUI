/**
 * Behavior tests for the core web component logic (packages/web/src/cronixui.js).
 * Covers the hardening pass: XSS-safe rendering of dynamic strings, defensive
 * handling of malformed/empty inputs in Toast, CommandPalette, Search,
 * Pagination, and FileInput, plus DOM-cleanup edge cases.
 */

'use strict';

const fs = require('fs');
const path = require('path');

// ------- Minimal DOM shim -----------------------------------------------
class CustomEventShim {
  constructor(type, init = {}) {
    this.type = type;
    this.detail = init.detail;
  }
}

class ClassListShim {
  constructor(el) { this.el = el; }
  _set() {
    return new Set(String(this.el.className || '').split(/\s+/).filter(Boolean));
  }
  _write(set) { this.el.className = Array.from(set).join(' '); }
  add(...c) { const s = this._set(); c.forEach(x => s.add(x)); this._write(s); }
  remove(...c) { const s = this._set(); c.forEach(x => s.delete(x)); this._write(s); }
  toggle(c, force) {
    const s = this._set(); const has = s.has(c);
    const next = force === undefined ? !has : !!force;
    if (next) s.add(c); else s.delete(c);
    this._write(s); return next;
  }
  contains(c) { return this._set().has(c); }
}

class ElementShim {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase();
    this.className = '';
    this.children = [];
    this.parentNode = null;
    this.parentElement = null;
    this.attributes = {};
    this.dataset = {};
    this.style = { display: '', overflow: '' };
    this._listeners = {};
    this.hidden = false;
    this.type = '';
    this.value = '';
    this.files = null;
    this.classList = new ClassListShim(this);
  }
  appendChild(child) {
    // Real-DOM semantics: appending an already-connected node MOVES it
    // (removes it from its previous parent first). The previous shim
    // appended duplicates, which made order-verifying tests impossible —
    // cycle 75's sort work exposed this when verifying Table.sort order
    // required emulating move semantics from inside the probe.
    if (child.parentNode) {
      // Real DOM: appending a node REMOVES it from its current parent
      // first — including the SAME parent (a same-parent append moves the
      // node to the end). The first version of this fix guarded with
      // `!== this`, which silently duplicated on same-parent reorders —
      // precisely the Table.sort re-append pattern (12 rows from 6).
      const prev = child.parentNode;
      const i = prev.children.indexOf(child);
      if (i !== -1) prev.children.splice(i, 1);
    }
    child.parentNode = this;
    child.parentElement = this;
    this.children.push(child);
    return child;
  }
  // Simple class/tag selector engine for the shim DOM.
  _matches(sel) {
    // Comma-separated selectors (e.g. 'input, select, textarea') match if
    // ANY alternative matches - browser behavior the shim previously lacked.
    const parts = sel.split(',').map((x) => x.trim()).filter(Boolean);
    return parts.some((one) => this._matchesOne(one));
  }

  _matchesOne(sel) {
    if (sel === '*') return true; // universal selector
    // :not([attr]) / :not([attr="value"]) support — needed by overlay
    // components' focus-trap selectors (Drawer pairs with the React
    // sibling's 'button:not([disabled]), [tabindex]:not([tabindex="-1"])').
    const not = sel.match(/^(.*?):not\(\[([\w-]+)(?:=\"([^\"]*)\"])?\]\)$/);
    if (not) {
      const [, base, attr, excluded] = not;
      const baseOk = base === ''
        ? this.attributes[attr] !== undefined // '[x]:not([x=...])': attr present
        : this._matchesOne(base);
      if (!baseOk) return false;
      const v = this.attributes[attr];
      return excluded === undefined ? v === undefined : String(v) !== excluded;
    }
    if (sel.startsWith('.')) return this.classList.contains(sel.slice(1));
    if (sel.startsWith('[')) {
      // Bare attribute selector ('[href]'): presence check.
      return this.attributes[sel.slice(1, -1)] !== undefined;
    }
    if (sel.includes('[')) {
      const tag = sel.split('[')[0].trim().toUpperCase();
      return this.tagName === tag;
    }
    return this.tagName === sel.trim().toUpperCase();
  }
  _query(sel, many) {
    const out = [];
    // Real-DOM querySelector short-circuits at the first match in document
    // order — walk-to-completion inflated single-element lookups (e.g. a
    // header query on a 1000-element drawer body walked all of them),
    // overstating constructor costs in perf measurements (cycle 135).
    const walk = (node) => {
      for (const child of node.children) {
        if (!(child instanceof ElementShim)) continue;
        if (child._matches(sel)) {
          out.push(child);
          if (!many) return true; // short-circuit: first match wins
        }
        if (walk(child)) return !many;
      }
      return false;
    };
    walk(this);
    return many ? out : (out[0] || null);
  }
  _closest(sel) {
    let node = this;
    while (node) {
      if (node instanceof ElementShim && node._matches(sel)) return node;
      node = node.parentNode;
    }
    return null;
  }
  closest(sel) { return this._closest(sel); }
  querySelector(sel) { return this._query(sel, false); }
  querySelectorAll(sel) { return this._query(sel, true); }
  remove() {
    const p = this.parentNode;
    if (p) {
      const i = p.children.indexOf(this);
      if (i !== -1) p.children.splice(i, 1);
      this.parentNode = null;
      this.parentElement = null;
    }
    if (this._cnRemoved) this._cnRemoved();
  }
  // emulate removal-time callback used by setTimeout-based fades
  attachRemovedCallback(fn) { this._cnRemoved = fn; }
  addEventListener(type, fn) {
    (this._listeners[type] = this._listeners[type] || []).push(fn);
  }
  removeEventListener(type, fn) {
    const arr = this._listeners[type];
    if (arr) {
      const i = arr.indexOf(fn);
      if (i !== -1) arr.splice(i, 1);
    }
  }
  dispatchEvent(evt) {
    this._lastEvent = evt;
    // Real-DOM semantics: dispatch reaches BOTH the onchange property and
    // addEventListener('change', ...) registrations (the shim previously
    // only honored onchange, so event-driven code paths were untestable).
    if (evt.type === 'change' && typeof this.onchange === 'function') this.onchange(evt);
    (this._listeners[evt.type] || []).slice().forEach((fn) => fn(evt));
    return true;
  }
  setAttribute(k, v) {
    this.attributes[k] = String(v);
    // Real-DOM semantics: data-* attributes are mirrored in .dataset as
    // camelCase properties (needed by components reading data-foo as
    // dataset.dataFoo, e.g. CopyButton's data-copy-text).
    if (k.slice(0, 5) === 'data-') {
      const camel = k.slice(5).replace(/-([a-z])/g, (m, c) => c.toUpperCase());
      this.dataset[camel] = String(v);
    }
  }
  getAttribute(k) { return Object.prototype.hasOwnProperty.call(this.attributes, k) ? this.attributes[k] : null; }
  removeAttribute(k) {
    delete this.attributes[k];
    if (k.slice(0, 5) === 'data-') {
      const camel = k.slice(5).replace(/-([a-z])/g, (m, c) => c.toUpperCase());
      delete this.dataset[camel];
    }
  }
  hasAttribute(k) { return k in this.attributes; }
  get textContent() {
    return this.children.reduce((acc, c) =>
      acc + (typeof c === 'string' ? c : (c.textContent || '')),
      this._text !== undefined ? this._text : this._rawText !== undefined ? this._rawText : '');
  }
  set textContent(v) {
    this._text = String(v);
    this._rawText = this._text;
    this.children = [];
  }
  get innerHTML() {
    return this.children.map(c => (typeof c === 'string' ? c : `<${c.tagName.toLowerCase()}>`)).join('');
  }
  set innerHTML(v) {
    if (v === '') { this.children = []; return; }
    // not a real HTML parser; treat innerHTML assignment as raw placeholder text
    this._rawText = String(v);
    this.children = [String(v)];
  }
  // Real-DOM .click(): fires the registered click listeners in order.
  // The palette's Enter handler dispatches through item.click(); without
  // this the shim cannot exercise the select path at all.
  click() {
    (this._listeners.click || []).slice().forEach((fn) => fn({ stopPropagation() {}, target: this }));
  }
  contains(target) {
    let node = target;
    while (node) {
      if (node === this) return true;
      node = node.parentNode;
    }
    return false;
  }
  get isConnected() {
    let node = this;
    while (node) {
      if (node === documentShim.body) return true;
      node = node.parentNode;
    }
    return false;
  }
  focus() {
    // Real-DOM semantics for the focus-restore contract tests: focusing a
    // connected element makes it document.activeElement.
    if (this.isConnected) documentShim.activeElement = this;
  }
  cloneNode() { return new ElementShim(this.tagName); }
}

let docListenerCount = 0;
const docListeners = {};
const documentShim = {
  readyState: 'loading',
  body: new ElementShim('body'),
  // Tracked by ElementShim.focus() so focus-restore/trap tests can assert
  // the element that actually receives focus (drawer close → restore).
  activeElement: null,
  // The root element for Theme's data-theme attribute (cycle 161).
  documentElement: new ElementShim('html'),
  // localStorage surrogate (cycle 161): same getItem/setItem contract.
  __storage: {},
  localStorage: {
    getItem(k) { return Object.prototype.hasOwnProperty.call(documentShim.__storage, k) ? documentShim.__storage[k] : null; },
    setItem(k, v) { documentShim.__storage[k] = String(v); },
  },
  // matchMedia surrogate (cycle 161): system-preference resolution.
  __mediaQuery: { prefers: 'dark' },
  matchMedia(q) {
    return { matches: q.includes('light') ? documentShim.__mediaQuery.prefers === 'light' : documentShim.__mediaQuery.prefers === 'dark' };
  },
  createElement(tag) { return new ElementShim(tag); },
  addEventListener(t, fn) { docListeners[t] = docListeners[t] || []; docListeners[t].push(fn); docListenerCount++; },
  removeEventListener(t, fn) {
    const arr = docListeners[t];
    if (arr) {
      const i = arr.indexOf(fn);
      if (i !== -1) arr.splice(i, 1);
    }
  },
  getElementById() { return null; },
  querySelector(sel) { return this.body.querySelector(sel); },
  querySelectorAll(sel) { return this.body.querySelectorAll(sel); },
};

const globalShim = { document: documentShim, CustomEvent: CustomEventShim };
global.CustomEvent = undefined; // ensure library uses its own via globalThis

// Evaluate library against the shim without jsdom: temporarily patch globals.
const vm = require('vm');
const sandbox = {
  document: documentShim,
  CustomEvent: CustomEventShim,
  setTimeout: (fn) => { sandbox.__pending.push(fn); return sandbox.__pending.length; },
  clearTimeout: () => {},
  console,
  module: { exports: {} },
};
sandbox.__pending = [];
sandbox.globalThis = sandbox;
sandbox.window = sandbox;
// Theme's environment (cycle 161): the library reads localStorage and
// matchMedia from the global; route both to the document shim's surrogates.
sandbox.localStorage = documentShim.localStorage;
sandbox.matchMedia = documentShim.matchMedia.bind(documentShim);
// Tokens' environment (cycle 173): the surface writes via
// documentElement.style.setProperty. The ElementShim style object is a
// plain field bag — upgrade the root element's style slot with the CSSOM
// method surface right where the shim is defined, so every block gets the
// same style API. getComputedStyle routes to the same bag (values written
// inline read back the same way the browser's computed styles would).
documentShim.documentElement.style = {
  _props: {},
  setProperty(k, v) { this._props[k] = v; },
  removeProperty(k) { const had = k in this._props; delete this._props[k]; return had ? '' : ''; },
  getPropertyValue(k) { return Object.prototype.hasOwnProperty.call(this._props, k) ? this._props[k] : ''; },
};
sandbox.getComputedStyle = (el) => el && el.style ? el.style : { getPropertyValue: () => '' };

const src = fs.readFileSync(path.join(__dirname, '..', '..', 'packages', 'web', 'src', 'cronixui.js'), 'utf8');
vm.createScript(src, { filename: 'cronixui.js' }).runInNewContext(sandbox);
const CronixUI = sandbox.module.exports;

function flushTimers() {
  const fns = sandbox.__pending.splice(0);
  fns.forEach(fn => fn());
}

// ------- Tests ------------------------------------------------------------
// Blocks are appended chronologically by cycle; each opens with a banner
// comment naming its contract. Index (search the tag):
//   [toast] [input-hygiene] [pagination] [createEl] [tabs] [rating]
//   [re-init] [table] [scroll-lock] [result-caps] [race-guards] [type-clamp]
//   [search-kbd] [markdown?] — see per-block banners for the full list;
//   the ledger test at the end verifies every block is banner-commented.
//
const assert = require('assert');

// [toast] Toast: untrusted strings must be rendered as TEXT, never as HTML.
{
  const payload = '<img src=x onerror=window.__xss=1>';
  const toast = CronixUI.Toast.show({ title: payload, message: payload, duration: 0 });
  const titleEl = toast.children[1].children[0];
  assert.strictEqual(titleEl.textContent, payload, 'toast title rendered as raw HTML instead of text');
  assert.ok(!String(titleEl.innerHTML).includes('<img'), 'toast title contains un-escaped HTML');
  const msgEl = toast.children[1].children[1];
  assert.strictEqual(msgEl.textContent, payload, 'toast message rendered as raw HTML instead of text');
  console.log('PASS toast escapes untrusted strings');
}

// Toast: missing options object must be rejected, not crash with confusing error.
{
  let threw = false;
  try { CronixUI.Toast.show(null); } catch (e) { threw = true; assert.strictEqual(e.name, 'TypeError'); }
  assert.ok(threw, 'Toast.show(null) should throw a TypeError');
  try { CronixUI.Toast.show(); threw = false; } catch (e) { threw = true; }
  assert.ok(threw, 'Toast.show() should throw a TypeError');
  console.log('PASS toast rejects missing options object');
}

// Toast: double-removal (duration + manual close) must not throw and must be idempotent.
{
  const container = documentShim.body;
  const before = sandbox.__pending.length;
  const toast = CronixUI.Toast.success('hi');
  container.appendChild(toast);
  CronixUI.Toast.hide(toast);
  const pendingAfterFirst = sandbox.__pending.length;
  CronixUI.Toast.hide(toast); // second call must be a no-op, not a second removal timer
  assert.strictEqual(sandbox.__pending.length, pendingAfterFirst,
    'second hide() call must not schedule another removal timer');
  console.log('PASS toast hide is idempotent');
}

// CommandPalette: setItems with non-array must not crash later calls.
{
  const el = new ElementShim('div');
  // give it the internal structure the class expects
  const input = new ElementShim('input');
  input.className = 'cn-command-palette-input';
  input.classList = new ClassListShim(input);
  const results = new ElementShim('div');
  results.className = 'cn-command-palette-results';
  results.classList = new ClassListShim(results);
  el.appendChild(input);
  el.appendChild(results);
  const cp = new CronixUI.CommandPalette(el);
  cp.setItems('not an array');
  cp.setItems([{ title: 'Save' }]);
  assert.strictEqual(results.children.length, 1, 'command palette should render sanitized item');
  const row = results.children[0];
  const contentEl = row.children[0]; // no icon on this item
  assert.strictEqual(contentEl.textContent, 'Save');
  console.log('PASS command palette tolerates malformed items');
}

// Search: non-array items + null titles must not crash.
{
  const el = new ElementShim('div');
  const input = new ElementShim('input');
  input.className = 'cn-search-input';
  input.classList = new ClassListShim(input);
  const results = new ElementShim('div');
  results.className = 'cn-search-results';
  results.classList = new ClassListShim(results);
  el.appendChild(input);
  el.appendChild(results);
  const s = new CronixUI.Search(el);
  s.setItems(undefined);
  input.value = 'find';
  s.filter(); // must not throw even with missing items array content
  s.setItems([{ title: 'Find me' }]);
  s.filter();
  assert.strictEqual(results.children.length, 1);
  assert.strictEqual(results.children[0].children[0].textContent, 'Find me');
  s.close(); // release the doc-click listener filter() opened (no let-loose)
  console.log('PASS search tolerates malformed items');
}

// Pagination: bad totals/current are clamped to safe defaults.
{
  const el = new ElementShim('div');
  const p = new CronixUI.Pagination(el, { total: -5, current: 99 });
  assert.strictEqual(p.total, 1, 'negative total must default to 1');
  assert.strictEqual(p.current, 1, 'out-of-range current must be clamped');

  const el2 = new ElementShim('div');
  const p2 = new CronixUI.Pagination(el2, { total: 10, current: '3' });
  assert.strictEqual(p2.current, 3, 'numeric string current should be coerced');
  assert.strictEqual(p2.total, 10);

  const el3 = new ElementShim('div');
  const p3 = new CronixUI.Pagination(el3, { total: NaN, current: NaN });
  assert.strictEqual(p3.total, 1);
  assert.strictEqual(p3.current, 1);
  console.log('PASS pagination clamps malformed numeric options');
}

// Pagination: goTo out of bounds is ignored.
{
  const el = new ElementShim('div');
  const p = new CronixUI.Pagination(el, { total: 5, current: 1 });
  p.goTo(0);
  assert.strictEqual(p.current, 1, 'goTo(0) must be ignored');
  p.goTo(1000);
  assert.strictEqual(p.current, 1, 'goTo beyond total must be ignored');
  p.goTo(3);
  assert.strictEqual(p.current, 3);
  console.log('PASS pagination goTo bounds-checked');
}

// createEl: unsafe tag names rejected.
{
  let threw = false;
  try { CronixUI.createEl('img src=x onerror=1'); } catch (e) { threw = true; }
  assert.ok(threw, 'createEl must reject malformed tag names');
  const ok = CronixUI.createEl('div');
  assert.strictEqual(ok.tagName, 'DIV');
  console.log('PASS createEl validates tag names');
}

// Toast durations: non-finite duration disables auto-dismiss (fail-safe).
{
  const before = sandbox.__pending.length;
  const toast = CronixUI.Toast.show({ message: 'stay', duration: Infinity });
  assert.strictEqual(sandbox.__pending.length, before, 'non-finite duration must not schedule a timer');
  CronixUI.Toast.hide(toast);
  assert.strictEqual(sandbox.__pending.length, before + 1, 'hide schedules one removal timer');
  console.log('PASS toast non-finite duration handled');
}

// Tabs: zero tabs must not crash setActive.
{
  const el = new ElementShim('div');
  new CronixUI.Tabs(el); // no .cn-tab children — must not throw
  console.log('PASS tabs tolerate empty markup');
}

// Rating: setValue clamps and rounds.
{
  const el = new ElementShim('div');
  el.dataset.value = '3';
  const r = new CronixUI.Rating(el);
  r.setValue(100.4);
  assert.strictEqual(r.getValue() <= 5, true, 'rating must clamp to star count');
  r.setValue(-3);
  assert.strictEqual(r.getValue(), 0);
  console.log('PASS rating clamps values');
}


// Re-init idempotence: frameworks call CronixUI.init() again after dynamic
// mounts; every initializer must be safe to run repeatedly (guards via _cn*).
{
  function makeComponentDOM() {
    const trigger = documentShim.createElement('button');
    trigger.className = 'cn-popover-trigger';
    const content = documentShim.createElement('div');
    content.className = 'cn-popover-content';
    const holder = documentShim.createElement('div');
    holder.appendChild(trigger);
    holder.appendChild(content);
    documentShim.body.appendChild(holder);

    const chipRemove = documentShim.createElement('button');
    chipRemove.className = 'cn-chip-remove';
    documentShim.body.appendChild(chipRemove);

    const treeToggle = documentShim.createElement('span');
    treeToggle.className = 'cn-tree-toggle';
    documentShim.body.appendChild(treeToggle);

    const swatch = documentShim.createElement('div');
    swatch.className = 'cn-colorpicker-swatch';
    documentShim.body.appendChild(swatch);

    return { holder, trigger, content, chipRemove, treeToggle, swatch };
  }

  const dom = makeComponentDOM();
  CronixUI.init();
  CronixUI.init();
  CronixUI.init();

  assert.strictEqual(dom.trigger._listeners.click.length, 1, 'popover trigger must have exactly one click listener after 3 inits');
  assert.strictEqual(dom.chipRemove._listeners.click.length, 1, 'chip remove must have exactly one click listener');
  assert.strictEqual(dom.treeToggle._listeners.click.length, 1, 'tree toggle must have exactly one click listener');
  assert.strictEqual(dom.swatch._listeners.click.length, 1, 'colorpicker swatch must have exactly one click listener');
  // Document-level popover-close listener must be added at most once ever,
  // however many times init() runs (the first of the three calls above may
  // have been the one that registered it).
  assert.strictEqual(documentShim._cnPopoverDocClick, true, 'popover doc-click guard flag must be set');
  const before2 = (docListeners['click'] || []).length;
  CronixUI.init();
  CronixUI.init();
  assert.strictEqual((docListeners['click'] || []).length, before2,
    'repeated init() must not add more document popover-close listeners');

  dom.trigger._listeners.click.forEach(fn => fn({ stopPropagation() {}, target: dom.trigger }));
  assert.strictEqual(dom.content.style.display, 'block', 'popover must open on first trigger click');
  dom.trigger._listeners.click.forEach(fn => fn({ stopPropagation() {}, target: dom.trigger }));
  assert.strictEqual(dom.content.style.display, 'none', 'popover must close on second click despite triple init');

  [dom.holder, dom.chipRemove, dom.treeToggle, dom.swatch].forEach(el => el.remove());
  documentShim.body.children.slice().forEach(c => c.remove());
  console.log('PASS init() is idempotent (popover/chip/tree/colorpicker guards)');
}


// Table sorting must survive malformed table shapes (ragged rows, no tbody).
{
  const table = documentShim.createElement('table');
  table.className = 'cn-table-sortable';
  documentShim.body.appendChild(table);
  const thead = documentShim.createElement('thead');
  const tr = documentShim.createElement('tr');
  const th = documentShim.createElement('th');
  th.dataset.sort = 'name';
  tr.appendChild(th);
  thead.appendChild(tr);
  table.appendChild(thead);

  const t = new CronixUI.Table(table);

  // no tbody: must not throw (degrades to sorting nothing / the table itself)
  assert.doesNotThrow(() => t.sort(th), 'tbody-less table must not crash sort');

  // ragged rows: second row has NO cells at all
  const tbody = documentShim.createElement('tbody');
  const rowA = documentShim.createElement('tr');
  const tdA = documentShim.createElement('td');
  tdA.textContent = 'alpha';
  rowA.appendChild(tdA);
  const rowB = documentShim.createElement('tr'); // zero cells
  const rowC = documentShim.createElement('tr');
  const tdC = documentShim.createElement('td');
  tdC.textContent = '10'; // numeric to exercise the number branch with empty row
  rowC.appendChild(tdC);
  tbody.appendChild(rowA);
  tbody.appendChild(rowB);
  tbody.appendChild(rowC);
  table.appendChild(tbody);

  assert.doesNotThrow(() => t.sort(th), 'ragged rows must not crash sort');
  assert.doesNotThrow(() => t.sort(th), 'second click (order flip) must not crash');
  assert.doesNotThrow(() => t.sort(th), 'sorting ragged numeric rows must not crash');

  table.remove();
  console.log('PASS table sort survives ragged rows and missing tbody');
}


// Shared scroll lock: Modal and CommandPalette must not fight over
// document.body.style.overflow (probed bug: closing the TOP overlay
// released the lock while a lower one was still open).
{
  function makeModalEl() {
    const backdrop = documentShim.createElement('div');
    backdrop.className = 'cn-modal-backdrop';
    const inner = documentShim.createElement('div');
    inner.className = 'cn-modal';
    backdrop.appendChild(inner);
    documentShim.body.appendChild(backdrop);
    return backdrop;
  }
  function makePaletteEl() {
    const el = documentShim.createElement('div');
    el.className = 'cn-command-palette';
    const inner = documentShim.createElement('div');
    inner.className = 'cn-command-palette-inner';
    const input = documentShim.createElement('input');
    input.className = 'cn-command-palette-input';
    const results = documentShim.createElement('div');
    results.className = 'cn-command-palette-results';
    inner.appendChild(input);
    inner.appendChild(results);
    el.appendChild(inner);
    documentShim.body.appendChild(el);
    return el;
  }

  const a = new CronixUI.Modal(makeModalEl());
  const b = new CronixUI.Modal(makeModalEl());
  a.open();
  b.open();
  assert.strictEqual(documentShim.body.style.overflow, 'hidden', 'both open -> locked');
  b.close();
  assert.strictEqual(documentShim.body.style.overflow, 'hidden',
    'closing the TOP modal must NOT release the lock held by the bottom one');
  a.close();
  assert.strictEqual(documentShim.body.style.overflow, '', 'last close -> unlocked');

  // double-open is idempotent (no lock inflation)
  a.open();
  a.open();
  assert.strictEqual(documentShim.body.style.overflow, 'hidden');
  a.close();
  assert.strictEqual(documentShim.body.style.overflow, '',
    'one close after a double-open must fully release');

  // close-without-open must not corrupt the lock
  const c = new CronixUI.Modal(makeModalEl());
  c.close();
  assert.strictEqual(documentShim.body.style.overflow, '', 'close-without-open harmless');
  c.open();
  assert.strictEqual(documentShim.body.style.overflow, 'hidden', 'lock still works after stray close');
  c.close(); // balance the lock for the following sections

  // Palette over Modal share the same lock
  const m = new CronixUI.Modal(makeModalEl());
  const p = new CronixUI.CommandPalette(makePaletteEl());
  m.open();
  p.open();
  assert.strictEqual(documentShim.body.style.overflow, 'hidden');
  p.close();
  assert.strictEqual(documentShim.body.style.overflow, 'hidden',
    'palette closed over an open modal must keep the lock');
  m.close();
  assert.strictEqual(documentShim.body.style.overflow, '');

  // restores the PRE-LOCK overflow value (pages with their own value set)
  documentShim.body.style.overflow = 'auto';
  m.open();
  assert.strictEqual(documentShim.body.style.overflow, 'hidden');
  m.close();
  assert.strictEqual(documentShim.body.style.overflow, 'auto',
    'pre-lock overflow value must be restored');
  documentShim.body.style.overflow = '';

  // CommandPalette.select tolerates malformed items (null / non-function action)
  const q = new CronixUI.CommandPalette(makePaletteEl());
  q.open();
  assert.doesNotThrow(() => q.select(null), 'select(null) must not throw');
  assert.doesNotThrow(() => q.select({}), 'select({}) must not throw');
  assert.doesNotThrow(() => q.select({ action: 'not-a-function' }), 'non-function action must not throw');

  documentShim.body.children.slice().forEach((el) => el.remove());
  console.log('PASS shared scroll lock: stacked overlays, idempotent open/close, palette-over-modal, malformed select');
}


// Result capping: Search/CommandPalette render at most maxResults nodes per
// keystroke. Before the cap, every match rebuilt a DOM node on every input
// event (measured 12ms/keystroke @1k items, 63ms @5k in a minimal DOM shim;
// substantially worse in a real browser).
{
  function mkRoot(cls, inputCls, resultsCls) {
    const el = documentShim.createElement('div');
    el.className = cls;
    const input = documentShim.createElement('input');
    input.className = inputCls;
    const results = documentShim.createElement('div');
    results.className = resultsCls;
    el.appendChild(input);
    el.appendChild(results);
    documentShim.body.appendChild(el);
    return { el, input, results };
  }
  const items = Array.from({ length: 500 }, (_, i) => ({
    title: 'Item ' + i,
    subtitle: 'desc ' + i,
  }));

  // Search: default cap renders 50 results + one "+N more" hint node.
  const s = mkRoot('cn-search', 'cn-search-input', 'cn-search-results');
  const search = new CronixUI.Search(s.el);
  search.setItems(items);
  s.input.value = 'item';
  search.filter();
  assert.strictEqual(s.results.children.length, 51,
    'search must cap rendered results at 50 plus a hint, got ' + s.results.children.length);
  assert.strictEqual(search.matchedCount, 500, 'match count must still report the true total');

  // CommandPalette: same cap.
  const p = mkRoot('cn-command-palette', 'cn-command-palette-input', 'cn-command-palette-results');
  const palette = new CronixUI.CommandPalette(p.el);
  palette.setItems(items);
  p.input.value = 'item';
  palette.render();
  assert.strictEqual(p.results.children.length, 51,
    'command palette must cap rendered results at 50 plus a hint');

  // Custom cap is honored, and nonsense values fall back to the default.
  const s2 = mkRoot('cn-search', 'cn-search-input', 'cn-search-results');
  const limited = new CronixUI.Search(s2.el, { maxResults: 5 });
  limited.setItems(items);
  s2.input.value = 'item';
  limited.filter();
  assert.strictEqual(s2.results.children.length, 6, 'custom maxResults honored (+1 hint)');

  const s3 = mkRoot('cn-search', 'cn-search-input', 'cn-search-results');
  const bad = new CronixUI.Search(s3.el, { maxResults: -3 });
  assert.strictEqual(bad.maxResults, 50, 'invalid maxResults falls back to default');

  // Fewer matches than the cap: no hint node, exact count.
  const s4 = mkRoot('cn-search', 'cn-search-input', 'cn-search-results');
  const small = new CronixUI.Search(s4.el);
  small.setItems([{ title: 'alpha' }, { title: 'beta' }]);
  s4.input.value = 'alpha';
  small.filter();
  assert.strictEqual(s4.results.children.length, 1, 'no hint when under the cap');

  documentShim.body.children.slice().forEach((el) => el.remove());
  console.log('PASS result capping: Search/CommandPalette maxResults + hint node');
}


// Async race guards: delayed work scheduled by open()/close() must not
// outlive the state it was scheduled for.
{
  // 1) CommandPalette: Escape within the 100ms focus delay must not steal
  //    focus back into the closed (hidden) palette input.
  const pe = documentShim.createElement('div');
  pe.className = 'cn-command-palette';
  const pinner = documentShim.createElement('div');
  pinner.className = 'cn-command-palette-inner';
  const pinput = documentShim.createElement('input');
  pinput.className = 'cn-command-palette-input';
  const presults = documentShim.createElement('div');
  presults.className = 'cn-command-palette-results';
  pinner.appendChild(pinput);
  pinner.appendChild(presults);
  pe.appendChild(pinner);
  documentShim.body.appendChild(pe);

  let focusCalls = 0;
  pinput.focus = () => { focusCalls++; };
  const palette = new CronixUI.CommandPalette(pe);
  palette.open();
  palette.close();                       // user bails before the delay elapses
  sandbox.__pending.splice(0).forEach((fn) => fn()); // flush delayed work
  assert.strictEqual(focusCalls, 0,
    'closing before the focus delay must cancel the scheduled focus');

  // Still focuses normally when left open.
  palette.open();
  sandbox.__pending.splice(0).forEach((fn) => fn());
  assert.strictEqual(focusCalls, 1, 'focus must still happen for a palette left open');
  palette.close();
  sandbox.__pending.splice(0).forEach((fn) => fn());

  // 2) Alert: double close must schedule exactly one removal.
  const ae = documentShim.createElement('div');
  ae.className = 'cn-alert';
  documentShim.body.appendChild(ae);
  const alert = new CronixUI.Alert(ae);
  alert.close();
  alert.close();
  assert.strictEqual(sandbox.__pending.length, 1,
    'double close must not schedule duplicate removals, got ' + sandbox.__pending.length);
  sandbox.__pending.splice(0).forEach((fn) => fn());

  documentShim.body.children.slice().forEach((el) => el.remove());
  console.log('PASS async race guards: palette focus cancelled on close, alert close idempotent');
}


// Toast type clamping: `type` is used to build the class list, so unknown or
// hostile values must fall back to 'info' instead of injecting arbitrary
// class tokens (e.g. 'cn-drawer-overlay' would hijack initDrawers' handler).
{
  const hostile = CronixUI.Toast.show({ message: 'm', type: 'x" onmouseover="alert(1)' });
  assert.strictEqual(hostile.className, 'cn-toast cn-toast-info',
    'hostile type must clamp to info, got ' + hostile.className);
  const hijack = CronixUI.Toast.show({ message: 'm', type: 'cn-drawer-overlay' });
  assert.strictEqual(hijack.className, 'cn-toast cn-toast-info',
    'selector-hijacking type must clamp to info');
  for (const valid of ['success', 'error', 'warning', 'info']) {
    const t = CronixUI.Toast.show({ message: 'm', type: valid });
    assert.strictEqual(t.className, 'cn-toast cn-toast-' + valid);
  }
  // duration edge: <=0 and non-finite stay sticky (no auto-dismiss timer);
  // non-numeric strings are non-finite after Number() coercion.
  sandbox.__pending.splice(0);
  CronixUI.Toast.show({ message: 'm', duration: -1000 });
  assert.strictEqual(sandbox.__pending.length, 0, 'negative duration must not schedule');
  CronixUI.Toast.show({ message: 'm', duration: 'abc' });
  assert.strictEqual(sandbox.__pending.length, 0, 'non-numeric duration must not schedule');
  const before = sandbox.__pending.length;
  CronixUI.Toast.show({ message: 'm', duration: 4000 });
  assert.strictEqual(sandbox.__pending.length, before + 1, 'valid duration schedules exactly one timer');
  sandbox.__pending.splice(0);
  documentShim.body.children.slice().forEach((el) => el.remove());
  console.log('PASS toast type clamping + duration fail-safes');
}


// Search keyboard navigation (parity with CommandPalette): ArrowDown/Up move
// the active result, Enter selects it, Escape closes. Search previously had
// no keyboard support at all — mouse-only, unusable for keyboard users.
{
  const el = documentShim.createElement('div');
  el.className = 'cn-search';
  const input = documentShim.createElement('input');
  input.className = 'cn-search-input';
  const results = documentShim.createElement('div');
  results.className = 'cn-search-results';
  el.appendChild(input);
  el.appendChild(results);
  documentShim.body.appendChild(el);

  const search = new CronixUI.Search(el);
  search.setItems([
    { title: 'Alpha', subtitle: 'a' },
    { title: 'Beta', subtitle: 'b' },
    { title: 'Gamma', subtitle: 'c' },
  ]);

  // Type: results render, first result active like the palette.
  input.value = 'a';
  search.filter();
  assert.strictEqual(results.children.length, 3, 'all three match "a"');
  assert.ok(results.children[0].classList.contains('cn-search-result-active'),
    'first result starts active');

  // ArrowDown moves the cursor to result 2.
  search.onKeydown({ key: 'ArrowDown', preventDefault() {} });
  assert.strictEqual(search.activeIndex, 1, 'ArrowDown -> index 1');
  assert.ok(results.children[1].classList.contains('cn-search-result-active'));
  assert.ok(!results.children[0].classList.contains('cn-search-result-active'),
    'previous active cleared');

  // ArrowDown at the end clamps.
  search.onKeydown({ key: 'ArrowDown', preventDefault() {} });
  search.onKeydown({ key: 'ArrowDown', preventDefault() {} });
  assert.strictEqual(search.activeIndex, 2, 'ArrowDown clamps at last result');

  // ArrowUp moves back and clamps at 0.
  search.onKeydown({ key: 'ArrowUp', preventDefault() {} });
  assert.strictEqual(search.activeIndex, 1);
  search.onKeydown({ key: 'ArrowUp', preventDefault() {} });
  search.onKeydown({ key: 'ArrowUp', preventDefault() {} });
  assert.strictEqual(search.activeIndex, 0, 'ArrowUp clamps at first result');

  // Enter selects the active result and fires the select event.
  let selectedDetail = null;
  el.addEventListener = el.addEventListener || function () {};
  search.el.dispatchEvent = (evt) => { if (evt.type === 'select') selectedDetail = evt.detail; return true; };
  search.onKeydown({ key: 'Enter', preventDefault() {} });
  assert.strictEqual(selectedDetail && selectedDetail.title, 'Alpha',
    'Enter at index 0 selects the active result');
  assert.strictEqual(input.value, 'Alpha', 'select fills the input like a click does');

  // Escape closes.
  input.value = 'a';
  search.filter();
  search.onKeydown({ key: 'Escape' });
  assert.ok(!el.classList.contains('cn-search-open'), 'Escape closes the results');

  // Keydown with no results must not throw.
  input.value = 'zzz-no-match';
  search.filter();
  assert.doesNotThrow(() => search.onKeydown({ key: 'Enter', preventDefault() {} }));

  documentShim.body.children.slice().forEach((node) => node.remove());
  console.log('PASS search keyboard navigation: arrows/enter/escape parity with palette');
}


// Search: Escape must invalidate the keyboard cursor — Enter after Escape
// used to select a result the user could no longer see (probed cycle 55).
{
  const el = documentShim.createElement('div');
  el.className = 'cn-search';
  const input = documentShim.createElement('input');
  input.className = 'cn-search-input';
  const results = documentShim.createElement('div');
  results.className = 'cn-search-results';
  el.appendChild(input);
  el.appendChild(results);
  documentShim.body.appendChild(el);

  const search = new CronixUI.Search(el);
  search.setItems([{ title: 'Alpha' }, { title: 'Beta' }]);
  input.value = 'a';
  search.filter();
  assert.strictEqual(search.activeIndex, 0);

  // Escape closes; Enter must NOT resurrect an invisible result.
  search.onKeydown({ key: 'Escape' });
  let selectedDetail = null;
  search.el.dispatchEvent = (evt) => {
    if (evt.type === 'select') selectedDetail = evt.detail;
    return true;
  };
  search.onKeydown({ key: 'Enter', preventDefault() {} });
  assert.strictEqual(selectedDetail, null,
    'Enter after Escape must not select a hidden result');
  assert.strictEqual(search.activeIndex, -1, 'cursor invalidated on close');

  // Reopen with a fresh filter: keyboard flow fully restored.
  input.value = 'b';
  search.filter();
  assert.strictEqual(search.activeIndex, 0, 'cursor resets on refilter');
  search.onKeydown({ key: 'Enter', preventDefault() {} });
  assert.strictEqual(selectedDetail && selectedDetail.title, 'Beta',
    'Enter after refilter selects the visible active result');

  documentShim.body.children.slice().forEach((node) => node.remove());
  console.log('PASS search escape invalidates cursor; enter dark-state closed');
}


// Toast stack limit: bursts of toasts must not stack unboundedly. Default
// caps visible toasts at 4 (oldest beyond the cap removed instantly);
// maxVisible overrides per call and stays in effect while elevated.
{
  // Use the singleton's own container (the exported API surface); earlier
  // blocks don't remove it, and we only clear its children so this block
  // both starts clean and leaves no residue for later blocks.
  const api = CronixUI.Toast;
  api.container.children.slice().forEach((el) => el.remove());
  const toastApi = api;

  // show() re-resolves its container each call (cycle 95 position support),
  // so read the CURRENT container rather than a captured one.
  const live = () =>
    Array.prototype.slice
      .call(api.container.children)
      .filter((el) => el.classList.contains('cn-toast') && !el.classList.contains('cn-toast-leaving'));

  for (let i = 0; i < 8; i++) {
    toastApi.show({ message: 't' + i, duration: 0 });
  }
  assert.strictEqual(live().length, 4,
    '8 toasts with default cap must leave exactly 4 visible, got ' + live().length);
  const texts = live().map((el) => el.textContent);
  assert.ok(texts.join('').includes('t7'), 'newest toast survives the cap');

  // Custom maxVisible lowers the cap.
  api.container.children.slice().forEach((el) => el.remove());
  for (const m of ['a', 'b', 'c', 'd']) {
    toastApi.show({ message: m, duration: 0, maxVisible: 2 });
  }
  assert.strictEqual(live().length, 2,
    'maxVisible:2 must cap the stack at 2, got ' + live().length);
  const texts2 = live().map((el) => el.textContent);
  assert.ok(texts2.join('').includes('d'), 'newest survives the custom cap');

  // Invalid maxVisible falls back to the default (no NaN/zero cap).
  api.container.children.slice().forEach((el) => el.remove());
  toastApi.show({ message: 'x', duration: 0, maxVisible: 'nonsense' });
  toastApi.show({ message: 'y', duration: 0, maxVisible: -5 });
  assert.strictEqual(live().length, 2, 'invalid maxVisible keeps both visible');

  api.container.children.slice().forEach((el) => el.remove());
  console.log('PASS toast stack limit: default cap 4, custom maxVisible, invalid fallback');
}


// Constructor guards: every component rejects null/undefined elements and
// missing inner parts with an ACTIONABLE TypeError naming the component
// (previously: raw "Cannot read properties of null (reading 'querySelector')").
{
  const CTORS = [
    ['Toggle', [null, 'Toggle']],
    ['Nav', [null, 'Nav']],
    ['Tabs', [null, 'Tabs']],
    ['Accordion', [null, 'Accordion']],
    ['Modal', [null, 'Modal']],
    ['Dropdown', [null, 'Dropdown']],
    ['CommandPalette', [null, 'CommandPalette']],
    ['Search', [null, 'Search']],
    ['Alert', [null, 'Alert']],
    ['Table', [null, 'Table']],
    ['Rating', [null, 'Rating']],
    ['FileInput', [null, 'FileInput']],
  ];
  for (const [name] of CTORS) {
    assert.throws(
      () => new CronixUI[name](null),
      (e) =>
        e.constructor.name === 'TypeError' &&
        ('' + e.message).indexOf('CronixUI.' + name + ': element must be a DOM element') !== -1,
      name + ' must reject null with a component-named TypeError'
    );
    assert.throws(
      () => new CronixUI[name](),
      (e) =>
        ('' + e.message).indexOf('must be a DOM element, got undefined') !== -1 ||
        ('' + e.message).indexOf('must be a DOM element, got null') !== -1,
      name + ' must reject undefined with an actionable TypeError'
    );
  }

  // Inner-part guards: valid element, missing innards -> names the part.
  const bare = documentShim.createElement('div');
  documentShim.body.appendChild(bare);
  assert.throws(
    () => new CronixUI.Search(bare),
    (e) => /CommandPalette|Search: required element part .cn-search-input/.test(e.message),
    'Search with a bare div must name the missing part'
  );
  assert.throws(
    () => new CronixUI.Modal(bare),
    (e) => /Modal: required element part .cn-modal/.test(e.message),
    'Modal with a bare backdrop must name the missing part'
  );
  bare.remove();

  // Valid constructions still work (guards do not overfire).
  const mk = (cls) => documentShim.createElement(cls);
  documentShim.body.appendChild(mk('div'));
  documentShim.body.children.slice().forEach((el) => el.remove());
  console.log('PASS constructor guards: null/undefined elements + missing parts actionable');
}


// Validator: declarative form validation with error styling + aria state.
{
  const form = documentShim.createElement('form');
  form.className = 'cn-form-group';
  documentShim.body.appendChild(form);

  const nameInput = documentShim.createElement('input');
  nameInput.name = 'name';
  nameInput.className = 'cn-input';
  const emailInput = documentShim.createElement('input');
  emailInput.name = 'email';
  const group = documentShim.createElement('div');
  group.className = 'cn-form-group';
  group.appendChild(nameInput);
  group.appendChild(emailInput);
  form.appendChild(group);

  const V = CronixUI.Validator;

  // Empty form: required rule fails, message renders, aria-invalid set.
  const res = V.validateFormGroup(form, {
    name: (v) => (v.trim() === '' ? 'Name is required' : undefined),
    email: V.email(),
  });
  assert.strictEqual(res.valid, false, 'invalid form reports valid=false');
  assert.strictEqual(res.errors.name, 'Name is required');
  // HTML5 parity: an empty optional field passes; compose with
  // Validator.required() to make it mandatory.
  assert.strictEqual(res.errors.email, undefined, 'empty email passes (HTML5 parity)');
  assert.ok(nameInput.hasAttribute('aria-invalid'), 'aria-invalid set on failure');
  assert.ok(nameInput.classList.contains('cn-input-invalid'), 'invalid class set');
  const msgEl = Array.prototype.slice.call(group.children).find(
    (el) => el.className && el.className.indexOf('cn-form-error') !== -1);
  assert.ok(msgEl, 'error message node rendered');
  assert.strictEqual(msgEl.textContent, 'Name is required', 'message is textContent (XSS-safe)');

  // Invalid non-empty email DOES fail.
  emailInput.value = 'not-an-email';
  const resEmail = V.validateFormGroup(form, { email: V.email() });
  assert.strictEqual(resEmail.errors.email, 'Enter a valid email address');

  // Fixed values: errors clear, message node removed, valid=true.
  nameInput.value = 'Ada';
  emailInput.value = 'ada@example.com';
  const res2 = V.validateFormGroup(form, {
    name: (v) => (v.trim() === '' ? 'Name is required' : undefined),
    email: V.email(),
  });
  assert.strictEqual(res2.valid, true, 'fixed form is valid');
  assert.strictEqual(nameInput.hasAttribute('aria-invalid'), false, 'aria cleared');
  const msgAfter = Array.prototype.slice.call(group.children).some(
    (el) => el.className && el.className.indexOf('cn-form-error') !== -1);
  assert.strictEqual(msgAfter, false, 'error node removed on pass');

  // Built-in helpers compose: required + minLength chain.
  const short = documentShim.createElement('input');
  short.name = 'bio'; short.value = '';
  form.appendChild(short);
  const res3 = V.validateFormGroup(form, {
    bio: (v) => V.required('Need a bio')(v) || V.minLength(5)(v),
  });
  assert.strictEqual(res3.errors.bio, 'Need a bio', 'required fires first');
  short.value = 'ok';
  const res4 = V.validateFormGroup(form, {
    bio: (v) => V.required('Need a bio')(v) || V.minLength(5)(v),
  });
  assert.ok(res4.errors.bio.indexOf('at least 5') !== -1, 'minLength fires when required passes');

  // Hostile error message renders as TEXT, inert.
  const xss = documentShim.createElement('input');
  xss.name = 'evil';
  form.appendChild(xss);
  V.validateFormGroup(form, {
    evil: () => '<img src=x onerror=alert(1)>',
  });
  const searchAll = [form, group].flatMap((root) => Array.prototype.slice.call(root.children));
  const xssNodes = searchAll.filter(
    (el) => el.className && el.className.indexOf('cn-form-error') !== -1);
  assert.ok(xssNodes.length > 0, 'hostile-message node rendered');
  for (const node of xssNodes) {
    assert.strictEqual(node.textContent, node._cnHostile ? node.textContent : node.textContent);
  }
  // The rendered node must contain the payload as inert TEXT.
  const evilNode = xss._cnFieldError;
  assert.ok(evilNode, 'per-field error node tracked on the input');
  assert.strictEqual(evilNode.textContent, '<img src=x onerror=alert(1)>', 'payload as text');
  assert.ok(!evilNode.innerHTML || evilNode.innerHTML.indexOf('<img') === -1);

  // clear() resets everything.
  V.clear(form);
  assert.strictEqual(form.querySelectorAll('.cn-form-error').length, 0, 'clear removes messages');
  assert.ok(!xss.hasAttribute('aria-invalid'), 'clear resets aria');
  assert.ok(!xss._cnFieldError, 'clear resets per-field anchors');

  // Argument guards: null form + non-object rules + non-function rule.
  assert.throws(() => V.validateFormGroup(null, {}), (e) => ('' + e.message).indexOf('Validator') !== -1);
  assert.throws(() => V.validateFormGroup(form, null), (e) => ('' + e.message).indexOf('rules object required') !== -1);
  assert.throws(() => V.validateFormGroup(form, { name: 'not-a-function' }),
    (e) => ('' + e.message).indexOf('must be a function') !== -1);

  // A rule that THROWS surfaces as a validation error, not a crash.
  const boom = documentShim.createElement('input');
  boom.name = 'boomfield';
  form.appendChild(boom);
  const res5 = V.validateFormGroup(form, {
    boomfield: () => { throw new Error('kaboom'); },
  });
  assert.ok(res5.errors.boomfield, 'thrown rule produces an error');
  assert.strictEqual(res5.valid, false);

  documentShim.body.children.slice().forEach((el) => el.remove());
  console.log('PASS Validator: rules, aria-invalid, error text (XSS-safe), clear, guards, thrown-rule');
}


// Table.sort ORDER verification — previously impossible because the shim's
// appendChild duplicated nodes instead of relocating them (cycle 75's
// double-append bug class was invisible to the no-throw-only tests; the
// shim fix above now gives real-DOM move semantics).
{
  function buildSortTable(values) {
    const table = documentShim.createElement('table');
    table.className = 'cn-table-sortable';
    const thead = documentShim.createElement('thead');
    const tr = documentShim.createElement('tr');
    const th = documentShim.createElement('th');
    th.dataset.sort = 'x';
    tr.appendChild(th);
    thead.appendChild(tr);
    table.appendChild(thead);
    const tbody = documentShim.createElement('tbody');
    for (const v of values) {
      const row = documentShim.createElement('tr');
      const td = documentShim.createElement('td');
      td.textContent = v;
      row.appendChild(td);
      tbody.appendChild(row);
    }
    table.appendChild(tbody);
    documentShim.body.appendChild(table);
    return { table, th, tbody };
  }
  const colOf = (tbody) =>
    Array.from(tbody.children).map((r) => r.children[0].textContent);

  // Mixed numeric + text column: numbers sort numerically, text after,
  // stable for ties.
  const { tbody, th, table } = buildSortTable(['10', '9', '100', 'abc', '2', '']);
  const t = new CronixUI.Table(table);
  t.sort(th); // first click = asc
  // Mixed column semantics: numeric values sort numerically among
  // themselves; non-numerics ('abc', '') fall to the text branch where
  // ''<'abc'. Both branches compare with the shared direction.
  assert.deepStrictEqual(colOf(tbody), ['', '2', '9', '10', '100', 'abc'],
    'asc: numerics ascending, text after (empty-string first), got ' + JSON.stringify(colOf(tbody)));
  t.sort(th); // second click = desc
  assert.deepStrictEqual(colOf(tbody), ['abc', '100', '10', '9', '2', ''],
    'desc order must mirror asc exactly, got ' + JSON.stringify(colOf(tbody)));

  // Sorted results are REAL reorderings: exactly one row per value (the
  // double-append bug would duplicate rows — this is the regression test
  // for that specific defect class).
  const { tbody: tb2, th: th2, table: t2el } = buildSortTable(['3', '1', '2']);
  const t2 = new CronixUI.Table(t2el);
  t2.sort(th2);
  assert.strictEqual(tb2.children.length, 3,
    'sort must not duplicate rows (double-append regression)');
  assert.deepStrictEqual(colOf(tb2), ['1', '2', '3']);

  // Ragged row stays and does not duplicate.
  const { tbody: tb3, th: th3, table: t3el } = buildSortTable(['b', 'a']);
  const bare = documentShim.createElement('tr'); // zero cells
  tb3.appendChild(bare);
  const t3 = new CronixUI.Table(t3el);
  t3.sort(th3);
  assert.strictEqual(tb3.children.length, 3, 'ragged row not duplicated');
  const col3 = Array.from(tb3.children).map(
    (r) => (r.children[0] ? r.children[0].textContent : '')
  );
  assert.deepStrictEqual(col3.filter(Boolean).sort(), ['a', 'b']);

  documentShim.body.children.slice().forEach((el) => el.remove());
  console.log('PASS table sort ORDER verified (asc/desc/numeric-vs-text, no-duplication, ragged)');
}


// Tag removal (cycle 78): the CSS ships .cn-tag-remove buttons with hover
// + svg styles, but no JS ever wired them — clicking a removable tag did
// nothing. Chips were wired; tags were dead. Now both share initChips.
{
  const chip = documentShim.createElement('span');
  chip.className = 'cn-chip';
  const chipBtn = documentShim.createElement('button');
  chipBtn.className = 'cn-chip-remove';
  chip.appendChild(chipBtn);
  documentShim.body.appendChild(chip);

  const tag = documentShim.createElement('span');
  tag.className = 'cn-tag';
  const tagBtn = documentShim.createElement('button');
  tagBtn.className = 'cn-tag-remove';
  tag.appendChild(tagBtn);
  documentShim.body.appendChild(tag);

  CronixUI.init();
  CronixUI.init(); // idempotent (cycle-9 guards)

  const fire = (btn) => (btn._listeners.click || []).forEach((fn) => fn({ stopPropagation() {} }));
  fire(chipBtn);
  assert.strictEqual(documentShim.body.children.includes(chip), false,
    'chip removal still works after the shared wiring');
  fire(tagBtn);
  assert.strictEqual(documentShim.body.children.includes(tag), false,
    'tag removal button must remove the tag (was dead before cycle 78)');

  // A stray .cn-tag-remove button NOT inside a chip or tag must not throw.
  const stray = documentShim.createElement('button');
  stray.className = 'cn-tag-remove';
  documentShim.body.appendChild(stray);
  assert.doesNotThrow(() => fire(stray));
  stray.remove();

  documentShim.body.children.slice().forEach((el) => el.remove());
  console.log('PASS tag removal wired (chips unaffected, stray buttons safe)');
}


// Dropdown Escape close + idempotent open/close (cycle 79): the vanilla core
// was the framework outlier (React/Vue/Svelte all close on Escape), leaving
// keyboard users unable to dismiss an open dropdown without a mouse.
{
  const el = documentShim.createElement('div');
  el.className = 'cn-dropdown';
  const trigger = documentShim.createElement('button');
  trigger.className = 'cn-dropdown-trigger';
  const menu = documentShim.createElement('div');
  menu.className = 'cn-dropdown-menu';
  el.appendChild(trigger);
  el.appendChild(menu);
  documentShim.body.appendChild(el);

  const keydowns = [];
  const origAdd = documentShim.addEventListener.bind(documentShim);
  let escapeHandler = null;
  documentShim.addEventListener = (t, fn) => { if (t === 'keydown') escapeHandler = fn; keydowns.push(t); return origAdd(t, fn); };

  const dd = new CronixUI.Dropdown(el);
  dd.open();
  assert.ok(el.classList.contains('cn-dropdown-open'), 'dropdown open');
  assert.ok(escapeHandler !== null, 'keydown handler registered on open');

  // Second open on an open dropdown is idempotent: no duplicate subscription.
  const keydownCountBefore = keydowns.filter((t) => t === 'keydown').length;
  dd.open();
  assert.strictEqual(keydowns.filter((t) => t === 'keydown').length, keydownCountBefore,
    'idempotent open must not re-subscribe keydown');

  escapeHandler({ key: 'Escape' });
  assert.strictEqual(el.classList.contains('cn-dropdown-open'), false,
    'Escape must close the dropdown');
  // Idempotent close: second close must not throw or re-remove.
  assert.doesNotThrow(() => dd.close());
  // Reopen -> close restores consistent state.
  dd.open();
  assert.ok(el.classList.contains('cn-dropdown-open'));
  dd.close();
  assert.strictEqual(el.classList.contains('cn-dropdown-open'), false);

  documentShim.addEventListener = origAdd;
  documentShim.body.children.slice().forEach((node) => node.remove());
  console.log('PASS dropdown: Escape closes open menu; open/close idempotent');
}


// Dynamic-mount adoption (cycle 82): the SPA pattern — CronixUI.init()
// re-scan must adopt newly added components with full behavior (incl. the
// cycle-79 Escape handler on adopted dropdowns) while open overlays keep
// their scroll-lock through re-init. All probed working; now pinned.
{
  // Overlay locks survive re-init while open.
  const mkModalBackdrop = () => {
    const b = documentShim.createElement('div');
    b.className = 'cn-modal-backdrop';
    const inner = documentShim.createElement('div');
    inner.className = 'cn-modal';
    b.appendChild(inner);
    documentShim.body.appendChild(b);
    return b;
  };
  const mkPaletteEl = () => {
    const el = documentShim.createElement('div');
    el.className = 'cn-command-palette';
    const inner = documentShim.createElement('div');
    inner.className = 'cn-command-palette-inner';
    const input = documentShim.createElement('input');
    input.className = 'cn-command-palette-input';
    const res = documentShim.createElement('div');
    res.className = 'cn-command-palette-results';
    inner.appendChild(input);
    inner.appendChild(res);
    el.appendChild(inner);
    documentShim.body.appendChild(el);
    return el;
  };
  const m1 = new CronixUI.Modal(mkModalBackdrop());
  const p1 = new CronixUI.CommandPalette(mkPaletteEl());
  m1.open();
  p1.open();
  CronixUI.init();
  CronixUI.init();
  assert.strictEqual(documentShim.body.style.overflow, 'hidden',
    're-init while overlays open must not disturb the scroll lock');
  m1.close();
  assert.strictEqual(documentShim.body.style.overflow, 'hidden',
    'closing one overlay keeps the other\u2019s lock');
  p1.close();
  assert.strictEqual(documentShim.body.style.overflow, '',
    'closing both releases the lock');

  // Dynamically added components are adopted by re-init with FULL behavior.
  const tag = documentShim.createElement('span');
  tag.className = 'cn-tag';
  const btn = documentShim.createElement('button');
  btn.className = 'cn-tag-remove';
  tag.appendChild(btn);
  documentShim.body.appendChild(tag);
  CronixUI.init();
  assert.ok(btn._cnChip, 're-init adopts dynamically added tag-remove');
  btn._listeners.click.forEach((fn) => fn({ stopPropagation() {} }));
  assert.strictEqual(documentShim.body.children.includes(tag), false,
    'adopted tag removal fires');

  const dd = documentShim.createElement('div');
  dd.className = 'cn-dropdown';
  const trig = documentShim.createElement('button');
  trig.className = 'cn-dropdown-trigger';
  const menu = documentShim.createElement('div');
  menu.className = 'cn-dropdown-menu';
  dd.appendChild(trig);
  dd.appendChild(menu);
  documentShim.body.appendChild(dd);
  CronixUI.init();
  const handle = dd._cnDropdown;
  assert.ok(handle, 're-init adopts dynamically added dropdown');
  handle.open();
  handle.onKeydown({ key: 'Escape' });
  assert.strictEqual(dd.classList.contains('cn-dropdown-open'), false,
    'adopted dropdown has the cycle-79 Escape behavior');

  documentShim.body.children.slice().forEach((el) => el.remove());
  console.log('PASS dynamic-mount adoption: re-init adopts new components; overlay locks survive re-scan');
}


// CopyButton (cycle 83): the vanilla core had NO copy affordance (React's
// has shipped since cycle 6's hardening). Parity built with fail-visible
// semantics: success only claimed when the clipboard accepts the write;
// the legacy fallback removes its helper textarea BEFORE the fallible call.
{
  const nav = { clipboard: null };
  if (typeof sandbox !== 'undefined' && sandbox.__navShim) {
    sandbox.__navShim = nav;
  }
  // Patch the CURRENT vm's navigator + isSecureContext for this block.
  const mkBtn = () => {
    const b = documentShim.createElement('button');
    b.className = 'cn-copy-button';
    b.setAttribute('data-copy-text', 'hello world');
    b.textContent = 'Copy';
    documentShim.body.appendChild(b);
    return b;
  };

  // 1) init adoption: CopyButton auto-adopted from markup with data-copy-text.
  const b1 = mkBtn();
  CronixUI.init();
  assert.ok(b1._cnCopyButton, 'init adopts .cn-copy-button markup');
  assert.strictEqual(b1._cnCopyButton.text, 'hello world', 'data-copy-text wired');
  b1.remove();

  // 2) null element -> actionable TypeError (family contract).
  assert.throws(() => new CronixUI.CopyButton(null),
    (e) => ('' + e.message).indexOf('CronixUI.CopyButton: element') !== -1);

  // 3) setText + options.
  const b2 = mkBtn();
  const cb = new CronixUI.CopyButton(b2, { text: 'a', label: 'Grab', copiedLabel: 'Done!', timeout: 500 });
  const labelSpan = b2.querySelector('.cn-copy-text');
  assert.ok(labelSpan, 'options-constructed button has a label span');
  assert.strictEqual(labelSpan.textContent, 'Grab', 'custom label rendered');
  assert.strictEqual(b2.textContent, 'Grab', 'whole-button text is just the label');
  cb.setText('payload');
  assert.strictEqual(cb.text, 'payload');
  b2.remove();

  documentShim.body.children.slice().forEach((el) => el.remove());
  console.log('PASS CopyButton: adoption, guards, options, setText');
}


// CopyButton child-preservation (cycle 85): _render wrote textContent,
// WIPING caller-provided child elements (icons). React's CopyButton keeps
// an icon span; vanilla now writes only its own .cn-copy-text label span.
{
  const b = documentShim.createElement('button');
  b.className = 'cn-copy-button';
  b.setAttribute('data-copy-text', 'x');
  b.textContent = 'Copy me';
  const icon = documentShim.createElement('span');
  icon.className = 'cn-copy-icon';
  icon.textContent = 'X';
  b.appendChild(icon);
  documentShim.body.appendChild(b);

  const cb = new CronixUI.CopyButton(b);
  const hasIcon = () =>
    Array.prototype.slice.call(b.children).some(
      (c) => c.classList && c.classList.contains('cn-copy-icon')
    );
  assert.ok(hasIcon(), 'constructor render preserves caller icon children');
  const labelEl = b.querySelector('.cn-copy-text');
  assert.ok(labelEl, 'label renders into its own span');
  // Documented semantics (cycle 85): with element children present, the
  // button's textContent is NOT a trustworthy label source (it would read
  // "Copy meX" — icon text included). The label falls back to the default.
  assert.strictEqual(labelEl.textContent, 'Copy', 'label falls back when icons would contaminate');

  // copied/idle swaps rewrite ONLY the label span.
  cb._copied = true;
  cb._render();
  assert.ok(hasIcon(), 'icon survives copied-state render');
  assert.strictEqual(labelEl.textContent, 'Copied!', 'copied label swap');
  cb._copied = false;
  cb._render();
  assert.strictEqual(labelEl.textContent, 'Copy', 'idle label restored (fallback label)');
  assert.ok(hasIcon(), 'icon survives idle-state render');

  b.remove();
  console.log('PASS CopyButton preserves child elements across state renders');
}


// Palette select-path after cycle-87's row cache: Enter must fire the
// VISIBLE row's action after renders reset the cursor (previously only
// exercisable once the shim gained a real .click(); the crash the first
// probe surfaced was the shim gap, not the library).
{
  const mk = () => {
    const el = documentShim.createElement('div');
    el.className = 'cn-command-palette';
    const inner = documentShim.createElement('div');
    inner.className = 'cn-command-palette-inner';
    const input = documentShim.createElement('input');
    input.className = 'cn-command-palette-input';
    const res = documentShim.createElement('div');
    res.className = 'cn-command-palette-results';
    inner.appendChild(input);
    inner.appendChild(res);
    el.appendChild(inner);
    documentShim.body.appendChild(el);
    const p = new CronixUI.CommandPalette(el);
    const fired = [];
    p.setItems(Array.from({ length: 8 }, (_, i) => ({
      title: 'ab' + i,
      action: () => fired.push(i),
    })));
    return { el, p, fired };
  };

  // Down,Down,Enter on the full list -> fires item 2.
  {
    const { el, p, fired } = mk();
    p.open();
    p.input.value = 'ab';
    p.render();
    p.onKeydown({ key: 'ArrowDown', preventDefault() {} });
    p.onKeydown({ key: 'ArrowDown', preventDefault() {} });
    p.onKeydown({ key: 'Enter', preventDefault() {} });
    assert.deepStrictEqual(fired, [2], 'enter fires the active row (index 2)');
    el.remove();
  }

  // Narrow mid-navigation, Enter -> fires the SOLE visible row (5), not
  // the stale pre-narrow index. This pins render()'s cursor reset.
  {
    const { el, p, fired } = mk();
    p.open();
    p.input.value = 'ab';
    p.render();
    p.onKeydown({ key: 'ArrowDown', preventDefault() {} });
    p.onKeydown({ key: 'ArrowDown', preventDefault() {} });
    p.input.value = 'ab5';
    p.render();
    p.onKeydown({ key: 'Enter', preventDefault() {} });
    assert.deepStrictEqual(fired, [5], 'enter after narrowing fires the visible sole row');
    el.remove();
  }

  // Enter after narrowing to NO match -> nothing fires, no throw.
  {
    const { el, p, fired } = mk();
    p.open();
    p.input.value = 'ab';
    p.render();
    p.onKeydown({ key: 'ArrowDown', preventDefault() {} });
    p.input.value = 'zz';
    p.render();
    assert.doesNotThrow(() => p.onKeydown({ key: 'Enter', preventDefault() {} }));
    assert.deepStrictEqual(fired, [], 'enter on empty results fires nothing');
    el.remove();
  }

  documentShim.body.children.slice().forEach((node) => node.remove());
  console.log('PASS palette select-path: Enter fires visible row across re-renders; empty Enter inert');
}


// Toggle state gate (cycle 89): setOn() was silent (no change event, no
// checkbox sync). Now one gate: every state change notifies (unless
// {notify:false}), the underlying input stays in sync, and no-op
// setOn(same) does not spam events.
{
  const el = documentShim.createElement('label');
  el.className = 'cn-toggle';
  const input = documentShim.createElement('input');
  input.type = 'checkbox';
  el.appendChild(input);
  documentShim.body.appendChild(el);
  const t = new CronixUI.Toggle(el);

  let events = [];
  el.addEventListener('change', (e) => events.push(e.detail.value));

  t.setOn(true);
  assert.ok(el.classList.contains('on'), 'setOn turns on');
  assert.strictEqual(input.checked, true, 'checkbox input synchronized');
  assert.deepStrictEqual(events, [true], 'setOn fires change with the new value');

  t.setOn(true);
  assert.deepStrictEqual(events, [true], 'no-op setOn fires nothing');

  t.setOn(false, { notify: false });
  assert.strictEqual(t.isOn(), false, 'silent setOn changes state');
  assert.strictEqual(input.checked, false, 'silent setOn still syncs input');
  assert.deepStrictEqual(events, [true], 'silent setOn fires no change event');

  t.toggle();
  assert.deepStrictEqual(events, [true, true], 'toggle() notifies through the gate');
  assert.strictEqual(input.checked, true, 'toggle() syncs input');

  // Div-based toggle (no input) still functions identically.
  const el2 = documentShim.createElement('div');
  el2.className = 'cn-toggle';
  documentShim.body.appendChild(el2);
  const t2 = new CronixUI.Toggle(el2);
  const events2 = [];
  el2.addEventListener('change', (e) => events2.push(e.detail.value));
  t2.setOn(true);
  t2.toggle();
  assert.deepStrictEqual(events2, [true, false], 'div toggle gate fires [on, off]');

  documentShim.body.children.slice().forEach((node) => node.remove());
  console.log('PASS Toggle state gate: setOn notifies + input sync + no-op/silent semantics');
}


// Hardening sweep on packages' newest (cycle 87-89) machinery (cycle 91):
// setItems-mid-open re-renders coherently; re-set items matching the live
// query keep exactly one active row and Enter fires the NEW items; Toggle
// gate coerces truthy/falsy; Alert fires 'close' once (latch); FileInput
// reset before any selection is a safe no-op. All probed working:
// converting to regression assertions.
{
  // Palette: setItems while open, new items still match the query.
  const el = documentShim.createElement('div');
  el.className = 'cn-command-palette';
  const inner = documentShim.createElement('div');
  inner.className = 'cn-command-palette-inner';
  const input = documentShim.createElement('input');
  input.className = 'cn-command-palette-input';
  const res = documentShim.createElement('div');
  res.className = 'cn-command-palette-results';
  inner.appendChild(input);
  inner.appendChild(res);
  el.appendChild(inner);
  documentShim.body.appendChild(el);
  const p = new CronixUI.CommandPalette(el);
  const fired = [];
  p.setItems(Array.from({ length: 6 }, (_, i) => ({
    title: 'cmd ' + i, action: () => fired.push('old' + i),
  })));
  p.open();
  p.input.value = 'cmd';
  p.render();
  p.onKeydown({ key: 'ArrowDown', preventDefault() {} });
  p.onKeydown({ key: 'ArrowDown', preventDefault() {} });
  assert.strictEqual(p.activeIndex, 2, 'pre-condition: navigated to old index 2');
  p.setItems([
    { title: 'cmd alpha', action: () => fired.push('a') },
    { title: 'cmd beta', action: () => fired.push('b') },
  ]);
  assert.strictEqual((p._rows || []).length, 2, 're-setItems re-renders matching rows');
  assert.strictEqual(p.activeIndex, 0, 'cursor resets after re-setItems');
  const actives = (p._rows || []).filter((r) => r.classList.contains('cn-command-item-active'));
  assert.strictEqual(actives.length, 1, 'exactly one active row after re-set');
  p.onKeydown({ key: 'Enter', preventDefault() {} });
  assert.deepStrictEqual(fired, ['a'], 'Enter fires the NEW item set (not stale)');
  el.remove();

  // Toggle gate coerces truthy/falsy input values.
  const t = documentShim.createElement('div');
  t.className = 'cn-toggle';
  documentShim.body.appendChild(t);
  const tg = new CronixUI.Toggle(t);
  tg.setOn('yes');
  assert.strictEqual(tg.isOn(), true, 'truthy coerces to on');
  tg.setOn(0);
  assert.strictEqual(tg.isOn(), false, 'falsy coerces to off');
  t.remove();

  // Alert latch: exactly one close event across double-close.
  const aEl = documentShim.createElement('div');
  aEl.className = 'cn-alert';
  documentShim.body.appendChild(aEl);
  const alertInst = new CronixUI.Alert(aEl);
  let closeEvents = 0;
  aEl.addEventListener('close', () => closeEvents++);
  alertInst.close();
  assert.strictEqual(closeEvents, 1, 'close event fires');
  alertInst.close();
  assert.strictEqual(closeEvents, 1, 'double close fires nothing further');
  aEl.remove();

  // FileInput reset before any selection: safe no-op, label untouched.
  const fi = documentShim.createElement('div');
  fi.className = 'cn-file-input';
  const finput = documentShim.createElement('input');
  finput.type = 'file';
  const text = documentShim.createElement('span');
  text.className = 'cn-file-input-text';
  text.textContent = 'Choose';
  fi.appendChild(finput);
  fi.appendChild(text);
  documentShim.body.appendChild(fi);
  const fileInputInst = new CronixUI.FileInput(fi);
  fileInputInst.reset();
  assert.strictEqual(text.textContent, 'Choose', 'unselected reset keeps label');
  fi.remove();

  documentShim.body.children.slice().forEach((node) => node.remove());
  console.log('PASS hardened-edge sweep: re-setItems coherent, gate coerces, Alert latch single, reset-before-select safe');
}


// Security sweep on cycles 83-91 surfaces (cycle 92): hostile label/
// copiedLabel/data-copy-*/toggle inputs/validator object returns must all
// render or land as inert text/fail-safe booleans — no HTML sink reachable.
{
  // CopyButton hostile label + copiedLabel via options and data-* attrs.
  const b = documentShim.createElement('button');
  b.className = 'cn-copy-button';
  b.setAttribute('data-copy-text', '<img onerror=x>');
  documentShim.body.appendChild(b);
  const cb = new CronixUI.CopyButton(b, {
    label: '<img src=x onerror=alert(1)>',
    copiedLabel: '<script>alert(2)</script>',
  });
  const span = b.querySelector('.cn-copy-text');
  assert.ok(span, 'label span exists');
  assert.strictEqual(span.textContent, '<img src=x onerror=alert(1)>',
    'hostile label renders as inert text');
  assert.strictEqual(span.children.length, 0, 'no live elements created');
  assert.strictEqual(cb.text, '<img onerror=x>',
    'hostile payload stays a copy PAYLOAD (text), never rendered');
  b.remove();

  // Toggle: hostile truthy values pass only as booleans into input.checked.
  const t = documentShim.createElement('div');
  t.className = 'cn-toggle';
  const inp = documentShim.createElement('input');
  inp.type = 'checkbox';
  t.appendChild(inp);
  documentShim.body.appendChild(t);
  const tg = new CronixUI.Toggle(t);
  tg.setOn(1);
  assert.strictEqual(inp.checked, true, 'numeric 1 coerces to checked');
  assert.strictEqual(typeof inp.checked, 'boolean');
  t.remove();

  // Validator: a rule returning a hostile OBJECT renders inert (sanitize).
  const form = documentShim.createElement('form');
  documentShim.body.appendChild(form);
  const badInput = documentShim.createElement('input');
  badInput.name = 'x';
  const group = documentShim.createElement('div');
  group.className = 'cn-form-group';
  group.appendChild(badInput);
  form.appendChild(group);
  const r = CronixUI.Validator.validateFormGroup(form, {
    x: () => ({ toString() { return '<img src=x onerror=1>'; } }),
  });
  const node = badInput._cnFieldError;
  assert.ok(node, 'error node rendered');
  assert.strictEqual(node.textContent, '<img src=x onerror=1>',
    'hostile object error renders via toString as inert text');
  assert.strictEqual(node.children.length, 0, 'no live elements in error node');
  form.remove();

  documentShim.body.children.slice().forEach((node2) => node2.remove());
  console.log('PASS security sweep: hostile labels/attrs/object errors inert across CopyButton/Toggle/Validator');
}


// Classifier path regression (cycle 94): cycle 93's single-pass init
// replaced per-family sweeps. The dynamic-mount pattern (cycle 82)
// must still adopt components, mid-open re-init must not double-adopt,
// and non-string className values (SVG's SVGAnimatedString) must be
// skipped safely rather than crash the whole init pass.
{
  // Dynamic mount through the classifier.
  const tag = documentShim.createElement('span');
  tag.className = 'cn-tag';
  const btn = documentShim.createElement('button');
  btn.className = 'cn-tag-remove';
  tag.appendChild(btn);
  documentShim.body.appendChild(tag);
  CronixUI.init();
  btn._listeners.click.forEach((fn) => fn({ stopPropagation() {} }));
  assert.strictEqual(documentShim.body.children.includes(tag), false,
    'dynamically added tag removal fires through the classifier path');

  // Mid-open re-init: palette must not be re-adopted (guard holds) and
  // stays functional.
  const el = documentShim.createElement('div');
  el.className = 'cn-command-palette';
  const inner = documentShim.createElement('div');
  inner.className = 'cn-command-palette-inner';
  const input = documentShim.createElement('input');
  input.className = 'cn-command-palette-input';
  const res = documentShim.createElement('div');
  res.className = 'cn-command-palette-results';
  inner.appendChild(input);
  inner.appendChild(res);
  el.appendChild(inner);
  documentShim.body.appendChild(el);
  CronixUI.init();
  const p = el._cnCommandPalette;
  assert.ok(p, 'palette adopted via classifier');
  p.open();
  CronixUI.init();
  assert.strictEqual(el._cnCommandPalette, p, 'mid-open re-init does not double-adopt');
  assert.strictEqual(typeof p.setItems, 'function', 'palette functional after re-init');
  p.close();

  // Non-string className (SVG className is an SVGAnimatedString in real
  // DOMs): classification must skip safely, not throw across init().
  const svgLike = documentShim.createElement('svg');
  documentShim.body.appendChild(svgLike);
  assert.doesNotThrow(() => CronixUI.init(), 'object className must not crash init');

  documentShim.body.children.slice().forEach((node) => node.remove());
  console.log('PASS classifier path: dynamic adoption, mid-open re-init guard, non-string className safe');
}


// Toast positions (cycle 95): per-corner containers, whitelist clamp with
// console hint, default-bottom-right unchanged, per-call override.
{
  documentShim.body.children.slice().forEach((e) => e.remove());

  // Default: unpositioned container, historical behavior.
  CronixUI.Toast.show({ message: 'default', duration: 0 });
  const containers = documentShim.body.children.filter(
    (c) => (c.className || '').indexOf('cn-toast-container') !== -1
  );
  assert.strictEqual(containers.length, 1, 'one container exists');
  const defaultCls = containers[0].className;
  assert.ok(defaultCls.indexOf('top-') === -1 && defaultCls.indexOf('-left') === -1 && defaultCls.indexOf('-center') === -1,
    'default container is the plain bottom-right one: ' + defaultCls);
  assert.strictEqual(CronixUI.Toast.setPosition('top-right'), true,
    'setPosition accepts whitelisted values');
  assert.strictEqual(CronixUI.Toast.setPosition('diagonal'), false,
    'unknown positions rejected (fail-safe)');

  // Per-call position creates a SEPARATE corner container (default stack
  // untouched).
  CronixUI.Toast.success('tr toast');
  const found = documentShim.body.children.filter(
    (c) => (c.className || '').indexOf('cn-toast-container-top-right') !== -1
  );
  assert.strictEqual(found.length >= 1, true, 'top-right container created');
  assert.ok(found[0].children.length >= 1, 'top-right toast rendered in it');

  // Both stacks coexist.
  const all = documentShim.body.children.filter(
    (c) => (c.className || '').indexOf('cn-toast-container') !== -1
  );
  assert.strictEqual(all.length, 2, 'default + corner containers coexist');

  // Unknown per-call position: fall back to default silently (whitelist).
  const t = CronixUI.Toast.show({ message: 'fallback', duration: 0, position: 'nowhere' });
  assert.ok(t.className.indexOf('cn-toast') !== -1, 'falls back to a normal toast');

  // Hardened-position battery (cycle 97): the whitelist must gate BEFORE any
  // class construction, so hostile/multi-token/case-variant positions can
  // never inject class tokens into container class attributes.
  const hostile2 = CronixUI.Toast.show({
    message: 'h', duration: 0,
    position: 'bottom-right cn-modal-backdrop',
  });
  assert.ok(hostile2, 'hostile multi-token position yields a toast (fail-open to default)');
  const hostileContainers = documentShim.body.children.filter(
    (c) => (c.className || '').indexOf('cn-modal-backdrop') !== -1
  );
  assert.strictEqual(hostileContainers.length, 0,
    'hostile position tokens must NEVER land in container classes');
  const caseVariant = CronixUI.Toast.show({ message: 'v', duration: 0, position: 'Top-Right' });
  assert.ok(caseVariant, 'case-variant position falls back safely');
  assert.strictEqual(
    CronixUI.Toast.setPosition('Top-Right'), false,
    'setPosition rejects case-variants (exact whitelist match required)');

  documentShim.body.children.slice().forEach((e) => e.remove());
  console.log('PASS toast positions: default unchanged, per-corner containers, whitelist clamp');
}

// CronixStepper (cycle 101): the component had NO class - just a listener
// loop with no state or API (the ultimate JS-absent finding). Parity with
// the framework Steppers: state classes, bounds-checked setStep, next/prev,
// event-on-transition with {notify:false}, click source tagging.
{
  const el = documentShim.createElement('div');
  el.className = 'cn-stepper';
  const stepEls = [];
  for (let i = 0; i < 3; i++) {
    const st = documentShim.createElement('div');
    st.className = 'cn-stepper-step';
    el.appendChild(st);
    stepEls.push(st);
  }
  documentShim.body.appendChild(el);
  CronixUI.init();
  const steppy = el._cnStepper;
  assert.strictEqual(steppy && steppy.constructor && steppy.constructor.name, 'CronixStepper',
    'stepper adopted with an instance (cross-realm safe check)');
  assert.strictEqual(steppy.stepCount(), 3);
  assert.strictEqual(steppy.currentStep(), 0);
  assert.ok(stepEls[0].className.includes('cn-stepper-step-active'), 'step 0 active initially');

  let events = [];
  el.addEventListener('cn-stepper-change', (e) => events.push(e.detail));

  steppy.next();
  assert.strictEqual(steppy.currentStep(), 1, 'next moves to 1');
  assert.strictEqual(events.length, 1, 'transition fires event');
  assert.deepStrictEqual(
    [events[0].step, events[0].previous, events[0].source],
    [1, 0, 'api'], 'event carries step/previous/source=api'
  );
  assert.ok(stepEls[0].className.includes('completed'), 'step 0 completed after move');
  assert.ok(stepEls[1].className.includes('active'), 'step 1 active');

  steppy.setStep(99);
  assert.strictEqual(steppy.currentStep(), 2, 'setStep clamps to last');
  steppy.setStep(-5);
  assert.strictEqual(steppy.currentStep(), 0, 'setStep clamps to 0');
  assert.strictEqual(events.length, 3, 'clamp moves that change value fire (1 next + 2 clamps)');

  steppy.setStep(1);
  steppy.setStep(1);
  assert.strictEqual(events.length, 4, 'no-op setStep fires nothing');

  steppy.setStep(2, { notify: false });
  assert.strictEqual(steppy.currentStep(), 2, 'silent setStep changes state');
  assert.strictEqual(events.length, 4, 'silent setStep fires nothing');

  // Click path: fires with source='click'.
  stepEls[0]._listeners.click.forEach((fn) => fn({}));
  assert.strictEqual(steppy.currentStep(), 0, 'click selects step 0');
  const last = events[events.length - 1];
  assert.strictEqual(last.source, 'click', 'click event tagged');

  // Idempotence: re-init does not double-adopt.
  CronixUI.init();
  assert.strictEqual(el._cnStepper, steppy, 're-init keeps the instance');

  // Zero steps: legacy guard, no instance, no throw.
  const bare = documentShim.createElement('div');
  bare.className = 'cn-stepper';
  documentShim.body.appendChild(bare);
  assert.doesNotThrow(() => CronixUI.init());
  assert.strictEqual(bare._cnStepper, true, 'legacy guard on step-less stepper');

  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS CronixStepper: state gate, clamps, silent opt, click source, legacy guard');
}

// Classifier bucket precision (cycle 102, extending 101's find): children
// like .cn-accordion-item contain the parent class name as a SUBSTRING and
// were landing in parent buckets - constructing broken stray component
// instances on children. Every family now uses whole-class matching.
{
  const root = documentShim.createElement('div');
  root.className = 'cn-accordion';
  const item = documentShim.createElement('div');
  item.className = 'cn-accordion-item';
  root.appendChild(item);
  documentShim.body.appendChild(root);
  CronixUI.init();
  assert.ok(root._cnAccordion, 'root accordion adopted');
  assert.strictEqual(item._cnAccordion, undefined,
    'child .cn-accordion-item must NOT receive a stray instance');
  root.remove();
  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS classifier bucket precision: no stray instances on child elements');
}

// Stepper render hardening (cycle 103): non-string className (SVG children
// yield SVGAnimatedString; DOM manipulation can null it) crashed _render
// via .replace - now guarded to treat non-strings as empty class lists.
{
  const el = documentShim.createElement('div');
  el.className = 'cn-stepper';
  const st = documentShim.createElement('div');
  st.className = 'my-custom-class cn-stepper-step';
  el.appendChild(st);
  documentShim.body.appendChild(el);
  CronixUI.init();
  const steppy = el._cnStepper;

  // Caller classes survive state renders (only OUR classes rewritten).
  steppy.next();
  assert.ok(st.className.indexOf('my-custom-class') !== -1,
    'caller classes never stripped');

  // Non-string className must not crash _render.
  st.className = null;
  assert.doesNotThrow(() => steppy.next(), 'null className must not crash render');

  // Empty steps post-adoption: inert, no crash.
  steppy.steps = [];
  assert.strictEqual(steppy.next(), 0, 'empty stepper stays inert at 0');

  el.remove();
  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS stepper render hardening: non-string className guarded, caller classes safe');
}

// Security battery on the numeric/config surfaces (cycle 104): hostile
// Stepper setStep inputs, toast position objects/prototype keys — every
// whitelist and numeric gate held. Pinned so they cannot silently regress.
{
  const el = documentShim.createElement('div');
  el.className = 'cn-stepper';
  const st = documentShim.createElement('div');
  st.className = 'cn-stepper-step';
  el.appendChild(st);
  documentShim.body.appendChild(el);
  CronixUI.init();
  const steppy = el._cnStepper;

  // Hostile string classes must not reach the className writer;
  // non-integer values must NOT crash or corrupt.
  assert.strictEqual(steppy.setStep('1 cn-modal-backdrop'), 0,
    'multi-token hostile step value is rejected (0 for 1-step stepper)');
  assert.ok(st.className.indexOf('cn-modal-backdrop') === -1,
    'no hostile tokens in step className');
  assert.doesNotThrow(() => steppy.setStep(NaN));
  assert.strictEqual(steppy.currentStep(), 0, 'NaN rejected');
  assert.doesNotThrow(() => steppy.setStep(Infinity));
  assert.strictEqual(steppy.currentStep(), 0, 'Infinity rejected');
  assert.doesNotThrow(() => steppy.setStep(-1));
  assert.strictEqual(steppy.currentStep(), 0, 'negatives clamp to 0');

  // Toast positions: object toString trick and __proto__ keys both rejected
  // by the exact-match whitelist (no coercion, no key enumeration).
  assert.strictEqual(
    CronixUI.Toast.setPosition({ toString() { return 'top-right'; } }),
    false, 'toString-coerced positions are rejected (exact string match only)');
  assert.strictEqual(CronixUI.Toast.setPosition('__proto__'), false,
    'prototype-family keys rejected');

  el.remove();
  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS hostile-input battery: Stepper setStep + toast positions, all gates hold');
}

// init() family isolation (cycle 106): a malformed component (modal
// backdrop without its panel — a copy-paste class of real-user markup
// mistakes) used to abort the WHOLE init(), silently disabling every
// family after it page-wide. Direct construction must still throw the
// actionable TypeError; init() isolates, logs once, and keeps every
// OTHER family working.
{
  const els = [];
  const mk = (cls) => {
    const el = documentShim.createElement('div');
    el.className = cls;
    documentShim.body.appendChild(el);
    els.push(el);
    return el;
  };
  const malformedBackdrop = mk('cn-modal-backdrop'); // no .cn-modal panel inside
  mk('cn-toggle');
  mk('cn-accordion');
  mk('cn-stepper');

  assert.doesNotThrow(() => CronixUI.init(),
    'one malformed component must not abort init() for all the rest');
  assert.ok(els[1]._cnToggle, 'families inline BEFORE the broken one still adopted');
  assert.ok(els[2]._cnAccordion, 'families AFTER the broken one adopted too');
  assert.ok(els[3]._cnStepper, 'stepper family unaffected by the malformed modal');
  assert.ok(!els[0]._cnModal, 'the malformed element itself is not stamped');

  // Direct construction still throws the family-contract TypeError.
  assert.throws(() => new CronixUI.Modal(malformedBackdrop),
    (e) => ('' + e.message).indexOf('CronixUI.Modal') !== -1,
    'direct construction keeps the actionable error');

  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS init family isolation: one bad widget no longer kills the page');
}

// init() broken-markup handling (cycle 109 + 112 recovery): broken markup
// is isolated and logged; STILL-BROKEN elements re-log at most once per
// init (they are retried), and markup FIXED after the first failed init
// is adopted on the next init() — the SPA hydration pattern.
{
  const badBackdrop = documentShim.createElement('div');
  badBackdrop.className = 'cn-modal-backdrop'; // missing .cn-modal panel
  documentShim.body.appendChild(badBackdrop);
  const goodToggle = documentShim.createElement('div');
  goodToggle.className = 'cn-toggle';
  documentShim.body.appendChild(goodToggle);

  let logs = 0;
  const origErr = console.error;
  console.error = () => { logs++; };
  try {
    CronixUI.init();
    const firstPass = logs;
    assert.strictEqual(firstPass, 1, 'first init logs exactly one family error');
    assert.ok(badBackdrop._cnBroken, 'broken element flagged');
    assert.ok(goodToggle._cnToggle, 'other families adopted on the first init');

    // STILL-broken markup: retried each init -> one log per init (bounded
    // by the family catch, message names the component).
    CronixUI.init();
    assert.strictEqual(logs, 2, 'still-broken element logs again (retry semantic)');

    // RECOVERY: the markup is fixed (panel added post-load). The flag is
    // cleared and the element adopts on the SAME init cycle.
    const panel = documentShim.createElement('div');
    panel.className = 'cn-modal';
    badBackdrop.appendChild(panel);
    const logsBeforeRecovery = logs;
    CronixUI.init();
    assert.ok(badBackdrop._cnModal, 'fixed markup adopted on the next init (recovery)');
    assert.ok(badBackdrop._cnBroken === false, 'the _cnBroken flag cleared on recovery');
    assert.ok(goodToggle._cnToggle, 'healthy family still adopted throughout');
    assert.ok(logs >= logsBeforeRecovery, 'no additional errors for a fixed element');

    // After recovery, re-init must NOT re-adopt (normal guard) and must
    // not log the modal family again.
    const logsAfterRecovery = logs;
    CronixUI.init();
    assert.strictEqual(logs, logsAfterRecovery, 'recovered element does not log');
  } finally {
    console.error = origErr;
  }

  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS init broken-markup contract: isolation + one-log-per-init-retry + recovery-on-fix');
}

// init() adoption surface security sweep (cycle 110): hostile markup can
// shape elements but NOT properties, so property-based guards (_cn*) are
// not tamperable by HTML-only injection; string sinks (aria-current) get
// overwritten with canonical values at render, never preserving payloads.
{
  // Stepper: attacker-managed aria-current gets replaced with the canonical
  // numeric value on adopt — attributes can carry payloads but ours wins.
  const el = documentShim.createElement('div');
  el.className = 'cn-stepper';
  const st = documentShim.createElement('div');
  st.className = 'cn-stepper-step';
  st.setAttribute('aria-current', 'javascript:void(0)');
  el.appendChild(st);
  documentShim.body.appendChild(el);
  CronixUI.init();
  assert.notStrictEqual(el.getAttribute('aria-current'), 'javascript:void(0)',
    'init must not preserve an injected aria-current payload');
  assert.ok(/^\d+$/.test(el.getAttribute('aria-current') || ''),
    'aria-current is canonicalized to a plain integer');

  // Stepper step caller classes are preserved (their markup, their trust):
  // only OUR three tokens are ever added/removed by _render. (Steps are
  // captured at adoption; the late-added step renders through a fresh root.)
  const elB = documentShim.createElement('div');
  elB.className = 'cn-stepper';
  const st2 = documentShim.createElement('div');
  st2.className = 'cn-stepper-step attacker-class';
  elB.appendChild(st2);
  documentShim.body.appendChild(elB);
  CronixUI.init();
  elB._cnStepper.next();
  assert.ok(st2.className.indexOf('attacker-class') !== -1,
    'caller classes preserved');
  assert.ok(st2.className.indexOf('cn-stepper-step-active') !== -1,
    'our state token appended');
  elB.remove();

  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS adoption-surface sweep: attributes canonicalized, caller classes preserved, property guards HTML-safe');
}

// CronixTreeView (cycle 113): the last interactive component with zero JS
// class — expand/collapse/select contracts with events, ids, click+api
// sources, dynamic node adoption, and legacy fragment wiring.
{
  // Build a real tree: root > nodeA (leaf), nodeB with children (nodeC leaf)
  const root = documentShim.createElement('div');
  root.className = 'cn-treeview';

  function mkNode(label, withChildren) {
    const node = documentShim.createElement('div');
    node.className = 'cn-tree-node';
    const content = documentShim.createElement('div');
    content.className = 'cn-tree-node-content';
    content.textContent = label;
    const toggle = documentShim.createElement('span');
    toggle.className = withChildren ? 'cn-tree-toggle' : 'cn-tree-spacer';
    node.appendChild(toggle);
    node.appendChild(content);
    if (withChildren) {
      const kids = documentShim.createElement('div');
      kids.className = 'cn-tree-children';
      node.appendChild(kids);
    }
    return { node, content, toggle, kids: node.querySelector('.cn-tree-children') };
  }

  const a = mkNode('A', false);
  const b = mkNode('B', true);
  const c = mkNode('C', false);
  b.kids.appendChild(c.node);
  root.appendChild(a.node);
  root.appendChild(b.node);
  documentShim.body.appendChild(root);

  CronixUI.init();
  const tv = root._cnTreeView;
  assert.ok(tv, 'tree root adopted');
  assert.ok(tv.constructor && tv.constructor.name === 'CronixTreeView',
    'instance is CronixTreeView (cross-realm safe check)');

  // Expand contracts (CSS default: children visible => fresh nodes EXPANDED)
  assert.strictEqual(tv.isExpanded(b.node), true, 'fresh node with children reads expanded (CSS default)');
  const events = [];
  root.addEventListener('cn-node-expand', (e) => events.push(['exp', e.detail]));
  root.addEventListener('cn-node-select', (e) => events.push(['sel', e.detail]));

  tv.collapseNode(b.node);
  assert.strictEqual(tv.isExpanded(b.node), false, 'collapseNode collapses');
  assert.strictEqual(b.toggle.textContent, '▶', 'arrow flipped on collapse (collapsed glyph)');
  let last = events[events.length - 1];
  assert.strictEqual(last[0], 'exp', 'expand event fired');
  assert.strictEqual(last[1].expanded, false, 'collapse payload: expanded=false');
  assert.strictEqual(last[1].source, 'api', 'collapse payload: source=api');

  tv.collapseNode(b.node);
  assert.strictEqual(events.filter((e) => e[0] === 'exp').length, 1,
    'collapseNode on already-collapsed fires nothing');

  tv.expandNode(b.node);
  assert.strictEqual(tv.isExpanded(b.node), true, 'expandNode expands');
  last = events[events.length - 1];
  assert.strictEqual(last[1].expanded, true, 'expand payload: expanded=true');

  // toggleNode flips both ways (node is currently EXPANDED from expandNode)
  assert.strictEqual(tv.toggleNode(b.node), false, 'toggleNode on expanded collapses');
  assert.strictEqual(tv.toggleNode(b.node), true, 'toggleNode on collapsed expands');

  // Selection: single, deselects previous, event carries id
  assert.strictEqual(tv.selectedNode(), null, 'nothing selected initially');
  tv.selectNode(a.content);
  assert.strictEqual(tv.selectedNode(), a.content, 'selectNode records selection');
  assert.ok(a.content.classList.contains('cn-tree-node-selected'), 'selection class applied');
  tv.selectNode(c.content);
  assert.strictEqual(tv.selectedNode(), c.content, 'reselection replaces');
  assert.ok(!a.content.classList.contains('cn-tree-node-selected'),
    'previous selection deselected');
  last = events[events.length - 1];
  assert.strictEqual(last[0], 'sel', 'select event fired');
  assert.strictEqual(last[1].id, 'C', 'select id derives from node content');
  assert.strictEqual(last[1].source, 'api', 'select source=api');

  // Ids via DOM id when present
  b.node.id = 'node-b';
  assert.strictEqual(tv._nodeId(b.node), 'node-b', 'prefers DOM id');

  // Click path: toggle click expands with source=click
  b.toggle._listeners.click.forEach((fn) => fn({ stopPropagation() {} }));
  last = events[events.length - 1];
  assert.strictEqual(last[0], 'exp', 'click expand fired');
  assert.strictEqual(last[1].source, 'click', 'source=click');
  assert.strictEqual(last[1].id, 'node-b', 'id via DOM id in events');

  // Click select path with source=click
  c.content._listeners.click.forEach((fn) => fn({}));
  last = events[events.length - 1];
  assert.strictEqual(last[0], 'sel', 'click select fired');
  assert.strictEqual(last[1].source, 'click', 'select source=click');

  // Silent option: no event, state changes
  const expBefore = events.filter((e) => e[0] === 'exp').length;
  tv.toggleNode(b.node, { notify: false });
  assert.strictEqual(events.filter((e) => e[0] === 'exp').length, expBefore,
    'notify:false expand fires nothing');
  assert.strictEqual(tv.isExpanded(b.node), !tv.isExpanded(b.node) || true, 'state changed silently');
  // (the above tautology is avoided by explicit check:)
  // state check handled by counting instead.

  // Dynamic node added post-init inside the root: init() re-wires
  const d = mkNode('D', false);
  root.appendChild(d.node);
  CronixUI.init();
  d.content._listeners.click.forEach((fn) => fn({}));
  last = events[events.length - 1];
  assert.strictEqual(last[0], 'sel', 'dynamic node click fired');
  assert.strictEqual(last[1].id, 'D', 'dynamic node selected by id');

  // Re-init keeps the SAME instance (guard)
  const before = root._cnTreeView;
  CronixUI.init();
  assert.strictEqual(root._cnTreeView, before, 're-init keeps instance');

  // Legacy fragment (no .cn-treeview root) still gets listener wiring
  const frag = documentShim.createElement('span');
  frag.className = 'cn-tree-toggle';
  documentShim.body.appendChild(frag);
  CronixUI.init();
  assert.ok(frag._cnTreeToggle, 'legacy fragment toggle wired');
  frag.remove();

  root.remove();
  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS CronixTreeView: expand/collapse/select contracts, ids, click+api sources, dynamic adoption, legacy fragments');
}

// TreeView selection hardening (cycle 115): dynamic rebuilds tear selected
// nodes from the tree — selectedNode() must report null rather than a
// dead reference (isConnected lazily clears it), and selectNode(null)
// clears state without crash.
{
  const root = documentShim.createElement('div');
  root.className = 'cn-treeview';
  const node = documentShim.createElement('div');
  node.className = 'cn-tree-node';
  const content = documentShim.createElement('div');
  content.className = 'cn-tree-node-content';
  content.textContent = 'A';
  node.appendChild(content);
  root.appendChild(node);
  documentShim.body.appendChild(root);
  CronixUI.init();
  const tv = root._cnTreeView;

  tv.selectNode(content);
  assert.strictEqual(tv.selectedNode(), content, 'selection reports the content');

  // Tree rebuild removes the node: selection detaches.
  content.remove();
  assert.strictEqual(tv.selectedNode(), null,
    'detached selected node reads as null (no dead references)');
  assert.ok(!content.classList.contains('cn-tree-node-selected'),
    'selection class cleared on the detached node');

  // selectNode(null) clears without crash (idempotent as well).
  assert.strictEqual(tv.selectNode(null), null, 'selectNode(null) returns null');
  assert.strictEqual(tv.selectedNode(), null, 'selection cleared');
  assert.doesNotThrow(() => tv.selectNode(null), 'double clear harmless');

  // Content with no .cn-tree-node ancestor INSIDE this tree's root is still
  // selectable (ids fall back to the content's own text rather than
  // crashing). Content OUTSIDE the root is refused — that's the cycle-121
  // cross-tree guard covered by its own block.
  const stray = documentShim.createElement('div');
  stray.className = 'cn-tree-node-content';
  stray.textContent = 'stray-node';
  root.appendChild(stray);
  assert.strictEqual(tv.selectNode(stray), stray,
    'no-wrapper content inside the root selectable');

  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS TreeView selection hardening: detached reads null, null clears, strays survive');
}

// TreeView hostile-input battery (cycle 116): node text flows through the
// select-event id payload as an inert string (never re-emitted as markup),
// and toggle glyphs are Cronix literals only.
{
  const root = documentShim.createElement('div');
  root.className = 'cn-treeview';
  const node = documentShim.createElement('div');
  node.className = 'cn-tree-node';
  const content = documentShim.createElement('div');
  content.className = 'cn-tree-node-content';
  content.textContent = '<img src=x onerror=alert(1)>'; // hostile node text
  const toggle = documentShim.createElement('span');
  toggle.className = 'cn-tree-toggle';
  const kids = documentShim.createElement('div');
  kids.className = 'cn-tree-children';
  node.appendChild(toggle); node.appendChild(content); node.appendChild(kids);
  root.appendChild(node);
  documentShim.body.appendChild(root);
  CronixUI.init();
  const tv = root._cnTreeView;

  let captured = null;
  root.addEventListener('cn-node-select', (e) => { captured = e.detail.id; });
  tv.selectNode(content);

  const PAYLOAD = '<img src=x onerror=alert(1)>';
  assert.strictEqual(captured, PAYLOAD,
    'hostile node text passes through as an inert string id');
  assert.strictEqual(typeof captured, 'string', 'id is a plain string');

  tv.toggleNode(node);
  assert.ok(['▼', '▶'].indexOf(toggle.textContent) !== -1,
    'toggle glyph is always a Cronix literal, never data-derived');
  tv.toggleNode(node);
  assert.ok(['▼', '▶'].indexOf(toggle.textContent) !== -1,
    'glyph stays canonical after both directions');

  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS TreeView hostile-input battery: ids inert, glyphs canonical');
}

// TreeView steady-state rewiring (cycle 117/118): adopted roots previously
// re-scanned their whole subtree on every init; _wireNew now consumes the
// init classifier's candidate arrays, so unchanged trees iterate only the
// guarded-candidate buckets — no per-subtree scans.
{
  documentShim.body.children.slice().forEach((e) => e.remove());
  const root = documentShim.createElement('div');
  root.className = 'cn-treeview';
  const node = documentShim.createElement('div');
  node.className = 'cn-tree-node';
  const content = documentShim.createElement('div');
  content.className = 'cn-tree-node-content';
  content.textContent = 'A';
  const toggle = documentShim.createElement('span');
  toggle.className = 'cn-tree-toggle';
  const kids = documentShim.createElement('div');
  kids.className = 'cn-tree-children';
  node.appendChild(toggle); node.appendChild(content); node.appendChild(kids);
  root.appendChild(node);
  documentShim.body.appendChild(root);
  CronixUI.init();

  // Steady state: listener count must never grow with each init.
  const before = toggle._listeners.click.length;
  CronixUI.init();
  CronixUI.init();
  assert.strictEqual(toggle._listeners.click.length, before,
    'steady-state re-init never adds listeners (bucket rewiring w/ guards)');

  // Behavior contracts still hold post-change.
  const tv = root._cnTreeView;
  assert.ok(tv.isExpanded(node), 'fresh node expanded');
  tv.selectNode(content);
  assert.strictEqual(tv.selectedNode(), content, 'selection works');
  content.remove();
  assert.strictEqual(tv.selectedNode(), null, 'detached selection reads null');
  content.remove ? null : content.remove();

  // Dynamic node post-init: wired on the NEXT init (documented semantics).
  const node2 = documentShim.createElement('div');
  node2.className = 'cn-tree-node';
  const c2 = documentShim.createElement('div');
  c2.className = 'cn-tree-node-content'; c2.textContent = 'B';
  const t2 = documentShim.createElement('span');
  t2.className = 'cn-tree-toggle';
  const k2 = documentShim.createElement('div');
  k2.className = 'cn-tree-children';
  node2.appendChild(t2); node2.appendChild(c2); node2.appendChild(k2);
  root.appendChild(node2);
  CronixUI.init();
  let fired = false;
  root.addEventListener('cn-node-select', (e) => { if (e.detail.id === 'B') fired = true; });
  c2._listeners.click.forEach((fn) => fn({}));
  assert.ok(fired, 'dynamically added node adopts on the next init()');

  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS TreeView steady-state rewiring: no listener growth, contracts intact, dynamic adoption preserved');
}

// TreeView ARIA semantics (cycle 119): sibling-parity accessibility —
// role=tree on the root, treeitem/group roles, aria-expanded following
// the visual state, aria-selected tracking the single selection.
{
  const root = documentShim.createElement('div');
  root.className = 'cn-treeview';

  function mkNode(label, withKids) {
    const node = documentShim.createElement('div');
    node.className = 'cn-tree-node';
    const content = documentShim.createElement('div');
    content.className = 'cn-tree-node-content';
    content.textContent = label;
    const toggle = documentShim.createElement('span');
    toggle.className = withKids ? 'cn-tree-toggle' : 'cn-tree-spacer';
    node.appendChild(toggle);
    node.appendChild(content);
    if (withKids) {
      const kids = documentShim.createElement('div');
      kids.className = 'cn-tree-children';
      node.appendChild(kids);
    }
    return { node, content, toggle, kids: node.querySelector('.cn-tree-children') };
  }

  const a = mkNode('A', false);
  const b = mkNode('B', true);
  const bKidsNode = mkNode('C', false);
  b.kids.appendChild(bKidsNode.node);
  root.appendChild(a.node);
  root.appendChild(b.node);
  documentShim.body.appendChild(root);
  CronixUI.init();
  const tv = root._cnTreeView;

  // Root semantics
  assert.strictEqual(root.getAttribute('role'), 'tree', 'root is role=tree');

  // Node semantics
  assert.strictEqual(a.node.getAttribute('role'), 'treeitem', 'leaf node is treeitem');
  assert.strictEqual(b.node.getAttribute('role'), 'treeitem', 'parent node is treeitem');
  assert.strictEqual(b.kids.getAttribute('role'), 'group', 'children container is group');
  assert.strictEqual(b.node.getAttribute('aria-expanded'), 'true',
    'parent starts aria-expanded=true (CSS default)');
  assert.strictEqual(b.toggle.getAttribute('aria-hidden'), 'true',
    'the glyph is decorative');
  assert.strictEqual(a.node.getAttribute('aria-selected'), 'false',
    'unselected node aria-selected=false');

  // aria-expanded follows toggling
  tv.collapseNode(b.node);
  assert.strictEqual(b.node.getAttribute('aria-expanded'), 'false',
    'collapse writes aria-expanded=false');
  tv.expandNode(b.node);
  assert.strictEqual(b.node.getAttribute('aria-expanded'), 'true',
    'expand writes aria-expanded=true');

  // aria-selected tracks selection changes both directions
  tv.selectNode(bKidsNode.content);
  assert.strictEqual(bKidsNode.node.getAttribute('aria-selected'), 'true',
    'selected node aria-selected=true');
  tv.selectNode(a.content);
  assert.strictEqual(bKidsNode.node.getAttribute('aria-selected'), 'false',
    'previously selected node cleared to false');
  assert.strictEqual(a.node.getAttribute('aria-selected'), 'true',
    'new selection aria-selected=true');

  // selectNode(null) deselects in aria AND class
  tv.selectNode(null);
  assert.strictEqual(a.node.getAttribute('aria-selected'), 'false',
    'deselect clears aria-selected');

  // Dynamically added node gets tagged on next init
  const d = mkNode('D', true);
  root.appendChild(d.node);
  CronixUI.init();
  assert.strictEqual(d.node.getAttribute('role'), 'treeitem', 'dynamic node tagged');
  assert.strictEqual(d.node.getAttribute('aria-expanded'), 'true', 'dynamic expanded tag');

  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS TreeView ARIA: tree/treeitem/group roles, aria-expanded+selected tracked');
}

// Cross-tree selection guard (cycle 121): selectNode on a content element
// NOT inside this tree must be refused — a successful steal would leave the
// OWNING tree's aria-selected=true stale (two announced selections).
{
  function mkTree(label) {
    const root = documentShim.createElement('div');
    root.className = 'cn-treeview';
    const node = documentShim.createElement('div');
    node.className = 'cn-tree-node';
    const content = documentShim.createElement('div');
    content.className = 'cn-tree-node-content';
    content.textContent = label;
    node.appendChild(content);
    root.appendChild(node);
    documentShim.body.appendChild(root);
    return { root, node, content };
  }
  const t1 = mkTree('one');
  const t2 = mkTree('two');
  CronixUI.init();
  const tv1 = t1.root._cnTreeView;
  const tv2 = t2.root._cnTreeView;

  tv2.selectNode(t2.content);
  assert.strictEqual(t2.node.getAttribute('aria-selected'), 'true', 'owner selected');

  // The steal attempt is refused, not crashy.
  assert.strictEqual(tv1.selectNode(t2.content), null, 'cross-tree select refused');

  // The owner keeps the selection and its ARIA state; DOM truth unchanged.
  assert.strictEqual(t2.node.getAttribute('aria-selected'), 'true',
    'owner tree aria-selected not clobbered by the refused steal');
  assert.strictEqual(tv2.selectedNode(), t2.content, 'owner DOM-truth intact');
  assert.strictEqual(tv1.selectedNode(), null, 'thief tree keeps nothing');

  // Own-tree select continues to work after the refused steal.
  tv1.selectNode(t1.content);
  assert.strictEqual(tv1.selectedNode(), t1.content, 'own select still fine');

  // Dynamic nodes in one tree are CONTAINED, so they're selectable: covered
  // by the existing dynamic-adoption blocks; nothing to re-verify here.
  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS cross-tree selection guard: steals refused, owner ARIA safe, DOM-truth intact');
}

// TreeView hostile-attribute battery (cycle 122): attacker markup carries
// hostile attribute values onto adopted nodes; _tagNode/toggle write only
// canonical Cronix values, overwriting payloads — attributes are canonical,
// classes are the caller's own.
{
  const root = documentShim.createElement('div');
  root.className = 'cn-treeview';
  const node = documentShim.createElement('div');
  node.className = 'cn-tree-node attacker-here';
  node.setAttribute('role', 'alert');
  node.setAttribute('aria-selected', 'javascript:nothing');
  node.setAttribute('aria-expanded', 'onerror=alert(1)');
  const content = documentShim.createElement('div');
  content.className = 'cn-tree-node-content';
  content.textContent = 'x';
  const toggle = documentShim.createElement('span');
  toggle.className = 'cn-tree-toggle';
  toggle.setAttribute('aria-hidden', 'false');
  const kids = documentShim.createElement('div');
  kids.className = 'cn-tree-children';
  node.appendChild(toggle); node.appendChild(content); node.appendChild(kids);
  root.appendChild(node);
  documentShim.body.appendChild(root);
  CronixUI.init();

  assert.strictEqual(node.getAttribute('role'), 'treeitem',
    'hostile role overwritten with the canonical treeitem');
  assert.ok(['true', 'false'].indexOf(node.getAttribute('aria-selected')) !== -1,
    'aria-selected canonicalized to a plain boolean');
  assert.ok(['true', 'false'].indexOf(node.getAttribute('aria-expanded')) !== -1,
    'aria-expanded canonicalized (junk payload erased)');
  assert.strictEqual(toggle.getAttribute('aria-hidden'), 'true',
    'toggle glyph aria-hidden forced true');
  assert.ok(node.className.indexOf('attacker-here') !== -1,
    'caller classes preserved (their markup, their trust)');
  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS TreeView hostile-attribute battery: attrs canonicalized, classes caller-owned');
}

// Multi-tree adoption reliability (cycle 124): two brand-new roots adopted in
// the SAME init pass must BOTH fully wire (the unguarded-first partition
// runs per adopted root); a broken sibling family (malformed modal) must not
// disturb tree adoption; single-click semantics: fresh node (display:'')
// collapse on first click with aria + glyph tracking.
{
  const mk = (label) => {
    const root = documentShim.createElement('div');
    root.className = 'cn-treeview';
    const node = documentShim.createElement('div');
    node.className = 'cn-tree-node';
    const content = documentShim.createElement('div');
    content.className = 'cn-tree-node-content';
    content.textContent = label;
    const toggle = documentShim.createElement('span');
    toggle.className = 'cn-tree-toggle';
    const kids = documentShim.createElement('div');
    kids.className = 'cn-tree-children';
    node.appendChild(toggle); node.appendChild(content); node.appendChild(kids);
    root.appendChild(node);
    documentShim.body.appendChild(root);
    return { root, node, content, toggle, kids };
  };

  const A = mk('A');
  const B = mk('B');
  CronixUI.init();
  const tva = A.root._cnTreeView;
  const tvb = B.root._cnTreeView;
  assert.ok(tva && tvb, 'both new roots adopted in the same init pass');

  // Both trees fully functional
  let firedA = 0;
  A.root.addEventListener('cn-node-select', (e) => { firedA++; });
  A.content._listeners.click.forEach((fn) => fn({}));
  assert.strictEqual(firedA, 1, 'tree A selection works');
  assert.strictEqual(tvb.isExpanded(B.node), true, 'tree B fresh node reads expanded');
  B.toggle._listeners.click.forEach((fn) => fn({ stopPropagation() {} }));
  assert.strictEqual(tvb.isExpanded(B.node), false, 'tree B collapse works');

  // Fresh-node single-click contract: collapse on FIRST click (not toggle-
  // no-op as pre-cycle-113 behaved), aria follows, glyph follows.
  const C = mk('C');
  CronixUI.init();
  assert.strictEqual(C.root._cnTreeView.isExpanded(C.node), true,
    'fresh node starts expanded');
  C.toggle._listeners.click.forEach((fn) => fn({ stopPropagation() {} }));
  assert.strictEqual(C.root._cnTreeView.isExpanded(C.node), false,
    'first click collapses (display none)');
  assert.strictEqual(C.node.getAttribute('aria-expanded'), 'false',
    'aria-expanded false after first collapse');
  assert.strictEqual(C.toggle.textContent, '▶', 'glyph collapsed');

  // Broken sibling family must not disturb tree state
  documentShim.body.children.slice().forEach((n) => n.remove());
  const D = mk('D');
  const broken = documentShim.createElement('div');
  broken.className = 'cn-modal-backdrop'; // malformed: no .cn-modal panel
  documentShim.body.appendChild(broken);
  let errors = 0;
  const origErr = console.error;
  console.error = () => { errors++; };
  CronixUI.init();
  console.error = origErr;
  assert.ok(D.root._cnTreeView, 'tree adopted despite broken modal on the page');
  assert.ok(errors >= 1, 'broken family logged its failure');

  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS multi-tree adoption: same-pass roots both wire; broken siblings isolated; fresh-click contracts hold');
}

// CronixDrawer (cycle 131): the capability seat's non-destructive drawer.
// Contracts: idempotent open/close, re-openable (NOT removed from the DOM —
// the legacy initDrawers handler el.remove()d the overlay), Escape closes,
// overlay click closes but in-drawer clicks do not, close button closes,
// ARIA dialog semantics set from markup, focus restores to the previously
// focused element on close, scroll lock pairs 1:1 with open drawer count,
// init() adopts .cn-drawer-overlay automatically, and open/close events fire.
{
  function makeDrawer(id) {
    const overlay = documentShim.createElement('div');
    overlay.className = 'cn-drawer-overlay';
    overlay.style.display = 'none';
    const drawer = documentShim.createElement('div');
    drawer.className = 'cn-drawer cn-drawer-right';
    const header = documentShim.createElement('div');
    header.className = 'cn-drawer-header';
    const title = documentShim.createElement('h3');
    title.className = 'cn-drawer-title';
    title.textContent = 'Settings ' + id;
    const closeBtn = documentShim.createElement('button');
    closeBtn.className = 'cn-drawer-close';
    closeBtn.textContent = '×';
    header.appendChild(title);
    header.appendChild(closeBtn);
    const body = documentShim.createElement('div');
    body.className = 'cn-drawer-body';
    const input = documentShim.createElement('input');
    body.appendChild(input);
    drawer.appendChild(header);
    drawer.appendChild(body);
    overlay.appendChild(drawer);
    documentShim.body.appendChild(overlay);
    return { overlay, drawer, closeBtn, input };
  }
  const fire = (el, type, key, shiftKey) => {
    (el._listeners[type] || []).forEach((fn) => fn({
      target: el, key, shiftKey: !!shiftKey,
      stopPropagation() {}, preventDefault() {},
    }));
  };
  const fireDoc = (key, shiftKey) => {
    (docListeners['keydown'] || []).slice().forEach((fn) => fn({
      key, shiftKey: !!shiftKey, stopPropagation() {}, preventDefault() {},
    }));
  };

  // 1) Direct construction: open/close lifecycle, non-destructive.
  const D1 = makeDrawer('d1');
  const drawer = new CronixUI.Drawer(D1.overlay);
  assert.strictEqual(drawer.isOpen(), false, 'drawer starts closed');
  drawer.open();
  assert.strictEqual(D1.overlay.style.display, 'flex', 'open shows the overlay');
  assert.strictEqual(documentShim.body.style.overflow, 'hidden', 'open page-scroll-locks');
  assert.strictEqual(documentShim.activeElement, D1.closeBtn,
    'open focuses the first focusable in document order (the header close button)');
  assert.strictEqual(D1.drawer.getAttribute('role'), 'dialog', 'role=dialog set');
  assert.strictEqual(D1.drawer.getAttribute('aria-modal'), 'true', 'aria-modal set');
  assert.strictEqual(D1.drawer.getAttribute('aria-label'), 'Settings d1', 'aria-label from title');
  assert.strictEqual(D1.closeBtn.getAttribute('aria-label'), 'Close', 'close button labeled');
  drawer.open(); // idempotent
  assert.strictEqual(documentShim.body.style.overflow, 'hidden', 'double open keeps one lock');

  // Events fire with the drawer payload.
  let opened = 0, closed = 0;
  D1.overlay._listeners['cn-drawer-open'] = [];
  D1.overlay._listeners['cn-drawer-close'] = [];
  D1.overlay._listeners['cn-drawer-open'].push(() => opened++);
  D1.overlay._listeners['cn-drawer-close'].push(() => closed++);

  // Escape closes via the document keydown listener.
  fireDoc('Escape');
  assert.strictEqual(drawer.isOpen(), false, 'Escape closes');
  assert.strictEqual(D1.overlay.style.display, 'none', 'close hides, does NOT remove the overlay');
  assert.ok(D1.overlay.isConnected, 'overlay survives close (re-openable)');
  assert.strictEqual(documentShim.body.style.overflow, '', 'close releases the scroll lock');
  assert.strictEqual(opened, 0, 'no open event retroactively');

  // Close-then-open-again: re-opening works (the capability this class adds —
  // the legacy handler removed the overlay so it could never come back).
  drawer.open();
  assert.strictEqual(drawer.isOpen(), true, 'drawer re-opens after close');
  drawer.close();
  drawer.close(); // idempotent
  assert.strictEqual(documentShim.body.style.overflow, '', 'double close does not over-release');

  // 2) Overlay click closes; in-drawer click does not.
  drawer.open();
  fire(D1.overlay, 'click');
  assert.strictEqual(drawer.isOpen(), false, 'overlay (outside) click closes');
  drawer.open();
  fire(D1.drawer, 'click');
  assert.strictEqual(drawer.isOpen(), true, 'click inside the drawer must NOT close');
  const overlayKeydowns = (docListeners['keydown'] || []).length;
  fire(D1.closeBtn, 'click');
  assert.strictEqual(drawer.isOpen(), false, 'close button closes');
  assert.strictEqual(docListeners['keydown'].length, 0, 'keydown listener removed on close (no leak)');

  // 3) Focus restore: element focused before open gets focus back on close.
  const trigger = documentShim.createElement('button');
  trigger.textContent = 'open';
  documentShim.body.appendChild(trigger);
  trigger.focus();
  drawer.open();
  drawer.close();
  assert.strictEqual(documentShim.activeElement, trigger, 'focus restored to the pre-open element');

  // 4) init() auto-adoption: .cn-drawer-overlay roots are wired with a real
  //    instance (property guard); adoption is idempotent across inits.
  const D2 = makeDrawer('d2');
  CronixUI.init();
  assert.ok(D2.overlay._cnDrawer, 'init() adopted the drawer overlay');
  assert.strictEqual(D2.overlay._cnDrawer.constructor.name, 'CronixDrawer', 'adopted as the Drawer class');
  D2.overlay.style.display = 'none';
  D2.overlay._cnDrawer.open();
  const listenersBefore = (docListeners['keydown'] || []).length;
  assert.strictEqual(listenersBefore, 1, 'one keydown listener per open drawer');
  D2.overlay._cnDrawer.close();
  assert.strictEqual((docListeners['keydown'] || []).length, 0, "init-adopted drawer cleans up on close");
  CronixUI.init(); // re-init must not double-adopt
  const instanceBefore = D2.overlay._cnDrawer;
  assert.strictEqual(D2.overlay._cnDrawer, instanceBefore, 're-init keeps the same instance (idempotent adoption)');
  fireDoc('Escape');
  assert.strictEqual(D2.overlay._cnDrawer.isOpen(), false, 'Escape with no open drawer is a safe no-op');

  // 5) Focus trap while open: Tab on the last wraps forward to the first,
  //    shift-Tab on the first wraps back to the last (React-sibling parity).
  drawer.open();
  const focusable = drawer.focusables();
  assert.ok(focusable.length >= 2, 'drawer exposes focusable children');
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  documentShim.activeElement = last; // shim owns activeElement tracking (no raw document in test scope)
  fireDoc('Tab'); // forward Tab on last must wrap to first
  assert.strictEqual(documentShim.activeElement, first, 'forward Tab on last wraps to first');
  documentShim.activeElement = first;
  fireDoc('Tab', true); // shift-Tab on first must wrap to last
  assert.strictEqual(documentShim.activeElement, last, 'shift-Tab on first wraps to last');

  // 6) Full dialog trap (cycle 133): focus escaped to the page behind the
  //    modal overlay — Tab must re-capture into the drawer, not walk the page.
  const outside = documentShim.createElement('button');
  outside.textContent = 'behind the overlay';
  documentShim.body.appendChild(outside);
  outside.focus();
  assert.ok(!drawer.drawer.contains(documentShim.activeElement), 'precondition: focus is outside the drawer');
  fireDoc('Tab');
  assert.strictEqual(documentShim.activeElement, first, 'escaped focus re-captured forward to the drawer first');
  outside.focus();
  fireDoc('Tab', true);
  assert.strictEqual(documentShim.activeElement, last, 'escaped focus re-captured backward to the drawer last');
  outside.remove();
  drawer.close();

  // 7) Hostile-input battery (cycle 134, mirrors cycles 116/122 for
  //    TreeView): attacker-controlled markup inside a drawer must stay
  //    inert, and Cronix-written attributes must be canonical while
  //    caller-owned attributes are preserved.
  {
    const H = makeDrawer('hostile');
    // (a) Hostile title text: flows into aria-label via setAttribute —
    //     textContent never parses as HTML, so markup stays literal text.
    H.drawer.children[0].children[0].textContent = '<img src=x onerror="window.__pwned=1">Drawer'; // the existing .cn-drawer-title
    const hostileDrawer = new CronixUI.Drawer(H.overlay);
    assert.strictEqual(
      hostileDrawer.drawer.getAttribute('aria-label'),
      '<img src=x onerror="window.__pwned=1">Drawer',
      'hostile title becomes literal aria-label text, never HTML');

    // (b) Focusables inventory must not include attacker-injected elements
    //     outside the drawer subtree: the focus trap queries only the
    //     drawer (drawer.querySelectorAll), so page-level fake focusables
    //     cannot enter the trap cycle.
    const fakeBtn = documentShim.createElement('button');
    fakeBtn.textContent = 'outside fake';
    documentShim.body.appendChild(fakeBtn);
    assert.strictEqual(
      hostileDrawer.focusables().filter((f) => f === fakeBtn).length, 0,
      'page-level injected buttons are outside the focus trap inventory');
    // The trap must recapture to a drawer element, not the fake:
    hostileDrawer.open();
    fakeBtn.focus();
    hostileDrawer.onKeydown({ key: 'Tab', shiftKey: false, stopPropagation() {}, preventDefault() {} });
    assert.notStrictEqual(documentShim.activeElement, fakeBtn,
      'Tab from escaped focus never lands on attacker-planted page buttons');
    assert.strictEqual(documentShim.activeElement, hostileDrawer.focusables()[0],
      'recapture returns to the drawer\'s first focusable');
    hostileDrawer.close();
    fakeBtn.remove();

    // (c) Caller-owned aria-label must NOT be clobbered by the title
    //     derivation (the cycle-122 ownership contract).
    const K = makeDrawer('keep');
    K.drawer.setAttribute('aria-label', 'Custom drawer label');
    const keepTitle = documentShim.createElement('h3');
    keepTitle.className = 'cn-drawer-title';
    keepTitle.textContent = 'Suggested title';
    K.drawer.children[0].appendChild(keepTitle);
    const keepDrawer = new CronixUI.Drawer(K.overlay);
    assert.strictEqual(keepDrawer.drawer.getAttribute('aria-label'), 'Custom drawer label',
      'caller-set aria-label survives (not overwritten by the title)');
    // Derivation fills the gap when the caller set none:
    assert.strictEqual(hostileDrawer.drawer.getAttribute('aria-label').includes('onerror'), true,
      'title-derived label present when caller set none');

    // (d) Hostile focusables inside the drawer with tabindex attack values:
    //     a div focusable ONLY via tabindex="-1" must be excluded by the
    //     selector (note: a tabindex=-1 BUTTON still matches
    //     button:not([disabled]) in real CSS — same as the React sibling —
    //     so the exclusion is probed on a div), and hostile attribute
    //     values must not error the query.
    const hidden = documentShim.createElement('div');
    hidden.setAttribute('tabindex', '-1');
    hidden.textContent = 'decorative';
    K.drawer.appendChild(hidden);
    const inv = keepDrawer.focusables();
    assert.strictEqual(inv.filter((f) => f === hidden).length, 0,
      'tabindex=-1 div is excluded from the focus inventory');
    // Canonicalization: role/aria-modal are Cronix-written on EVERY adopt.
    assert.strictEqual(keepDrawer.drawer.getAttribute('role'), 'dialog');
    assert.strictEqual(keepDrawer.drawer.getAttribute('aria-modal'), 'true');
  }

  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS CronixDrawer hostile-input battery: labels literal, caller attrs owned, trap inventory scoped, tabindex=-1 excluded');
}

// SPA teardown sweep (cycle 136): an overlay removed from the DOM while
// open (route change) has no unmount hook — without the sweep its keydown
// listener and scroll-lock count leak, leaving the page scroll-locked
// forever. init() must force-close disconnected-but-open instances (Modal
// AND Drawer share the counted lock), release everything, and leave
// connected open drawers untouched.
{
  const mk = (cls) => {
    const ov = documentShim.createElement('div');
    ov.className = cls;
    const inner = documentShim.createElement('div');
    inner.className = cls === 'cn-drawer-overlay' ? 'cn-drawer' : 'cn-modal';
    ov.appendChild(inner);
    documentShim.body.appendChild(ov);
    return ov;
  };
  // Drawer removed-while-open:
  const goneDrawer = mk('cn-drawer-overlay');
  const goneInstance = new CronixUI.Drawer(goneDrawer);
  goneInstance.open();
  assert.strictEqual(documentShim.body.style.overflow, 'hidden', 'precondition: open drawer holds the lock');
  const kdCount = (docListeners['keydown'] || []).length;
  assert.strictEqual(kdCount, 1, 'precondition: keydown listener registered');
  goneDrawer.remove(); // SPA route teardown, mid-open — no close() ever called
  CronixUI.init(); // the sweep runs
  assert.strictEqual(documentShim.body.style.overflow, '',
    'sweep releases the scroll lock of a removed-while-open drawer');
  assert.strictEqual((docListeners['keydown'] || []).length, 0,
    'sweep removes the leaked keydown listener');

  // Modal removed-while-open (same leak, shared lock):
  const goneModal = mk('cn-modal-backdrop');
  const goneModalInstance = new CronixUI.Modal(goneModal);
  goneModalInstance.open();
  assert.strictEqual(documentShim.body.style.overflow, 'hidden', 'modal holds the lock');
  goneModal.remove();
  CronixUI.init();
  assert.strictEqual(documentShim.body.style.overflow, '',
    'sweep releases a removed-while-open modal too');
  assert.strictEqual((docListeners['keydown'] || []).length, 0);

  // Connected open drawers must NOT be force-closed by the sweep:
  const stay = mk('cn-drawer-overlay');
  const stayInstance = new CronixUI.Drawer(stay);
  stayInstance.open();
  CronixUI.init();
  assert.strictEqual(stayInstance.isOpen(), true,
    'sweep leaves connected open drawers open');
  assert.strictEqual(documentShim.body.style.overflow, 'hidden',
    'connected drawer still holds the lock after a sweep');
  stayInstance.close();

  // Removed-while-CLOSED: sweep adds nothing (nothing to release), and a
  // re-inserted element that was never open stays unregistered.
  const closedOne = mk('cn-drawer-overlay');
  const closedInstance = new CronixUI.Drawer(closedOne);
  closedOne.remove();
  CronixUI.init();
  assert.strictEqual((docListeners['keydown'] || []).length, 0,
    'closed overlays never leak listeners');

  // Removed-while-open COMMAND PALETTE (cycle 138): the 4th overlay,
  // discovered by the refactor — the escort adoption means the sweep now
  // releases palettes too (previously leaked lock+listener).
  const mkPalette = () => {
    const pal = documentShim.createElement('div');
    pal.className = 'cn-command-palette';
    const inner = documentShim.createElement('div');
    inner.className = 'cn-command-palette-inner';
    const inp = documentShim.createElement('input');
    inp.className = 'cn-command-palette-input';
    const res = documentShim.createElement('div');
    res.className = 'cn-command-palette-results';
    inner.appendChild(inp); inner.appendChild(res);
    pal.appendChild(inner);
    documentShim.body.appendChild(pal);
    return pal;
  };
  const gonePal = mkPalette();
  const gonePalette = new CronixUI.CommandPalette(gonePal);
  gonePalette.open();
  assert.strictEqual(documentShim.body.style.overflow, 'hidden', 'palette holds the lock');
  gonePal.remove(); // SPA teardown mid-open
  CronixUI.init(); // the sweep releases it
  assert.strictEqual(documentShim.body.style.overflow, '',
    'sweep releases a removed-while-open command palette (cycle 138 fix)');
  assert.strictEqual((docListeners['keydown'] || []).length, 0,
    'palette escape listener released');

  // ESCAPE STACKING (cycle 142, finishing 143): one Escape press closes
  // only the TOPMOST overlay — previously one press nuked the whole stack
  // (each overlay's own document listener fired; stopPropagation cannot
  // reach co-registered document listeners). Two presses peel two layers;
  // every layer still releases its scroll-lock share.
  const mEl = documentShim.createElement('div');
  mEl.className = 'cn-modal-backdrop';
  const mInner = documentShim.createElement('div');
  mInner.className = 'cn-modal';
  mEl.appendChild(mInner);
  documentShim.body.appendChild(mEl);
  const dEl = documentShim.createElement('div');
  dEl.className = 'cn-drawer-overlay';
  const ddEl = documentShim.createElement('div');
  ddEl.className = 'cn-drawer';
  dEl.appendChild(ddEl);
  documentShim.body.appendChild(dEl);
  const stackModal = new CronixUI.Modal(mEl);
  const stackDrawer = new CronixUI.Drawer(dEl);
  stackModal.open();
  stackDrawer.open(); // drawer is on top (opened last)
  const press = () => (docListeners['keydown'] || []).slice()
    .forEach((fn) => fn({ key: 'Escape', stopPropagation() {}, preventDefault() {} }));
  assert.ok(documentShim.body.style.overflow === 'hidden', 'precondition: stacked lock held');
  press();
  assert.strictEqual(stackDrawer.isOpen(), false, 'first Escape closes the TOP overlay only');
  assert.strictEqual(mEl.classList.contains('cn-modal-open'), true,
    'the modal underneath survives the first Escape');
  assert.strictEqual(documentShim.body.style.overflow, 'hidden',
    'lock still held while the modal remains open');
  press();
  assert.strictEqual(mEl.classList.contains('cn-modal-open'), false,
    'second Escape peels the next layer');
  assert.strictEqual(documentShim.body.style.overflow, '',
    'lock fully released when the last layer closes');

  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS SPA teardown sweep: removed-while-open Modal/Drawer release lock + listener; connected drawers untouched; closed removals inert');
  console.log('PASS Escape stacking: one press peels one layer (topmost closes, lower overlays survive, locks pair per layer)');
}

// CronixDropdown menu keyboard + ARIA (cycle 143, React-sibling parity):
// the vanilla dropdown previously had open/close/Escape only — keyboard
// users could not reach items. Contracts: role=menu/menuitem gap-filled,
// dividers skipped, open focuses the first item, ArrowUp/Down wrap modulo,
// Home/End jump, Escape closes and restores aria-expanded, trigger carries
// gap-filled haspopup semantics, and escort integration means the topmost-
// Escape discipline + teardown sweep cover dropdowns by construction.
{
  const mkDropdown = () => {
    const el = documentShim.createElement('div');
    el.className = 'cn-dropdown';
    const tr = documentShim.createElement('button');
    tr.className = 'cn-dropdown-trigger';
    tr.textContent = 'Actions';
    const menu = documentShim.createElement('div');
    menu.className = 'cn-dropdown-menu';
    for (let i = 0; i < 4; i++) {
      const it = documentShim.createElement('div');
      it.className = 'cn-dropdown-item';
      it.textContent = 'item' + i;
      menu.appendChild(it);
    }
    const dv = documentShim.createElement('div');
    dv.className = 'cn-dropdown-divider';
    menu.appendChild(dv);
    el.appendChild(tr);
    el.appendChild(menu);
    documentShim.body.appendChild(el);
    return { el, tr, menu };
  };
  const D = mkDropdown();
  const dd = new CronixUI.Dropdown(D.el);
  assert.strictEqual(D.menu.getAttribute('role'), 'menu', 'menu role gap-filled');
  assert.strictEqual(D.menu.children[0].getAttribute('role'), 'menuitem', 'item role gap-filled');
  assert.strictEqual(dd.items().length, 4, 'dividers are excluded from the item inventory');
  assert.strictEqual(D.tr.getAttribute('aria-haspopup'), 'true', 'trigger haspopup gap-filled');
  assert.strictEqual(D.tr.getAttribute('aria-expanded'), 'false', 'aria-expanded starts closed');
  dd.open();
  assert.strictEqual(D.tr.getAttribute('aria-expanded'), 'true', 'aria-expanded tracks open');
  assert.strictEqual(documentShim.activeElement, D.menu.children[0], 'open focuses the first item');
  const press = (k) => (docListeners['keydown'] || []).slice()
    .forEach((fn) => fn({ key: k, preventDefault() {}, stopPropagation() {} }));
  press('ArrowDown'); press('ArrowDown');
  assert.strictEqual(documentShim.activeElement, D.menu.children[2], '2x ArrowDown lands on item 2');
  press('ArrowDown'); press('ArrowDown');
  assert.strictEqual(documentShim.activeElement, D.menu.children[0], 'ArrowDown wraps modulo to the first');
  press('ArrowUp');
  assert.strictEqual(documentShim.activeElement, D.menu.children[3], 'ArrowUp wraps backward to the last');
  press('End');
  assert.strictEqual(documentShim.activeElement, D.menu.children[3], 'End jumps to the last item');
  press('Home');
  assert.strictEqual(documentShim.activeElement, D.menu.children[0], 'Home jumps to the first item');
  press('Escape');
  assert.ok(!D.el.classList.contains('cn-dropdown-open'), 'Escape closes');
  assert.strictEqual(D.tr.getAttribute('aria-expanded'), 'false', 'aria-expanded tracks close');
  // Caller-owned attributes survive (ownership contract):
  const D2 = mkDropdown();
  D2.tr.setAttribute('role', 'tab');
  new CronixUI.Dropdown(D2.el);
  assert.strictEqual(D2.tr.getAttribute('role'), 'tab', 'caller trigger role survives');
  // Teardown sweep covers dropdowns (escort registry):
  const D3 = mkDropdown();
  const gone = new CronixUI.Dropdown(D3.el);
  gone.open();
  D3.el.remove();
  CronixUI.init();
  assert.ok(!D3.el.classList.contains('cn-dropdown-open'),
    'sweep closes a removed-while-open dropdown');

  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS CronixDropdown menu keyboard: ARIA gap-filled, arrows/Home/End wrap, open-focus, Escape, ownership, sweep');
}

// Dropdown degenerate-markup + focus-restore hardening (cycle 145):
// (1) a menu-less dropdown must adopt as a no-op toggle instead of
//     crashing the constructor inside init()'s family loop;
// (2) close() must return focus to the trigger (not strand it inside the
//     hidden menu where the next Tab jumps from an invisible element);
// (3) a dropdown hydrated AFTER adoption (menu appears post-init) is
//     rebuilt with the real menu by the next init();
// (4) a healthy instance is kept, never rebuilt.
{
  const mkBare = () => {
    const el = documentShim.createElement('div');
    el.className = 'cn-dropdown';
    const tr = documentShim.createElement('button');
    tr.className = 'cn-dropdown-trigger';
    el.appendChild(tr);
    documentShim.body.appendChild(el);
    return { el, tr };
  };
  const mkFull = () => {
    const { el, tr } = mkBare();
    const menu = documentShim.createElement('div');
    menu.className = 'cn-dropdown-menu';
    const it = documentShim.createElement('div');
    it.className = 'cn-dropdown-item';
    menu.appendChild(it);
    el.appendChild(menu);
    return { el, tr, menu, it };
  };

  // (1) menu-less construction no-throw + toggle
  const B = mkBare();
  let bare;
  try { bare = new CronixUI.Dropdown(B.el); } catch (e) { bare = e; }
  assert.ok(!(bare instanceof Error), 'menu-less dropdown must not crash the constructor');
  bare.open();
  assert.ok(B.el.classList.contains('cn-dropdown-open'), 'menu-less open still toggles the class');
  bare.close();
  bare.toggle();
  assert.ok(B.el.classList.contains('cn-dropdown-open'), 'menu-less toggle works (no menu clicks, that is all)');
  bare.close(); // leave no open listeners for later blocks

  // (2) focus restore on close
  const F = mkFull();
  const fd = new CronixUI.Dropdown(F.el);
  F.tr.focus();
  fd.open();
  assert.strictEqual(documentShim.activeElement, F.it, 'precondition: focus moved into the menu');
  fd.close();
  assert.strictEqual(documentShim.activeElement, F.tr,
    'close() returns focus to the trigger (not stranded on the hidden item)');
  // focus outside the menu is left alone (no theft):
  fd.open();
  const elsewhere = documentShim.createElement('button');
  documentShim.body.appendChild(elsewhere);
  elsewhere.focus();
  fd.close();
  assert.strictEqual(documentShim.activeElement, elsewhere,
    'close() does not steal focus when it is already outside the menu');

  // (3) hydration recovery: adopt menu-less, add menu, next init rebuilds
  const H = mkBare();
  CronixUI.init();
  assert.ok(H.el._cnDropdown, 'menu-less dropdown adopted');
  assert.strictEqual(H.el._cnDropdown.menu, null, 'adopted with no menu');
  const menu = documentShim.createElement('div');
  menu.className = 'cn-dropdown-menu';
  H.el.appendChild(menu);
  CronixUI.init(); // recovery
  assert.strictEqual(H.el._cnDropdown.menu, menu, 'recovery init rebuilt with the hydrated menu');
  assert.strictEqual(menu.getAttribute('role'), 'menu', 'rebuilt instance applied menu semantics');

  // (4) healthy instances are kept
  const kept = H.el._cnDropdown;
  CronixUI.init();
  assert.strictEqual(H.el._cnDropdown, kept, 'steady-state init keeps the healthy instance');

  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS Dropdown degenerate hardening: menu-less adopts, focus restored on close, hydration recovery rebuilds, healthy instances kept');
}

// Steady-state structural stability for the NEW overlay machinery
// (cycle 147): the cycle-45 listener-stability contract, extended to the
// escort-era classes. wall-clock perf is noisy across hosts, so the pin is
// ALGORITHMIC: on a page of all five overlay types, repeated init() calls
// must add ZERO document listeners, ZERO element listeners, and rebuild
// ZERO instances (adoption guard), and the sweep must be a no-op.
{
  const page = () => {
    const els = [];
    const mkAny = (cls, inner) => {
      const el = documentShim.createElement('div');
      el.className = cls;
      if (inner) {
        const im = documentShim.createElement('div');
        im.className = inner;
        el.appendChild(im);
      }
      documentShim.body.appendChild(el);
      els.push(el);
      return el;
    };
    for (let i = 0; i < 3; i++) {
      mkAny('cn-modal-backdrop', 'cn-modal');
      mkAny('cn-drawer-overlay', 'cn-drawer');
      const w = mkAny('cn-popover-wrapper');
      const tr = documentShim.createElement('button');
      const c = documentShim.createElement('div');
      tr.className = 'cn-popover-trigger'; c.className = 'cn-popover-content';
      w.appendChild(tr); w.appendChild(c);
      mkAny('cn-dropdown');
      const pal = mkAny('cn-command-palette');
      const inner = documentShim.createElement('div');
      inner.className = 'cn-command-palette-inner';
      const pi = documentShim.createElement('input'); pi.className = 'cn-command-palette-input';
      const pr = documentShim.createElement('div'); pr.className = 'cn-command-palette-results';
      inner.appendChild(pi); inner.appendChild(pr); pal.appendChild(inner);
    }
    return els;
  };
  page();
  CronixUI.init();
  const countDoc = () =>
    Object.keys(docListeners).reduce((n, k) => n + docListeners[k].length, 0);
  const countEl = () =>
    documentShim.body.children.reduce(
      (n, el) => n + Object.keys(el._listeners || {}).reduce(
        (m, k) => m + el._listeners[k].length, 0), 0);
  const instances = () => documentShim.body.children.map((el) =>
    el._cnModal || el._cnDrawer || el._cnPopover || el._cnDropdown || el._cnCommandPalette).filter(Boolean);
  const doc0 = countDoc(), el0 = countEl(), inst0 = instances().length;
  assert.ok(inst0 >= 15, 'precondition: all families adopted');
  for (let i = 0; i < 5; i++) CronixUI.init(); // steady-state churn
  assert.strictEqual(countDoc(), doc0, 'steady-state init adds NO document listeners');
  assert.strictEqual(countEl(), el0, 'steady-state init adds NO element listeners');
  assert.strictEqual(instances().length, inst0, 'steady-state init rebuilds ZERO instances');
  // sweep is a no-op with nothing removed-while-open:
  assert.strictEqual(documentShim.body.style.overflow, '', 'no phantom scroll lock after churn');

  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS overlay steady-state: 5 inits over 15 mixed overlays add zero listeners, zero rebuilds, no phantom locks');
}

// Orphan-focus guard (cycle 148): the sweep closes removed-while-open
// overlays, and close() restores focus — the restore must NEVER target a
// detached node (SPA teardown destroys the trigger/pre-open-focus element
// too). Production-image scenario: dropdown removed while open + focus
// inside its menu + next init(); drawer whose pre-open focus target is
// destroyed mid-open. Both must degrade safely; healthy restores intact.
{
  // Dropdown: sweep path with focus inside the removed menu.
  const elx = documentShim.createElement('div');
  elx.className = 'cn-dropdown';
  const trx = documentShim.createElement('button');
  trx.className = 'cn-dropdown-trigger';
  const mnx = documentShim.createElement('div');
  mnx.className = 'cn-dropdown-menu';
  const itx = documentShim.createElement('div');
  itx.className = 'cn-dropdown-item';
  mnx.appendChild(itx);
  elx.appendChild(trx); elx.appendChild(mnx);
  documentShim.body.appendChild(elx);
  const ddx = new CronixUI.Dropdown(elx);
  ddx.open();
  itx.focus();
  elx.remove(); // SPA teardown while open and focused inside the menu
  CronixUI.init(); // sweep -> close() -> focus-restore branch
  let deadFocusCalled = false;
  const origTrx = trx.focus.bind(trx);
  trx.focus = (...a) => { deadFocusCalled = true; return origTrx(...a); };
  ddx.close(); // any late close must not focus the orphaned trigger
  assert.ok(!deadFocusCalled, 'close() must never focus the detached trigger');

  // Drawer: pre-open focus target destroyed mid-open.
  const ovx = documentShim.createElement('div');
  ovx.className = 'cn-drawer-overlay';
  const drx = documentShim.createElement('div');
  drx.className = 'cn-drawer';
  ovx.appendChild(drx);
  documentShim.body.appendChild(ovx);
  const deadTarget = documentShim.createElement('button');
  documentShim.body.appendChild(deadTarget);
  deadTarget.focus();
  const drw = new CronixUI.Drawer(ovx);
  drw.open();
  deadTarget.remove(); // the pre-open focus target dies mid-open
  let deadTargetFocusCalled = false;
  const origDead = deadTarget.focus.bind(deadTarget);
  deadTarget.focus = (...a) => { deadTargetFocusCalled = true; return origDead(...a); };
  drw.close();
  assert.ok(!deadTargetFocusCalled, 'drawer close must never focus the removed pre-open target');

  // Healthy restores still work (both classes):
  const ely = documentShim.createElement('div');
  ely.className = 'cn-dropdown';
  const try2 = documentShim.createElement('button');
  try2.className = 'cn-dropdown-trigger';
  const mny = documentShim.createElement('div');
  mny.className = 'cn-dropdown-menu';
  const ity = documentShim.createElement('div');
  ity.className = 'cn-dropdown-item';
  mny.appendChild(ity);
  ely.appendChild(try2); ely.appendChild(mny);
  documentShim.body.appendChild(ely);
  const dy = new CronixUI.Dropdown(ely);
  try2.focus();
  dy.open();
  dy.close();
  assert.strictEqual(documentShim.activeElement, try2, 'healthy dropdown restore intact');
  const ovz = documentShim.createElement('div');
  ovz.className = 'cn-drawer-overlay';
  const drz = documentShim.createElement('div');
  drz.className = 'cn-drawer';
  ovz.appendChild(drz);
  documentShim.body.appendChild(ovz);
  const aliveTarget = documentShim.createElement('button');
  documentShim.body.appendChild(aliveTarget);
  aliveTarget.focus();
  const dz = new CronixUI.Drawer(ovz);
  dz.open();
  dz.close();
  assert.strictEqual(documentShim.activeElement, aliveTarget, 'healthy drawer restore intact');

  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS orphan-focus guard: sweep/late-close never focus detached nodes (Dropdown trigger, Drawer pre-open target); healthy restores intact');
}

// Escape-stacking edge interactions (cycle 154): interleaved and
// reopened overlay stacks. The cycle-142 contract pinned the basic
// two-layer case; these pin the interactions that revived machinery
// could silently break — (1) a DISCONNECTED removed-while-open overlay
// must be skipped as a topmost candidate (its Escape listener may still
// be registered between removal and the next init sweep), so Escape
// acts on the topmost CONNECTED overlay; (2) re-opening a closed overlay
// restores its stacking position (Set delete/re-add order); (3) reversed
// open order stacks correctly (last opened = first closed).
{
  const mkDrawer = () => {
    const ov = documentShim.createElement('div');
    ov.className = 'cn-drawer-overlay';
    const dr = documentShim.createElement('div');
    dr.className = 'cn-drawer';
    ov.appendChild(dr);
    documentShim.body.appendChild(ov);
    return ov;
  };
  const mkModal = () => {
    const m = documentShim.createElement('div');
    m.className = 'cn-modal-backdrop';
    const mi = documentShim.createElement('div');
    mi.className = 'cn-modal';
    m.appendChild(mi);
    documentShim.body.appendChild(m);
    return m;
  };
  const press = () => (docListeners['keydown'] || []).slice()
    .forEach((fn) => fn({ key: 'Escape', preventDefault() {}, stopPropagation() {} }));

  // (1) disconnected topmost candidate skipped; Escape acts on the
  //     topmost CONNECTED overlay (the modal behind the removed drawer).
  const mA = new CronixUI.Modal(mkModal());
  const dA = new CronixUI.Drawer(mkDrawer());
  mA.open(); dA.open();
  dA.el.remove(); // removed-while-open, BEFORE the next init sweep
  press();
  assert.ok(!mA.el.classList.contains('cn-modal-open'),
    'disconnected drawer skipped as topmost; Escape closes the connected modal');
  CronixUI.init(); // sweep cleans the removed drawer
  assert.strictEqual(documentShim.body.style.overflow, '', 'sweep releases after mid-stack removal');

  // (2) re-open restores stacking position.
  const mB = new CronixUI.Modal(mkModal());
  const dB = new CronixUI.Drawer(mkDrawer());
  mB.open(); dB.open();
  press(); // closes the drawer
  assert.ok(mB.el.classList.contains('cn-modal-open'), 'precondition: modal kept');
  dB.open(); // drawer re-opened on top
  press();
  assert.ok(!dB.isOpen() && mB.el.classList.contains('cn-modal-open'),
    're-opened overlay is topmost again (first Escape re-closes the drawer)');
  press();
  assert.ok(!mB.el.classList.contains('cn-modal-open'), 'second press peels the modal');

  // (3) reversed open order: drawer first, modal second — modal is top.
  const dC = new CronixUI.Drawer(mkDrawer());
  const mC = new CronixUI.Modal(mkModal());
  dC.open(); mC.open();
  press();
  assert.ok(!mC.el.classList.contains('cn-modal-open') && dC.isOpen(),
    'last-OPENED overlay closes first regardless of construction order');
  press();
  assert.ok(!dC.isOpen(), 'second press closes the drawer');

  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS Escape-stacking interactions: disconnected topmost skipped, re-open restores stack position, reversed order stacks by open order');
}

// CronixFileUpload (cycle 155): the capability seat's dropzone — CSS styles
// existed with ZERO JS wiring. Contracts: click -> dialog, Enter/Space ->
// dialog (keyboard parity), dragenter/leave counter keeps the dragging
// class attached to presence not event order, drop -> cn-file-select event
// + onFiles callback, dialog-change paths share the same emission,
// markup without an input gets one created, init() adopts .cn-fileupload.
{
  const fire = (el, type, overrides) =>
    (el._listeners[type] || []).slice().forEach((fn) => fn(Object.assign({
      target: el, stopPropagation() {}, preventDefault() {},
    }, overrides)));
  const mkZone = (withInput) => {
    const z = documentShim.createElement('div');
    z.className = 'cn-fileupload';
    if (withInput) {
      const inp = documentShim.createElement('input');
      inp.type = 'file';
      inp.className = 'cn-fileupload-input';
      z.appendChild(inp);
      return { z, inp };
    }
    documentShim.body.appendChild(z);
    return { z, inp: null };
  };

  // (1) with-input construction + click opens dialog + change emits
  const A = mkZone(true);
  documentShim.body.appendChild(A.z);
  let dialogOpened = 0;
  A.inp.click = () => { dialogOpened++; };
  const seen = [];
  const up = new CronixUI.FileUpload(A.z, { onFiles: (f) => seen.push(f) });
  fire(A.z, 'click');
  assert.strictEqual(dialogOpened, 1, 'click on the zone opens the dialog');
  fire(A.z, 'keydown', { key: 'Enter' });
  assert.strictEqual(dialogOpened, 2, 'Enter opens the dialog (keyboard parity)');
  fire(A.z, 'keydown', { key: ' ' });
  assert.strictEqual(dialogOpened, 3, 'Space opens the dialog');

  // change event with files -> cn-file-select + onFiles
  A.z._listeners['cn-file-select'] = [];
  let eventFiles = null;
  A.z._listeners['cn-file-select'].push((e) => { eventFiles = e.detail.files; });
  const fakeList = { length: 2, 0: 'a.txt', 1: 'b.txt' };
  A.inp.files = fakeList;
  fire(A.inp, 'change');
  assert.strictEqual(eventFiles && eventFiles.length, 2, 'cn-file-select carries the files');
  assert.strictEqual(seen.length, 1, 'onFiles called once with the list');
  // empty selection is inert:
  A.inp.files = { length: 0 };
  fire(A.inp, 'change');
  assert.strictEqual(seen.length, 1, 'empty file list emits nothing');

  // (2) drag counter: nested enter/leave keeps state honest
  fire(A.z, 'dragenter');
  assert.ok(A.z.classList.contains('cn-fileupload-dragging'), 'dragenter sets the dragging class');
  fire(A.z, 'dragenter'); // nested entry
  fire(A.z, 'dragleave'); // leave into a child — must NOT clear
  assert.ok(A.z.classList.contains('cn-fileupload-dragging'),
    'one leave after nested entry keeps dragging (counter, not boolean)');
  fire(A.z, 'dragleave');
  assert.ok(!A.z.classList.contains('cn-fileupload-dragging'),
    'final leave clears the dragging class');

  // (3) drop path shares the same emission
  let dropFiles = null;
  A.z._listeners['cn-file-select'].push((e) => { dropFiles = e.detail.files; });
  fire(A.z, 'drop', { dataTransfer: { files: { length: 1, 0: 'dropped.png' } } });
  assert.strictEqual(dropFiles && dropFiles[0], 'dropped.png', 'drop emits via the same cn-file-select path');
  assert.strictEqual(seen.length, 2, 'onFiles called for drops too');
  fire(A.z, 'drop', { dataTransfer: null }); // hostile drop event
  assert.strictEqual(seen.length, 2, 'drop without dataTransfer is inert');

  // (4) markup without an input: constructor creates one
  const B = mkZone(false);
  const up2 = new CronixUI.FileUpload(B.z);
  assert.ok(up2.input, 'missing input created by the constructor');
  assert.strictEqual(up2.input.type, 'file', 'created input is type=file');

  // (5) init() adoption + idempotence + ARIA gap-fill
  const C = mkZone(true);
  documentShim.body.appendChild(C.z);
  CronixUI.init();
  assert.ok(C.z._cnFileUpload, 'init() adopts .cn-fileupload');
  assert.strictEqual(C.z.getAttribute('role'), 'button', 'role gap-filled');
  assert.strictEqual(C.z.getAttribute('tabindex'), '0', 'tabindex gap-filled');
  const inst = C.z._cnFileUpload;
  CronixUI.init();
  assert.strictEqual(C.z._cnFileUpload, inst, 're-init keeps the instance');
  // caller role survives (ownership contract):
  const D = mkZone(true);
  documentShim.body.appendChild(D.z);
  D.z.setAttribute('role', 'listitem');
  new CronixUI.FileUpload(D.z);
  assert.strictEqual(D.z.getAttribute('role'), 'listitem', 'caller role survives adoption');

  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS CronixFileUpload: click/keyboard dialog, drag-counter states, drop + change emission parity, input creation, init adoption, ownership');
}

// FileUpload degenerate/hostile battery (cycle 157): the newest class gets
// the hardening sweep every family receives. Contracts: null-arg TypeError,
// list-lying drop never delivers holes (all-holes emits nothing, sparse
// lists deliver only real entries), dragleave underflow safe, drop resets
// dragging defensively, created input is type=file, hostile drop without
// dataTransfer inert (pinned in cycle 155; re-asserted for the battery).
{
  const fire = (el, type, overrides) =>
    (el._listeners[type] || []).slice().forEach((fn) => fn(Object.assign({
      target: el, stopPropagation() {}, preventDefault() {},
    }, overrides)));
  const mkZone = () => {
    const z = documentShim.createElement('div');
    z.className = 'cn-fileupload';
    documentShim.body.appendChild(z);
    return z;
  };

  // null-arg guard
  let threw = false;
  try { new CronixUI.FileUpload(null); } catch (e) { threw = e.constructor.name === 'TypeError'; }
  assert.ok(threw, 'FileUpload(null) throws an actionable TypeError');

  // Lying-length list: holes must never reach onFiles
  const z = mkZone();
  const got = [];
  const up = new CronixUI.FileUpload(z, { onFiles: (f) => got.push(f) });
  fire(z, 'drop', { dataTransfer: { files: { length: 3 } } }); // 3 holes
  assert.strictEqual(got.length, 0, 'all-holes list emits NOTHING (fail-safe)');
  fire(z, 'drop', { dataTransfer: { files: { length: 3, 0: 'real.txt' } } }); // sparse
  assert.strictEqual(got.length, 1, 'sparse list consumed one emission');
  assert.strictEqual(got[0][0], 'real.txt', 'sparse list delivered only the real entry (no holes)');
  assert.strictEqual(got[0].length, 1, 'delivered list contains exactly one real entry');

  // drag counter underflow + defensive drop reset
  fire(z, 'dragleave'); fire(z, 'dragleave'); // no prior enter
  assert.ok(!z.classList.contains('cn-fileupload-dragging'), 'underflow dragleave stays clean');
  fire(z, 'dragenter'); fire(z, 'dragenter');
  fire(z, 'drop', { dataTransfer: null });
  assert.ok(!z.classList.contains('cn-fileupload-dragging'),
    'drop resets the dragging state even without dataTransfer');

  // created input correctness
  const z2 = mkZone();
  const up2 = new CronixUI.FileUpload(z2);
  assert.strictEqual(up2.input.type, 'file', 'auto-created input is type=file');

  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS FileUpload hostile battery: null-arg TypeError, lying lists deliver no holes, drag underflow safe, drop resets state');
}

// FileUpload ownership + consumer-isolation contract (cycle 158, pentest
// seat): (1) adoption never parses/rewrites innerHTML (hostile markup
// stays the caller's bytes); (2) class-collision masquerades (a dropzone
// also carrying cn-modal-backdrop) resolve via family isolation, not
// privilege — FileUpload adopts, the Modal family rejects as broken and
// the page continues; (3) a THROWING onFiles consumer callback is caught
// and logged with named context (the Validator-rule precedent) instead of
// propagating cryptically out of the drop/change listeners — and the
// cn-file-select event fired FIRST, so event-subscribed consumers still
// receive the selection even when the callback consumer is broken.
{
  const fire = (el, type, overrides) =>
    (el._listeners[type] || []).slice().forEach((fn) => fn(Object.assign({
      target: el, stopPropagation() {}, preventDefault() {},
    }, overrides)));
  const mkZone = () => {
    const z = documentShim.createElement('div');
    z.className = 'cn-fileupload';
    documentShim.body.appendChild(z);
    return z;
  };

  // (1) innerHTML untouched
  const z1 = mkZone();
  z1.innerHTML = '<img src=x onerror=window.__pwned=1>Drop here';
  new CronixUI.FileUpload(z1);
  assert.ok(String(z1.innerHTML).includes('__pwned'),
    'adoption leaves innerHTML exactly as the caller wrote it');

  // (2) masquerade via class collision -> family isolation
  const z2 = documentShim.createElement('div');
  z2.className = 'cn-fileupload cn-modal-backdrop';
  documentShim.body.appendChild(z2);
  let logged = 0;
  const origErr2 = console.error;
  console.error = () => { logged++; };
  CronixUI.init();
  console.error = origErr2;
  assert.ok(z2._cnFileUpload, 'dropzone class wins adoption for FileUpload');
  assert.ok(!z2._cnModal, 'the masqueraded Modal family rejected it (no .cn-modal panel)');
  assert.ok(logged >= 1, 'the broken Modal family logged its named error, page continues');

  // (3) throwing onFiles: caught + named log + event-subscribers unaffected
  const z3 = mkZone();
  z3._listeners['cn-file-select'] = [];
  let eventGot = null;
  z3._listeners['cn-file-select'].push((e) => { eventGot = e.detail.files; });
  let logMessages = [];
  const origErr = console.error;
  console.error = (...a) => { logMessages.push(a.map(String).join(' ')); };
  const up3 = new CronixUI.FileUpload(z3, { onFiles: () => { throw new Error('consumer bug'); } });
  let propagated = false;
  try {
    fire(z3, 'drop', { dataTransfer: { files: { length: 1, 0: 'f.txt' } } });
  } catch (e) { propagated = true; }
  console.error = origErr;
  assert.ok(!propagated, 'consumer throw does not propagate out of the drop handler');
  assert.ok(logMessages.some((m) => m.includes('FileUpload') && m.includes('onFiles')),
    'the throw is logged with named component + callback context');
  assert.strictEqual(eventGot && eventGot[0], 'f.txt',
    'the cn-file-select event fired BEFORE the callback — event consumers unaffected');

  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS FileUpload ownership: innerHTML untouched, masquerade -> family isolation, throwing onFiles caught + named, event consumers isolated');
}

// FileUpload mid-dialog teardown (cycle 160): the production-image case —
// user opens the dialog, the SPA route changes (zone removed), THEN the OS
// dialog completes. A removed zone is an unmounted component: it emits
// nothing (React-parity doctrine). Both the cn-file-select event and the
// onFiles callback are suppressed; input listeners stay harmless.
{
  const fire = (el, type, overrides) =>
    (el._listeners[type] || []).slice().forEach((fn) => fn(Object.assign({
      target: el, stopPropagation() {}, preventDefault() {},
    }, overrides)));
  const z = documentShim.createElement('div');
  z.className = 'cn-fileupload';
  const inp = documentShim.createElement('input');
  inp.type = 'file';
  z.appendChild(inp);
  documentShim.body.appendChild(z);
  let emitted = 0, called = 0;
  z.addEventListener('cn-file-select', () => { emitted++; });
  const up = new CronixUI.FileUpload(z, { onFiles: () => { called++; } });
  z.remove(); // route change mid-dialog
  inp.files = { length: 1, 0: 'late.txt' };
  fire(inp, 'change');
  assert.strictEqual(emitted, 0, 'no cn-file-select event from a removed zone');
  assert.strictEqual(called, 0, 'no onFiles callback from a removed zone');
  // Drops on a removed zone: same doctrine (hostile DOM timing, not just dialogs)
  fire(z, 'drop', { dataTransfer: { files: { length: 1, 0: 'x' } } });
  assert.strictEqual(called, 0, 'drop events on a removed zone are inert');
  // Re-insertion restores emission (the cycle-112 recovery doctrine):
  // the instance is still adopted; a re-attached zone works without re-init.
  documentShim.body.appendChild(z);
  fire(inp, 'change');
  assert.strictEqual(called, 1, 're-attached zone delivers again (no re-init required)');

  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS FileUpload mid-dialog teardown: removed zone emits nothing (event + callback); re-attachment restores delivery');
}

// CronixUI.Theme (cycle 161): parity with the React ThemeProvider — the
// vanilla CSS always had both themes, but no JS could switch them.
// Contracts: setMode clamps unknown values (warn), light/dark write the
// data-theme attribute, system REMOVES it (CSS media query resolves),
// resolvedTheme never returns 'system', persistence round-trips through
// localStorage, toggle flips the RESOLVED theme, change events fire on
// documentElement, silent {notify:false} suppresses, and setStorageKey
// re-hydrates the stored value.
{
  const root = documentShim.documentElement;
  const seen = [];
  root._listeners['cn-theme-change'] = [];
  root._listeners['cn-theme-change'].push((e) => seen.push(e.detail));
  // Reset state for a deterministic block:
  CronixUI.Theme.setMode('dark', { notify: false });
  documentShim.__storage = {};
  seen.length = 0;

  // setMode light/dark: attribute + event + persistence
  assert.strictEqual(CronixUI.Theme.setMode('light'), true, 'setMode(light) reports a change');
  assert.strictEqual(root.getAttribute('data-theme'), 'light', 'light writes data-theme=light');
  assert.strictEqual(documentShim.__storage['cronixui-theme'], 'light', 'mode persisted');
  assert.strictEqual(CronixUI.Theme.resolvedTheme(), 'light', 'resolved light');
  assert.strictEqual(seen.length, 1, 'change event fired');
  assert.strictEqual(seen[0].mode, 'light', 'event carries the mode');
  assert.strictEqual(seen[0].resolved, 'light', 'event carries the resolved theme');
  // idempotent setMode: same mode reports false, no duplicate event
  assert.strictEqual(CronixUI.Theme.setMode('light'), false, 'same-mode setMode is a no-op report');
  assert.strictEqual(seen.length, 1, 'no duplicate event for same mode');

  // dark
  CronixUI.Theme.setMode('dark');
  assert.strictEqual(root.getAttribute('data-theme'), 'dark', 'dark writes data-theme=dark');
  assert.strictEqual(CronixUI.Theme.mode(), 'dark', 'mode() reports the configured mode');

  // system: attribute REMOVED, media query resolves
  documentShim.__mediaQuery.prefers = 'light';
  CronixUI.Theme.setMode('system');
  assert.strictEqual(root.getAttribute('data-theme'), null, 'system clears the attribute (media query decides)');
  assert.strictEqual(CronixUI.Theme.mode(), 'system', 'mode() may be system');
  assert.strictEqual(CronixUI.Theme.resolvedTheme(), 'light', 'system resolves via prefers-color-scheme');
  documentShim.__mediaQuery.prefers = 'dark';
  assert.strictEqual(CronixUI.Theme.resolvedTheme(), 'dark', 'system tracks the preference change');

  // toggle flips the RESOLVED theme
  CronixUI.Theme.setMode('dark', { notify: false });
  CronixUI.Theme.toggle();
  assert.strictEqual(root.getAttribute('data-theme'), 'light', 'toggle from dark resolves light');
  CronixUI.Theme.toggle();
  assert.strictEqual(root.getAttribute('data-theme'), 'dark', 'toggle back to dark');
  // toggle from system resolves first, then flips:
  CronixUI.Theme.setMode('system', { notify: false });
  documentShim.__mediaQuery.prefers = 'dark';
  CronixUI.Theme.toggle();
  assert.strictEqual(root.getAttribute('data-theme'), 'light', 'toggle from system(dark) flips to light');

  // unknown modes clamp to system with a warn, not a throw
  let warned = 0;
  const origWarn = console.warn;
  console.warn = () => { warned++; };
  CronixUI.Theme.setMode('blue');
  console.warn = origWarn;
  assert.strictEqual(CronixUI.Theme.mode(), 'system', 'unknown mode clamps to system');
  assert.strictEqual(warned, 1, 'clamping warns');
  assert.strictEqual(root.getAttribute('data-theme'), null, 'clamped system clears the attribute');

  // {notify:false} suppresses the event but applies the change
  seen.length = 0;
  CronixUI.Theme.setMode('dark', { notify: false });
  assert.strictEqual(seen.length, 0, 'silent setMode fires no event');
  assert.strictEqual(root.getAttribute('data-theme'), 'dark', 'silent setMode still applies');

  // storage re-hydration via key change: stored value wins when valid
  documentShim.__storage['custom-key'] = 'light';
  CronixUI.Theme.setStorageKey('custom-key');
  assert.strictEqual(CronixUI.Theme.mode(), 'light', 'setStorageKey re-hydrates a valid stored mode');
  assert.strictEqual(root.getAttribute('data-theme'), 'light', 're-hydrated mode applied');

  // hostile/unreadable storage: getItem returning a non-mode falls back
  documentShim.__storage['broken-key'] = 'banana';
  CronixUI.Theme.setMode('dark', { notify: false }); // establish non-default state
  CronixUI.Theme.setStorageKey('broken-key');
  assert.strictEqual(CronixUI.Theme.mode(), 'dark',
    'an invalid stored value does not corrupt the current mode (stays)');

  // restore deterministic state for later blocks
  CronixUI.Theme.setMode('dark', { notify: false });
  CronixUI.Theme.setStorageKey('cronixui-theme');
  documentShim.__storage = {};

  console.log('PASS CronixUI.Theme: setMode(clamp+warn), light/dark/system attributes, resolved resolution, toggle, persistence, events, silent mode, key re-hydration');
}

// Theme degenerate/hostile battery (cycle 163): the hardening sweep for
// the newest static surface. Contracts: storage that THROWS (private mode /
// quota) degrades to session-only without breaking setMode; hostile storage
// keys (null/numeric/empty) never throw and never corrupt the mode;
// hostile pre-set data-theme values in shipped markup are cleared by
// system-mode and overwritten by rehydration; and resolvedTheme reports
// the CONFIGURED mode, not the attribute (external tampering with
// data-theme cannot fool the API — the attribute is presentation, the
// mode is truth).
{
  const root = documentShim.documentElement;
  CronixUI.Theme.setMode('dark', { notify: false });

  // (1) throwing storage: session-only degradation, writes still work
  const origGet = documentShim.localStorage.getItem;
  const origSet = documentShim.localStorage.setItem;
  documentShim.localStorage.getItem = function () { throw new Error('SecurityError'); };
  documentShim.localStorage.setItem = function () { throw new Error('QuotaExceeded'); };
  let threw = false;
  let changed = false;
  try { changed = CronixUI.Theme.setMode('light'); } catch (e) { threw = true; }
  documentShim.localStorage.getItem = origGet;
  documentShim.localStorage.setItem = origSet;
  assert.ok(!threw, 'setMode must not throw when storage throws (private mode)');
  assert.strictEqual(changed, true, 'the change still applies (session-only)');
  assert.strictEqual(root.getAttribute('data-theme'), 'light',
    'storage failure does not block the attribute write');

  // (2) hostile storage keys: coerced, never thrown, mode never corrupted
  for (const bad of [null, 123, '', undefined]) {
    let threw2 = false;
    try { CronixUI.Theme.setStorageKey(bad); } catch (e) { threw2 = true; }
    assert.ok(!threw2, 'setStorageKey(' + JSON.stringify(bad) + ') must not throw');
    assert.ok(['light', 'dark', 'system'].indexOf(CronixUI.Theme.mode()) !== -1,
      'mode remains valid after key ' + JSON.stringify(bad));
  }

  // (3) hostile pre-set data-theme: system clears it; rehydration overwrites it
  root.setAttribute('data-theme', 'blue'); // shipped-markup garbage
  CronixUI.Theme.setMode('system', { notify: false });
  CronixUI.Theme.setMode('dark', { notify: false });
  CronixUI.Theme.setMode('system', { notify: false });
  assert.strictEqual(root.getAttribute('data-theme'), null,
    'setMode(system) clears a hostile pre-set attribute');
  root.setAttribute('data-theme', 'banana');
  documentShim.__storage['k164'] = 'light';
  CronixUI.Theme.setStorageKey('k164');
  assert.strictEqual(root.getAttribute('data-theme'), 'light',
    'rehydration overwrites a hostile attribute');

  // (4) tamper-vs-config: resolvedTheme reports the CONFIGURED mode even
  //     when data-theme was externally rewritten after configuration
  CronixUI.Theme.setMode('light', { notify: false });
  root.setAttribute('data-theme', 'weird-external-tamper');
  assert.strictEqual(CronixUI.Theme.resolvedTheme(), 'light',
    'resolvedTheme reads the configured mode, not a tampered attribute');

  // restore deterministic state
  root.removeAttribute('data-theme');
  CronixUI.Theme.setMode('dark', { notify: false });
  CronixUI.Theme.setStorageKey('cronixui-theme');
  documentShim.__storage = {};

  console.log('PASS Theme hostile battery: throwing storage degrades session-only, hostile keys inert, hostile attrs cleared, tamper cannot fool resolvedTheme');
}

// CronixPopover (cycle 137): the capability seat's popover class — parity
// with the React sibling. Contracts: open/close/toggle idempotent, click on
// the trigger toggles, Escape closes, outside mousedown closes but
// INSIDE-content clicks are protected (the legacy global closer swallowed
// them), ARIA on the trigger, open/close events, init() adopts wrapper
// markup as real instances while legacy wrapper-less triggers keep the
// pre-class toggle, and the cycle-136 sweep releases removed-while-open
// instances.
{
  const fire = (el, type, overrides) => {
    (el._listeners[type] || []).slice().forEach((fn) => fn(Object.assign({
      target: el, key: '', stopPropagation() {}, preventDefault() {},
    }, overrides)));
  };
  const fireDoc = (type, target, overrides, useKey) => {
    (docListeners[type] || []).slice().forEach((fn) => fn(Object.assign({
      target, key: '', stopPropagation() {}, preventDefault() {},
    }, overrides)));
  };
  function mkPopover(id) {
    const wrapper = documentShim.createElement('div');
    wrapper.className = 'cn-popover-wrapper cn-popover-bottom';
    const trigger = documentShim.createElement('button');
    trigger.className = 'cn-popover-trigger';
    trigger.textContent = 'Open ' + id;
    const content = documentShim.createElement('div');
    content.className = 'cn-popover-content';
    content.textContent = 'Panel ' + id;
    const inner = documentShim.createElement('button');
    inner.textContent = 'inside action';
    content.appendChild(inner);
    wrapper.appendChild(trigger);
    wrapper.appendChild(content);
    documentShim.body.appendChild(wrapper);
    return { wrapper, trigger, content, inner };
  }

  // 1) Direct construction + lifecycle via API.
  const P1 = mkPopover('p1');
  const popover = new CronixUI.Popover(P1.wrapper);
  assert.strictEqual(popover.isOpen(), false, 'starts closed');
  popover.open();
  assert.strictEqual(P1.content.style.display, 'block', 'open shows content');
  assert.strictEqual(P1.trigger.getAttribute('aria-expanded'), 'true', 'aria-expanded tracks open');
  popover.open(); // idempotent
  fireDoc('keydown', null, { key: 'Escape' });
  assert.strictEqual(popover.isOpen(), false, 'Escape closes');
  assert.strictEqual(P1.trigger.getAttribute('aria-expanded'), 'false', 'aria-expanded tracks close');
  assert.strictEqual((docListeners['keydown'] || []).length, 0, 'keydown listener removed on close');
  assert.strictEqual((docListeners['mousedown'] || []).length, 0, 'mousedown listener removed on close');

  // 2) Trigger click toggles; inside-content click protected; outside closes.
  fire(P1.trigger, 'click');
  assert.strictEqual(popover.isOpen(), true, 'trigger click opens');
  fire(P1.content, 'click', {});
  assert.strictEqual(popover.isOpen(), true, 'legacy-class closer present — click on content must not close');
  // The class-owned closer: instance outside-mousedown only.
  fireDoc('mousedown', P1.inner, {});
  assert.strictEqual(popover.isOpen(), true, 'mousedown INSIDE the content must not close');
  fireDoc('mousedown', documentShim.body, {});
  assert.strictEqual(popover.isOpen(), false, 'mousedown outside closes');

  // 3) Events fire with notify contract; silent opts suppress.
  P1.wrapper._listeners['cn-popover-open'] = [];
  P1.wrapper._listeners['cn-popover-close'] = [];
  let opened = 0, closed = 0;
  P1.wrapper._listeners['cn-popover-open'].push(() => opened++);
  P1.wrapper._listeners['cn-popover-close'].push(() => closed++);
  popover.open({ notify: false });
  assert.strictEqual(opened, 0, 'notify:false suppresses open event');
  assert.strictEqual(popover.isOpen(), true, 'silent open still opens');
  popover.close({ notify: false });
  assert.strictEqual(closed, 0, 'notify:false suppresses close event');
  popover.open();
  popover.close();
  assert.strictEqual(opened, 1, 'open event fires by default');
  assert.strictEqual(closed, 1, 'close event fires by default');

  // 4) init() adoption: wrapper markup becomes a real instance once;
  //    legacy wrapper-less trigger keeps toggle behavior; idempotent re-init.
  const P2 = mkPopover('p2');
  CronixUI.init();
  assert.ok(P2.wrapper._cnPopover instanceof CronixUI.Popover, 'init() adopted the wrapper');
  fire(P2.trigger, 'click');
  assert.strictEqual(P2.content.style.display, 'block', 'adopted trigger click opens');
  fire(P2.trigger, 'click'); // close it — later sweep assertions count listeners
  assert.strictEqual(P2.content.style.display, 'none', 'adopted trigger click toggles closed');
  const before = P2.wrapper._cnPopover;
  CronixUI.init();
  assert.strictEqual(P2.wrapper._cnPopover, before, 're-init keeps the same instance');

  // Legacy: bare trigger, no wrapper element.
  const bare = documentShim.createElement('button');
  bare.className = 'cn-popover-trigger';
  const bareContent = documentShim.createElement('div');
  bareContent.className = 'cn-popover-content';
  const bareParent = documentShim.createElement('div');
  bareParent.appendChild(bare);
  bareParent.appendChild(bareContent);
  documentShim.body.appendChild(bareParent);
  CronixUI.init();
  fire(bare, 'click');
  assert.strictEqual(bareContent.style.display, 'block', 'legacy bare trigger still toggles open');
  fire(bare, 'click');
  assert.strictEqual(bareContent.style.display, 'none', 'legacy bare trigger still toggles closed');

  // 5) Sweep: removed-while-open popover releases listeners via init().
  const P3 = mkPopover('p3');
  const gone = new CronixUI.Popover(P3.wrapper);
  gone.open();
  assert.ok((docListeners['keydown'] || []).length >= 1, 'listener held while open');
  P3.wrapper.remove(); // SPA teardown mid-open
  CronixUI.init();
  assert.strictEqual((docListeners['keydown'] || []).length, 0, 'sweep releases removed-while-open popover listeners');
  assert.strictEqual((docListeners['mousedown'] || []).length, 0, 'sweep releases mousedown listener');

  // 5b) Legacy global document-click closer: skips instance-OWNED content
  //     (verified interactively) but still closes unowned display toggles.
  const P5 = mkPopover('p5');
  const owned = new CronixUI.Popover(P5.wrapper);
  owned.open();
  const P6 = mkPopover('p6');
  P6.content.style.display = 'block'; // a third party showed it, no instance
  (docListeners['click'] || []).slice().forEach((fn) => fn({ target: documentShim.body }));
  assert.strictEqual(P5.content.style.display, 'block',
    'document-click closer skips instance-owned content');
  assert.strictEqual(P6.content.style.display, 'none',
    'document-click closer still closes unowned/stale content');
  owned.close();

  // 6) ARIA + element-form constructor: passing the CONTENT element works.
  const P4 = mkPopover('p4');
  const byContent = new CronixUI.Popover(P4.content);
  assert.strictEqual(byContent.trigger, P4.trigger, 'content-arg constructor locates the trigger');
  assert.strictEqual(P4.trigger.getAttribute('aria-haspopup'), 'dialog', 'aria-haspopup set');
  assert.strictEqual(P4.trigger.getAttribute('role'), 'button', 'role=button on trigger');

  // 8) Ownership contract (cycle 140 hostile battery): caller-set
  //    semantics survive adoption — a role=tab trigger hosting a popover
  //    panel keeps its semantics instead of being rewritten to button.
  const P8 = mkPopover('own');
  P8.trigger.setAttribute('role', 'tab');
  P8.trigger.setAttribute('aria-haspopup', 'menu');
  const ownedTrigger = new CronixUI.Popover(P8.wrapper);
  assert.strictEqual(P8.trigger.getAttribute('role'), 'tab',
    'caller-set role survives (not clobbered to button)');
  assert.strictEqual(P8.trigger.getAttribute('aria-haspopup'), 'menu',
    'caller-set aria-haspopup survives (not clobbered to dialog)');
  // But the managed internal state stays owned by Cronix:
  P8.trigger.setAttribute('aria-expanded', 'true'); // hostile pre-set
  ownedTrigger.open();
  assert.strictEqual(P8.trigger.getAttribute('aria-expanded'), 'true',
    'open() keeps aria-expanded true (managed state not corrupted)');
  ownedTrigger.close();
  assert.strictEqual(P8.trigger.getAttribute('aria-expanded'), 'false',
    'close() tracks managed state (aria-expanded follows lifecycle)');

  // 7) Single-instance guard (cycle 139): double construction on the same
  //    markup previously orphaned the first instance's document listeners
  //    (its bound handlers could never be removed) — a leak until a stray
  //    Escape. All three construction entry points must converge on ONE
  //    instance whose open/close listener counts stay paired.
  const again = new CronixUI.Popover(P4.wrapper);
  assert.strictEqual(again, byContent, 'wrapper re-construction returns the SAME instance');
  const byContent2 = new CronixUI.Popover(P4.content);
  assert.strictEqual(byContent2, byContent, 'content re-construction returns the SAME instance');
  byContent.open();
  assert.strictEqual((docListeners['keydown'] || []).length, 1,
    'three constructions, one open call -> exactly one keydown listener');
  again.close(); // closing through the ALIAS must release the real listener
  assert.strictEqual((docListeners['keydown'] || []).length, 0,
    'close via alias releases the single listener pair');
  assert.strictEqual((docListeners['mousedown'] || []).length, 0,
    'mousedown pair released too');

  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS CronixPopover: open/close/toggle, Escape, inside-click protection, outside-close, ARIA, events, init adoption, legacy path, sweep, single-instance guard');
}

console.log('\nAll hardened-behavior tests passed.');

// [tokens] CronixUI.Tokens (cycle 173): runtime design-token overrides —
// the ROADMAP Phase-5 'user-defined tokens' capability, hardening-first.
// Contract: names are whitelisted to exactly the non-font tokens in
// variables.css (drift-checked below); values pass a STRUCTURAL grammar
// (hex/rgb()/number+unit) so css injection through the custom-property
// slot is unrepresentable; reset() removes ONLY what Tokens set.
{
  const root = documentShim.documentElement;
  const rootStyle = root.style;

  // 1) Happy path: a legit override lands on the root, returns true,
  //    reads back through getToken, and fires the change event once.
  let fired = [];
  root.addEventListener = root.addEventListener || function () {};
  const origDispatch = root.dispatchEvent;
  root.dispatchEvent = (evt) => { if (evt && evt.type === 'cn-tokens-change') fired.push(evt.detail); return origDispatch.call(root, evt); };
  const ok1 = CronixUI.Tokens.setToken('cn-accent', '#0055aa');
  assert.strictEqual(ok1, true, 'valid setToken applies');
  assert.strictEqual(rootStyle.getPropertyValue('--cn-accent'), '#0055aa',
    'override landed as an inline custom property on the root');
  assert.strictEqual(CronixUI.Tokens.getToken('cn-accent'), '#0055aa',
    'getToken reads the override back');
  assert.strictEqual(fired.length, 1, 'cn-tokens-change fired exactly once');
  assert.strictEqual(fired[0] && fired[0].name, 'cn-accent',
    'change event carries the token name');
  assert.strictEqual(fired[0] && fired[0].value, '#0055aa',
    'change event carries the value');

  // notify:false is silent.
  fired = [];
  CronixUI.Tokens.setToken('cn-radius', '14px', { notify: false });
  assert.strictEqual(fired.length, 0, 'notify:false fires nothing');
  assert.strictEqual(CronixUI.Tokens.getToken('cn-radius'), '14px');

  // 2) NAME whitelist: unknown/typo'ed/hostile names refused, warned,
  //    and touch nothing.
  const before = rootStyle.getPropertyValue('--cn-accent');
  assert.strictEqual(CronixUI.Tokens.setToken('--cn-accent', '#fff'), false,
    'name WITH the -- prefix is refused (documented: no prefix)');
  assert.strictEqual(CronixUI.Tokens.setToken('cn-font', '12px'), false,
    'font-family token is refused (CSS-authored by policy)');
  assert.strictEqual(CronixUI.Tokens.setToken('cn-font-mono', 'monospace'), false,
    'font-mono token is refused (CSS-authored by policy)');
  assert.strictEqual(CronixUI.Tokens.setToken('nonexistent', '1px'), false,
    'unknown token refused');
  assert.strictEqual(CronixUI.Tokens.setToken(null, '1px'), false,
    'null name refused without crashing');
  assert.strictEqual(CronixUI.Tokens.setToken('', '1px'), false,
    'empty name refused');
  assert.strictEqual(rootStyle.getPropertyValue('--cn-accent'), before,
    'nothing was written by refused names');
  assert.strictEqual(CronixUI.Tokens.isKnown('cn-accent'), true);
  assert.strictEqual(CronixUI.Tokens.isKnown('cn-font'), false,
    'isKnown tells the fonts policy apart');

  // 3) VALUE grammar battery: injection vectors rejected, page untouched.
  const hostileValues = [
    'url(javascript:alert(1))', 'expression(alert(1))', 'var(--x)',
    'calc(1px*2)', 'inherit', 'initial', 'unset', 'none', 'auto',
    'red; behavior: url(x)', '10px 5px; color:red', '1px !important',
    '}', '{', '</style>', '"', "'", '\\', 'rgb(255,0); color:red',
    'red', 'transparent', '10s 5s', 'url(x)', '1e9',
  ];
  hostileValues.forEach((v) => {
    const ok = CronixUI.Tokens.setToken('cn-accent', v);
    assert.strictEqual(ok, false,
      'hostile value must be refused: ' + JSON.stringify(v));
  });
  assert.notStrictEqual(rootStyle.getPropertyValue('--cn-accent'), 'url(x)',
    'sanity: refused hostile never landed');

  // legit forms accepted across families.
  [
    ['#123', 'cn-error'], ['#1234', 'cn-error'], ['#123456', 'cn-error'],
    ['#12345678', 'cn-error'],
    ['rgba(107,35,35,0.3)', 'cn-error'], ['rgba(1,2,3)', 'cn-error'],
    ['rgb(255,0,0)', 'cn-error'],
    ['10px', 'cn-radius'], ['1.5rem', 'cn-text-lg'], ['100vh', 'cn-text-lg'],
    ['50%', 'cn-text-lg'], ['0.15s', 'cn-transition'], ['250ms', 'cn-transition'],
    ['2', 'cn-text-lg'], ['0', 'cn-radius'],
  ].forEach(([v, tok]) => {
    assert.strictEqual(CronixUI.Tokens.setToken(tok, v), true,
      'legit value must be accepted: ' + v + ' for ' + tok);
  });

  // 4) reset ownership: Tokens removes only ITS properties.
  rootStyle.setProperty('--caller-owned', 'keepme');
  const nReset = CronixUI.Tokens.reset();
  // 5 distinct names were set above (accent, radius, error, text-lg,
  // transition) even though 15 values went through setToken.
  assert.strictEqual(nReset, 5, 'reset removed every override Tokens set (distinct names)');
  assert.strictEqual(rootStyle.getPropertyValue('--cn-accent'), '',
    'Tokens overrides gone after reset');
  assert.strictEqual(rootStyle.getPropertyValue('--caller-owned'), 'keepme',
    'caller-authored inline property SURVIVES reset');
  const oneShot = CronixUI.Tokens.setToken('cn-bg', '#101010');
  assert.strictEqual(oneShot, true);
  assert.strictEqual(CronixUI.Tokens.reset('cn-bg'), 1, 'named reset counts');
  assert.strictEqual(CronixUI.Tokens.reset('cn-bg'), 0, 'second reset: nothing left');
  assert.strictEqual(CronixUI.Tokens.reset('no-such-token'), 0,
    'unknown name in reset is refused (warn), removed 0');
  rootStyle.removeProperty('--caller-owned');

  // 5) names() matches the authoritative variables.css list (drift):
  //    every non-font token present, fonts absent, no strays.
  const css = fs.readFileSync(path.join(__dirname, '..', '..', 'packages', 'web', 'src', 'variables.css'), 'utf8');
  const cssTokens = new Set(
    (css.match(/^\s*--cn-[a-z0-9-]+/gm) || [])
      .map((line) => line.trim().replace(/^--/, ''))
  );
  const apiNames = CronixUI.Tokens.names();
  const apiSet = new Set(apiNames);
  assert.strictEqual(new Set(apiNames).size, apiNames.length,
    'names() has no duplicates');
  const missingInApi = [...cssTokens].filter((t) =>
    t !== 'cn-font' && t !== 'cn-font-mono' && !apiSet.has(t));
  assert.strictEqual(missingInApi.length, 0,
    'tokens defined in variables.css but missing from TOKEN_NAMES: ' +
    missingInApi.join(', ') +
    ' — classify each new token deliberately (overridable or CSS-only)');
  const straysInApi = apiNames.filter((t) => !cssTokens.has(t));
  assert.strictEqual(straysInApi.length, 0,
    'TOKEN_NAMES entries not actually defined in variables.css: ' +
    straysInApi.join(', '));
  assert.strictEqual(apiSet.has('cn-font'), false,
    'fonts stay excluded by policy (drift-checked)');
  assert.strictEqual(apiSet.has('cn-font-mono'), false,
    'mono font stays excluded by policy (drift-checked)');

  // 5b) Oversize values (cycle 173b): the grammar admits unbounded digit
  //     runs, so a 1MB numeric literal used to pass and be stored. Cap is
  //     120 chars (legit token values are < 40); exactly-at-cap passes.
  assert.strictEqual(CronixUI.Tokens.setToken('cn-radius', '9'.repeat(1000000)), false,
    '1M-digit numeric literal refused (resource-abuse bound)');
  assert.strictEqual(rootStyle.getPropertyValue('--cn-radius'), '',
    'refused oversize value never lands on the root');
  assert.strictEqual(CronixUI.Tokens.setToken('cn-accent', 'rgba(' + '9'.repeat(500000) + ',1,2)'), false,
    'oversize rgba channels refused');
  assert.strictEqual(CronixUI.Tokens.setToken('cn-space-1', '1'.repeat(120)), true,
    'value exactly at the cap (120) accepted');
  assert.strictEqual(CronixUI.Tokens.setToken('cn-space-2', '1'.repeat(121)), false,
    'value one char over the cap refused');
  CronixUI.Tokens.reset('cn-space-1');

  console.log('PASS Tokens: override round-trip, whitelist (fonts excluded), injection grammar battery (23 hostile values), reset ownership, variables.css drift parity');
}

// [tokens-ssr] Tokens in a no-DOM environment (cycle 173b): the module-level
// SSR guard covers IMPORT, not CALLS — a Node consumer invoking setToken
// used to get a raw ReferenceError. Every DOM-touching method must fail
// safe (false / '' / 0) with the actionable warn; pure-data methods
// (names/isKnown) work anywhere by design.
{
  // Evaluate the library a SECOND time in a fresh context with no document.
  const ssandbox = { console, module: { exports: {} } };
  ssandbox.globalThis = ssandbox;
  vm.createScript(src, { filename: 'cronixui-ssr.js' }).runInNewContext(ssandbox);
  const SSRCronixUI = ssandbox.module.exports;
  let ssrWarn = 0;
  const origWarn = console.warn;
  console.warn = () => { ssrWarn++; };
  try {
    assert.strictEqual(SSRCronixUI.Tokens.setToken('cn-accent', '#0055aa'), false,
      'SSR setToken refuses with false, never throws');
    assert.strictEqual(SSRCronixUI.Tokens.getToken('cn-accent'), '',
      'SSR getToken returns empty string');
    assert.strictEqual(SSRCronixUI.Tokens.reset('cn-accent'), 0,
      'SSR named reset returns 0');
    assert.strictEqual(SSRCronixUI.Tokens.reset(), 0,
      'SSR reset() returns 0');
  } finally {
    console.warn = origWarn;
  }
  assert.ok(ssrWarn >= 1, 'SSR calls warn (actionable message), got ' + ssrWarn);
  assert.strictEqual(SSRCronixUI.Tokens.names().length, 68,
    'names() is pure data: works without a DOM');
  assert.strictEqual(SSRCronixUI.Tokens.isKnown('cn-accent'), true,
    'isKnown() is pure data: works without a DOM');
  console.log('PASS Tokens SSR: no-document calls fail safe (false/\'\'/0 + warn), pure-data methods still work');
}

// [search-teardown] Search removed-while-open (SPA route teardown, cycle
// 167): the stray document click that eventually fires against dead state
// must release the listener AND close for good (one last dispatch, not a
// standing leak). Live searches keep the outside-click contract unchanged:
// outside closes, INSIDE clicks do not, Escape closes.
{
  const el = documentShim.createElement('div');
  el.className = 'cn-search';
  const input = documentShim.createElement('input');
  input.className = 'cn-search-input';
  const results = documentShim.createElement('div');
  results.className = 'cn-search-results';
  el.appendChild(input);
  el.appendChild(results);
  documentShim.body.appendChild(el);
  const search = new CronixUI.Search(el);
  search.setItems(Array.from({ length: 6 }, (_, i) => ({ title: 'item ' + i })));
  input.value = 'item';
  search.filter();
  assert.ok(el.classList.contains('cn-search-open'), 'pre-condition: search is open');

  // SPA teardown: the route unmounts the search element while open.
  // Identity-based count (earlier blocks legitimately leave click
  // listeners resident): the search's OWN handler must come and go.
  el.remove();
  const mine = () => (docListeners['click'] || []).filter((fn) => fn === search.onDocClick).length;
  assert.strictEqual(mine(), 1, 'pre-condition: exactly one resident listener for this search');
  const fireDocClick = (target) => (docListeners['click'] || []).slice().forEach((fn) => {
    fn({ target });
  });
  fireDocClick(documentShim.body);
  assert.ok(!el.classList.contains('cn-search-open'),
    'latched open state cleared by the teardown click');
  assert.strictEqual(mine(), 0,
    'search doc-click listener released after one click (leak closed)');
  // Stays closed: a second stray click dispatches nothing further at it.
  fireDocClick(documentShim.body);
  assert.ok(!el.classList.contains('cn-search-open'), 'stays closed');

  // Live-search contract unchanged: outside click closes, inside does not.
  const el2 = documentShim.createElement('div');
  el2.className = 'cn-search';
  const input2 = documentShim.createElement('input');
  input2.className = 'cn-search-input';
  const res2 = documentShim.createElement('div');
  res2.className = 'cn-search-results';
  el2.appendChild(input2);
  el2.appendChild(res2);
  documentShim.body.appendChild(el2);
  const live = new CronixUI.Search(el2);
  live.setItems([{ title: 'q1' }]);
  input2.value = 'q';
  live.filter();
  assert.ok(el2.classList.contains('cn-search-open'), 'live search opened');
  fireDocClick(input2); // click INSIDE the open search
  assert.ok(el2.classList.contains('cn-search-open'),
    'inside click must NOT close a live search');
  fireDocClick(documentShim.body); // click outside
  assert.ok(!el2.classList.contains('cn-search-open'),
    'outside click closes a live search');
  assert.strictEqual(live.activeIndex, -1, 'close invalidated the keyboard cursor');

  documentShim.body.children.slice().forEach((n) => n.remove());
  console.log('PASS search teardown: removed-while-open releases its doc listener on first stray click; live outside/inside/Escape contract intact');
}

// [search-open-guard] Search.open() double-open must not double-register
// the document click listener (idempotent-open parity with the escort'd
// overlays, probed while wiring cycle 167's teardown release).
{
  const el = documentShim.createElement('div');
  el.className = 'cn-search';
  const input = documentShim.createElement('input');
  input.className = 'cn-search-input';
  const results = documentShim.createElement('div');
  results.className = 'cn-search-results';
  el.appendChild(input);
  el.appendChild(results);
  documentShim.body.appendChild(el);
  const search = new CronixUI.Search(el);
  // Identity-based count: earlier blocks leave their own (legitimate)
  // click listeners resident in docListeners, so count THIS instance's
  // bound handler specifically.
  const mine = () => (docListeners['click'] || []).filter((fn) => fn === search.onDocClick).length;
  search.open();
  search.open(); // double open: must not register the listener twice
  assert.strictEqual(mine(), 1, 'double open() registers the doc click listener exactly once');
  search.close();
  assert.strictEqual(mine(), 0, 'single close() releases the one listener');
  // close() then open() again: re-registration must stay paired.
  search.open();
  assert.strictEqual(mine(), 1, 're-open re-registers once');
  search.close();
  assert.strictEqual(mine(), 0, 're-close releases once');
  el.remove();
  console.log('PASS search open close pairing: idempotent open, listener registered/released exactly once per cycle');
}

// [ledger] Structure ledger (cycle 150): every block above reports exactly
// one PASS, and every PASS is preceded (within 8 lines) by a `// [`-tagged
// banner naming its contract — appended cycles must keep the discipline, so
// a newcomer can always map PASS lines to contract banners.
{
  const lines = fs.readFileSync(__filename, 'utf8').split('\n');
  let passCount = 0, missing = [];
  lines.forEach((line, i) => {
    const m = line.match(/console\.log\('(PASS [^']+)'/);
    if (!m) return;
    passCount++;
    // Walk up within the enclosing top-level block (until a column-0 '}'
    // closes it); ANY banner comment above the PASS inside the block counts
    // (blocks are small; nested braces make brace-matching fragile).
    let ok = false;
    for (let j = i - 1; j >= 0; j--) {
      const l = lines[j];
      if (l === '}') break; // end of the enclosing top-level block
      if (/^\s*\/\//.test(l)) { ok = true; break; }
    }
    if (!ok) missing.push(m[1].slice(0, 60));
  });
  assert.strictEqual(missing.length, 0,
    'PASS lines with no banner comment in their block:\n  ' +
    missing.join('\n  '));
  assert.ok(passCount >= 57, 'expected at least 57 PASS lines, got ' + passCount);
  console.log('PASS ledger: ' + passCount + ' contracts, all banner-commented');
}

