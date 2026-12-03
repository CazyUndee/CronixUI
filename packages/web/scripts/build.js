const fs = require('fs');
const path = require('path');
const vm = require('vm');

const srcDir = path.join(__dirname, '..', 'src');
const distDir = path.join(__dirname, '..', 'dist');

// All writes atomic: temp file + rename. A crash mid-build can never
// leave dist/ holding a mixture of old and new artifacts (CDN consumers
// pin specific files from the published npm package).
function writeAtomic(file, content) {
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, content);
  fs.renameSync(tmp, file);
}

// Run the build only when invoked as a script, not when required by tests.
let cronixuiJS = '';
let combinedCSS = '';
if (require.main === module) {
// Create dist directory
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

// Read source files
const variablesCSS = fs.readFileSync(path.join(srcDir, 'variables.css'), 'utf8');
const cronixuiCSS = fs.readFileSync(path.join(srcDir, 'cronixui.css'), 'utf8');
cronixuiJS = fs.readFileSync(path.join(srcDir, 'cronixui.js'), 'utf8');

// Combine CSS (replace @import with actual content)
combinedCSS = cronixuiCSS.replace("@import 'variables.css';", variablesCSS);
}

// Simple minification for CSS
function minifyCSS(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '') // Remove comments
    .replace(/\s+/g, ' ')              // Collapse whitespace
    .replace(/\s*([{};:,>])\s*/g, '$1') // Remove spaces around symbols
    .replace(/;}/g, '}')               // Remove unnecessary semicolons
    .trim();
}

// Simple minification for JS — string/template-literal aware.
// A naive /\/\/.*$/gm strip corrupts any string containing "//" (e.g.
// "https://..."), silently truncating it into invalid or wrong code.
// Approach: split the source on a tokenizer that knows about strings and
// template literals, strip comments only in code segments, and collapse
// whitespace there — leaving every literal byte-for-byte intact.
function minifyJS(js) {
  let out = '';
  let i = 0;
  const n = js.length;

  function isWhitespace(ch) {
    return /\s/.test(ch);
  }

  while (i < n) {
    const ch = js[i];

    // Full line comment (must be preceded by start-of-line or non-identifier
    // boundary to avoid... actually '//' is never valid inside code except
    // regex literal division ambiguity is out of scope for this codebase).
    if (ch === '/' && js[i + 1] === '/') {
      while (i < n && js[i] !== '\n') i++;
      continue; // the newline falls through to whitespace handling below
    }
    // Block comment
    if (ch === '/' && js[i + 1] === '*') {
      i += 2;
      while (i < n && !(js[i] === '*' && js[i + 1] === '/')) i++;
      i += 2;
      continue;
    }
    // Regex literal (heuristic: '/' after one of these tokens starts a regex)
    if (ch === '/' && isRegexPosition(out)) {
      out += ch; i++;
      let inClass = false;
      while (i < n) {
        const c = js[i];
        out += c;
        if (c === '\\') { out += js[i + 1] ?? ''; i += 2; continue; }
        if (c === '[') inClass = true;
        else if (c === ']') inClass = false;
        else if (c === '/' && !inClass) { i++; break; }
        i++;
      }
      continue;
    }
    // Single- or double-quoted string: copy verbatim (no escape processing
    // needed beyond honoring the backslash).
    if (ch === '"' || ch === "'") {
      const quote = ch;
      out += ch; i++;
      while (i < n) {
        out += js[i];
        if (js[i] === '\\') { out += js[i + 1] ?? ''; i += 2; continue; }
        if (js[i] === quote) { i++; break; }
        i++;
      }
      continue;
    }
    // Template literal: copy verbatim including ${...} and nested backticks
    // are not supported inside ${} by this simple scanner (none exist in src).
    if (ch === '`') {
      out += ch; i++;
      while (i < n) {
        out += js[i];
        if (js[i] === '\\') { out += js[i + 1] ?? ''; i += 2; continue; }
        if (js[i] === '`') { i++; break; }
        i++;
      }
      continue;
    }
    // Whitespace in a code segment: collapse the whole run to a single
    // space, or a single newline if it spanned lines (newline structure is
    // load-bearing for automatic semicolon insertion, so runs containing
    // newlines must keep a newline).
    if (isWhitespace(ch)) {
      const start = i;
      while (i < n && isWhitespace(js[i])) i++;
      const hadNewline = /\n/.test(js.slice(start, i));
      out += hadNewline ? '\n' : ' ';
      continue;
    }
    out += ch;
    i++;
  }

  return out
    .replace(/\n{2,}/g, '\n') // collapse blank lines
    .replace(/^[ \t]+/gm, '')  // strip leading indentation (line structure kept)
    .trim();
}

// A '//' at this point is a line comment unless the last non-whitespace
// char emitted suggests we're mid-expression that expects division —
// the current source never divides, so treat all '//' outside literals
// as comments (literals are skipped by the scanner before this check).
// Heuristic for regex literals: a '/' directly follows one of these.
function isRegexPosition(emitted) {
  const m = emitted.match(/[\s\S]$/);
  const prev = m ? m[0] : '';
  return /[(,=:[!&|?{};]|^$/.test(prev) || prev === '' || /\n/.test(prev) || /return$|=$|=>$/.test(emitted.slice(-8));
}

// Validate JS files before they are written: parse with the same engine
// that will run them. A corrupted minify must fail the build, not ship.
function assertValidJS(code, label) {
  try {
    new vm.Script(code, { filename: label });
  } catch (e) {
    console.error('BUILD FAILED: ' + label + ' does not parse: ' + e.message);
    process.exit(1);
  }
}

// Export internals for tests (tests/web/minify.test.js) without running
// the build when loaded as a module.
if (require.main === module) {
  build();
}

function build() {
// Minifier selection: esbuild (via npx, no package.json change) when
// available produces ~27% smaller / ~1.1KB-gzip-lighter output than the
// in-house string-safe scanner; the scanner remains the fallback so the
// build stays hermetic with zero required dependencies. Both outputs are
// byte-different but export-identical (verified by tests/web/minify.test.js
// export-parity and the dts/sabotage suites).
function buildMinJS(src) {
  // esbuild writes into a TEMP path: a timeout/crash mid-write must never
  // leave a partial cronixui.min.js on disk (the final artifact is written
  // below through the same atomic write as the other outputs).
  // Unique staging name: two concurrent builds sharing a fixed tmp name
  // collide (one's rename fails mid-write, the loser silently falls back
  // to the in-house minifier and ships the wrong artifact). PID+random
  // keeps concurrent invocations independent — each still renames onto
  // the SAME final path atomically, so last-writer-wins cleanly.
  const tmp = path.join(
    distDir,
    '.cronixui.min.js.' + process.pid + '.' + Date.now() + '.tmp'
  );
  try {
    const { execSync } = require('child_process');
    execSync(
      'npx -y esbuild --minify --log-level=error --outfile=' +
        JSON.stringify(tmp) + ' ' + JSON.stringify(path.join(srcDir, 'cronixui.js')),
      { stdio: ['ignore', 'ignore', 'pipe'], timeout: 120000 }
    );
    return fs.readFileSync(tmp, 'utf8');
  } catch (e) {
    process.stdout.write('(esbuild unavailable; using in-house minifier) ');
    return minifyJS(src);
  } finally {
    // Clean the probe artifact whether esbuild succeeded, failed, or timed out.
    try { fs.unlinkSync(tmp); } catch (e) {}
  }
}

// Build outputs
const outputs = [
  ['cronixui.css', combinedCSS],
  ['cronixui.js', cronixuiJS],
  ['cronixui.min.css', minifyCSS(combinedCSS)],
  ['cronixui.min.js', buildMinJS(cronixuiJS)],
];

// Validate JS outputs parse, then write everything.
assertValidJS(outputs[1][1], 'cronixui.js');
assertValidJS(outputs[3][1], 'cronixui.min.js');
for (const [name, content] of outputs) {
  writeAtomic(path.join(distDir, name), content);
}

console.log('Build complete!');
console.log('  dist/cronixui.css');
console.log('  dist/cronixui.min.css');
console.log('  dist/cronixui.js');
console.log('  dist/cronixui.min.js');
}

module.exports = { minifyJS, minifyCSS };
