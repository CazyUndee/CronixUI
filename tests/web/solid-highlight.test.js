/**
 * Solid CodeBlock syntax-highlighter security + correctness tests.
 *
 * The ORIGINAL implementation ran comment/string/number/keyword regexes
 * SEQUENTIALLY over already-escaped text, so later passes matched the
 * quotes inside the span attributes that earlier passes had injected. The
 * probed corruption (previous cycle 56): a code string ending in a line
 * comment turned the highlighter's own `style="..."` into broken
 * `style=<span style=...>` markup, and constructed inputs could leave
 * attacker text outside any span with unescaped quotes in play — at best
 * broken DOM structure in the consumer's page, plausibly XSS.
 *
 * The replacement is a single-pass tokenizer
 * (packages/solid/src/components/ai/highlight-syntax.js): each token is
 * escaped exactly once at emission time, and no pass ever re-scans
 * another pass's output.
 *
 * Run: node tests/web/solid-highlight.test.js
 */

'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const vm = require('vm');

const ROOT = path.join(__dirname, '..', '..');
const SRC = fs.readFileSync(
  path.join(ROOT, 'packages', 'solid', 'src', 'components', 'ai', 'highlight-syntax.js'),
  'utf8'
);

const sandbox = {};
new vm.Script(SRC + '\n;__h = highlightSyntax;').runInNewContext(sandbox);
const highlight = sandbox.__h;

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

const AMP = String.fromCharCode(38);

function spanBalance(html) {
  return (
    (html.match(/<span /g) || []).length ===
    (html.match(/<\/span>/g) || []).length
  );
}

function noRawScript(html) {
  // A raw <script> opener that is NOT the < entity form.
  return !new RegExp('<script' + String.fromCharCode(62)).test(
    html.split(AMP + 'lt;script' + AMP + 'gt;').join('')
  );
}

// --- Security: markup integrity under hostile input -----------------------
const HOSTILE = [
  ['plain', 'const x = 1;'],
  ['comment-quote combo', 'var a = "https://x#not-comment"; // <script>'],
  ['script tag in string', 'var s = "<script>alert(1)</script>";'],
  ['hash inside string', 'var h = "# heading";'],
  ['unterminated string then comment', "'// x"],
  ['quote-escape attempt', '`"\'" onmouseover="alert(1)'],
  ['backslash escapes', "var q = 'don\\'t'; // ok"],
  ['multiline', 'let a = 1;\n// comment line\nlet b = "str";'],
];

for (const [name, code] of HOSTILE) {
  check('spans balanced: ' + name, () => {
    const html = highlight(code, 'javascript');
    assert.ok(spanBalance(html), 'unbalanced spans: ' + JSON.stringify(html.slice(0, 120)));
    assert.ok(noRawScript(html), 'raw <script> survived: ' + JSON.stringify(html.slice(0, 120)));
  });
}

// --- Correctness: token classes still highlighted -------------------------
check('keywords highlighted', () => {
  const html = highlight('function return await', 'javascript');
  assert.strictEqual((html.match(/#569cd6/g) || []).length, 3);
});

check('strings highlighted', () => {
  const html = highlight('const s = "hello"', 'javascript');
  assert.ok(html.includes('#ce9178'), html);
});

check('comments highlighted', () => {
  const html = highlight('// note', 'javascript');
  assert.ok(html.includes('#6a9955'), html);
});

check('numbers highlighted', () => {
  const html = highlight('cost = 42.5', 'javascript');
  assert.ok(html.includes('#b5cea8'), html);
});

check('unknown language falls back to javascript keywords', () => {
  const html = highlight('function x', 'notalanguage');
  assert.ok(html.includes('#569cd6'), html);
});

check('escapes less-than in plain code', () => {
  const html = highlight('a < b', 'javascript');
  assert.ok(html.includes(AMP + 'lt;'), html);
});

// --- Vue copy of the tokenizer must stay in sync with the Solid one ------
check('vue highlight-syntax.js is byte-identical to the solid original', () => {
  const vueSrc = fs.readFileSync(
    path.join(
      ROOT, 'packages', 'vue', 'src', 'components', 'ai', 'highlight-syntax.js'
    ),
    'utf8'
  );
  assert.strictEqual(vueSrc, SRC, 'vue/highlight-syntax.js has drifted from solid/highlight-syntax.js');
});

// --- Vue v-html sink inventory: only vetted channels may remain -----------
check('vue v-html sinks are limited to the hardened trio', () => {
  const vueDir = path.join(ROOT, 'packages', 'vue', 'src');
  const offenders = [];
  const walk = (d) => {
    for (const f of fs.readdirSync(d)) {
      const fp = path.join(d, f);
      const st = fs.statSync(fp);
      if (st.isDirectory()) walk(fp);
      else if (f.endsWith('.vue')) {
        const src = fs.readFileSync(fp, 'utf8');
        for (const line of src.split('\n')) {
          const trimmed = line.trim();
          if (trimmed.startsWith('<!--')) continue;
          if (line.includes('v-html')) {
            const m = line.match(/v-html="([^"]+)"/);
            const expr = m ? m[1] : '?';
            const vetted =
              expr === 'highlightedCode' || expr === 'parsedContent' ||
              /^icons\[/.test(expr);
            if (!vetted) offenders.push(fp + ': ' + expr);
          }
        }
      }
    }
  };
  walk(vueDir);
  assert.deepStrictEqual(
    offenders, [],
    'new unvetted v-html expressions appeared in the Vue package'
  );
});

if (failures > 0) {
  console.error('\n' + failures + ' highlight test(s) FAILED');
  process.exit(1);
}
console.log('\nAll Solid/Vue highlighter and v-html sink tests passed.');
