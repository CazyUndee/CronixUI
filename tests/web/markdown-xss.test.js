/**
 * XSS regression tests for the four MarkdownRenderer implementations
 * (React tsx, Solid jsx, Svelte svelte, Vue vue).
 *
 * The parsers are kept behaviorally identical across frameworks. This test
 * extracts each package's parseMarkdown/escapeHtml/safeUrl by evaluating the
 * component source with a minimal shim (no build tooling required) and runs
 * the same attack payloads through all of them.
 *
 * Run: node tests/web/markdown-xss.test.js
 */

'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const vm = require('vm');

const ROOT = path.join(__dirname, '..', '..');

const AMP = String.fromCharCode(38); // &
const PAYLOADS = {
  rawHtml: '<img src=x onerror=alert(1)><script>alert(1)<\/script>',
  inHeading: '# <b onmouseover=alert(1)>heading</b>',
  inBold: '**<img src=x onerror=alert(1)>**',
  inQuote: '> <a onclick=alert(1)>quoted</a>',
  inList: '- <iframe src=javascript:alert(1)>',
  inlineCode: '`<script>alert(1)<\/script>`',
};

function extractParser(file, wrapper) {
  const src = fs.readFileSync(file, 'utf8');
  const sandbox = { console };
  vm.createScript(wrapper(src), { filename: file }).runInNewContext(sandbox);
  const out = sandbox.__parse;
  assert.strictEqual(typeof out, 'function', file + ' must expose parseMarkdown');
  return out;
}

// --- React: TypeScript module -> strip TS-only syntax, expose internals ------
function reactParser() {
  const file = path.join(ROOT, 'packages', 'react', 'src', 'components', 'ai', 'MarkdownRenderer.tsx');
  let src = fs.readFileSync(file, 'utf8');
  // strip TS-only syntax a plain Function body can't parse
  src = src
    .replace(/export interface [\s\S]*?\}/g, '')
    .replace(/function (\w+)\(([^)]*)\): [^{]+\{/g, 'function $1($2) {')
    .replace(/\(text: string\)/g, '(text)')
    .replace(/\(url: string\)/g, '(url)')
    .replace(/\(raw: string\)/g, '(raw)')
    .replace(/: string(?=[,)=])/g, '')
    .replace(/: string\b(?=\))/g, '')
    .replace(/: boolean/g, '')
    .replace(/\(alt: string, src: string\)/g, '(alt, src)')
    .replace(/\(text: string, href: string\)/g, '(text, href)')
    .replace(/\(_: string, header: string, rows: string\)/g, '(_, header, rows)')
    .replace(/\(h: string\)/g, '(h)')
    .replace(/\(c: string\)/g, '(c)')
    .replace(/\(row: string\)/g, '(row)')
    .replace(/(\w): string;/g, '$1;')
    .replace(/const (\w+): ([^=]+?) =/g, 'const $1 =')
    .replace(/import[\s\S]*?from '[^']*';/g, '')
    .replace(/export const MarkdownRenderer[\s\S]*$/, '')
    .replace(/React\.FC<[^>]*>/, '');
  const body = src + '\n;__parse = parseMarkdown;';
  const sandbox = { console, __parse: null };
  vm.createScript(body, { filename: 'react-md.js' }).runInNewContext(sandbox);
  return sandbox.__parse;
}

// --- Solid: ESM module -> CJS-ish eval ---------------------------------------
function solidParser() {
  const file = path.join(ROOT, 'packages', 'solid', 'src', 'components', 'ai', 'MarkdownRenderer.jsx');
  let src = fs.readFileSync(file, 'utf8');
  src = src
    .replace(/import[\s\S]*?from '[^']*';/g, '')
    .replace(/export function MarkdownRenderer[\s\S]*$/, '')
    + '\n;__parse = parseMarkdown;';
  const sandbox = { console };
  vm.createScript(src, { filename: 'solid-md.js' }).runInNewContext(sandbox);
  return sandbox.__parse;
}

// --- Svelte: extract <script> body -------------------------------------------
function svelteParser() {
  const file = path.join(ROOT, 'packages', 'svelte', 'src', 'MarkdownRenderer.svelte');
  const src = fs.readFileSync(file, 'utf8');
  const m = src.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(m, 'svelte script block');
  const body = m[1]
    .replace(/export let content = '';/, 'var content = "";')
    .replace(/\$: html = parseMarkdown\(content\);/, '')
    + '\n;__parse = parseMarkdown;';
  const sandbox = { console };
  vm.createScript(body, { filename: 'svelte-md.js' }).runInNewContext(sandbox);
  return sandbox.__parse;
}

// --- Vue: extract the <script> body, drop the component export ----------------
function vueParser() {
  const file = path.join(ROOT, 'packages', 'vue', 'src', 'components', 'ai', 'CnMarkdownRenderer.vue');
  const src = fs.readFileSync(file, 'utf8');
  const m = src.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(m, 'vue script block');
  const body = m[1]
    .replace(/export default[\s\S]*$/s, '')
    + '\n;__parse = parseMarkdown;';
  const sandbox = { console };
  vm.createScript(body, { filename: 'vue-md.js' }).runInNewContext(sandbox);
  return sandbox.__parse;
}

// ---------------------------------------------------------------------------
const IMPLS = {
  react: reactParser(),
  solid: solidParser(),
  svelte: svelteParser(),
  vue: vueParser(),
};

let failures = 0;
function check(name, fn) {
  try {
    fn();
    console.log('PASS ' + name);
  } catch (e) {
    failures++;
    console.error('FAIL ' + name + '\n  ' + (e && e.message));
  }
}

for (const [impl, parse] of Object.entries(IMPLS)) {
  check(impl + ': raw HTML stays inert', () => {
    const out = parse(PAYLOADS.rawHtml);
    assert.ok(!/<img[\s>]/.test(out), 'live <img emitted: ' + out);
    assert.ok(!/<script[\s>]/.test(out), 'live <script> emitted: ' + out);
    assert.ok(out.includes(ENT('lt') + 'img'), 'payload not visible as escaped text');
  });

  check(impl + ': event handlers in markdown syntax stay inert', () => {
    for (const p of [PAYLOADS.inHeading, PAYLOADS.inBold, PAYLOADS.inQuote, PAYLOADS.inList, PAYLOADS.inlineCode]) {
      const out = parse(p);
      // A leaked handler would be a raw attribute INSIDE a live tag,
      // e.g. <b onmouseover=...>. Escaped text (<b ...>) is safe.
      assert.ok(!/<\w+[^>]*\son\w+\s*=/.test(out), 'attribute handler leaked into live tag: ' + out);
      assert.ok(!/<(script|iframe)[\s>]/.test(out), 'dangerous tag leaked: ' + out);
    }
  });

  check(impl + ': javascript: URLs dropped from links', () => {
    const out = parse('[click](javascript:alert(1))');
    assert.ok(!/href="javascript/.test(out), 'javascript: href emitted: ' + out);
    assert.ok(out.includes('click'), 'link text lost');
  });

  check(impl + ': javascript: URLs dropped from images', () => {
    const out = parse('![i](javascript:alert(1))');
    assert.ok(!/<img[\s>]/.test(out), 'img with javascript: emitted: ' + out);
  });

  check(impl + ': data: URLs dropped', () => {
    const out = parse('[x](data:text/html;base64,PHNjcmlwdD4=)');
    assert.ok(!/href="data:/.test(out), 'data: href emitted: ' + out);
  });

  check(impl + ': quote-breakout in href neutralized', () => {
    // A quoted payload contains whitespace, so the URL capture rejects it
    // entirely; the output must contain no onclick attribute either way.
    const out = parse('[link](https://example.com/' + String.fromCharCode(34) + ' onclick="alert(1)" t=")');
    // Escaped text containing 'onclick=' is safe; a raw attribute inside a
    // live tag, or an href containing whitespace, is a bypass.
    assert.ok(!/<\w+[^>]*\son\w+\s*=/.test(out), 'breakout onclick emitted: ' + out);
    const anchorMatch = out.match(/href="([^"]*)"/);
    if (anchorMatch) assert.ok(!/\s/.test(anchorMatch[1]), 'href contains whitespace: ' + anchorMatch[1]);
  });

  check(impl + ': safe http/https/mailto/relative links survive', () => {
    const out = parse('[a](https://ok.com) [b](http://x.org) [c](mailto:y@z.io) [d](/rel)');
    assert.strictEqual((out.match(/<a /g) || []).length, 4, 'expected 4 anchors: ' + out);
  });

  check(impl + ': safe images survive with alt', () => {
    const out = parse('![alt text](https://e.com/c.png)');
    assert.ok(/<img class="cn-md-image" src="https:\/\/e\.com\/c\.png" alt="alt text" \/>/.test(out), out);
  });

  check(impl + ': normal markdown still works (heading/bold/code)', () => {
    const out = parse('# Title\n\n**bold** and `code`');
    assert.ok(/<h1 class="cn-md-h1">Title<\/h1>/.test(out), out);
    assert.ok(/<strong>bold<\/strong>/.test(out), out);
    assert.ok(/<code class="cn-md-inline-code">code<\/code>/.test(out), out);
  });
}

function ENT(name) { return AMP + name + ';'; }

if (failures > 0) {
  console.error('\n' + failures + ' markdown XSS test(s) FAILED');
  process.exit(1);
}
console.log('\nAll markdown XSS regression tests passed across react, solid, svelte, vue.');
