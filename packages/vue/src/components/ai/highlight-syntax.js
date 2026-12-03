const COLORS = {
  comment: '#6a9955',
  string: '#ce9178',
  number: '#b5cea8',
  keyword: '#569cd6',
};

const KEYWORDS = {
  javascript: ['const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'class', 'import', 'export', 'from', 'async', 'await'],
  typescript: ['const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'class', 'import', 'export', 'from', 'async', 'await', 'interface', 'type'],
  python: ['def', 'class', 'return', 'if', 'else', 'elif', 'for', 'while', 'import', 'from', 'async', 'await', 'with', 'as'],
  rust: ['fn', 'let', 'mut', 'pub', 'struct', 'enum', 'impl', 'trait', 'use', 'return', 'if', 'else', 'match', 'for', 'while', 'loop', 'async', 'await'],
  go: ['func', 'var', 'const', 'type', 'struct', 'interface', 'return', 'if', 'else', 'for', 'range', 'switch', 'case', 'package', 'import'],
};

const AMP = '\u0026';

function escapeHtmlText(t) {
  return (
    t
      .replace(/&/g, AMP + 'amp;')
      .replace(/</g, AMP + 'lt;')
      .replace(/>/g, AMP + 'gt;')
  );
}

// Single-pass tokenizer. The previous implementation ran comment, string,
// number, and keyword regexes SEQUENTIALLY over the escaped text, so later
// passes matched the quotes inside the span attributes that earlier passes
// had injected — corrupting the markup (probed: a trailing comment turned
// the highlighter's own `style="..."` into broken `style=<span ...>` tags
// and attacker text could escape its span). Tokenizing in ONE pass means
// injected markup is only ever produced from already-escaped text and no
// pass ever re-scans another pass's output.
function highlightSyntax(code, language) {
  const lang = language?.toLowerCase() || '';
  const kwSet = new Set(KEYWORDS[lang] || KEYWORDS.javascript);

  const out = [];
  let i = 0;
  const n = code.length;

  const span = (color, t) =>
    '<span style="color: ' + color + '">' + escapeHtmlText(t) + '</span>';
  const plain = (t) => {
    if (t) out.push(escapeHtmlText(t));
  };

  while (i < n) {
    const ch = code[i];

    // Line comments: // ... and # ...
    if ((ch === '/' && code[i + 1] === '/') || ch === '#') {
      let j = code.indexOf('\n', i);
      if (j === -1) j = n;
      out.push(span(COLORS.comment, code.slice(i, j)));
      i = j;
      continue;
    }

    // Block comments: /* ... */
    if (ch === '/' && code[i + 1] === '*') {
      let j = code.indexOf('*/', i + 2);
      j = j === -1 ? n : j + 2;
      out.push(span(COLORS.comment, code.slice(i, j)));
      i = j;
      continue;
    }

    // String literals with backslash escapes ('...' "..." `...`)
    if (ch === "'" || ch === '"' || ch === '`') {
      let j = i + 1;
      while (j < n) {
        if (code[j] === '\\') {
          j += 2;
          continue;
        }
        if (code[j] === ch) {
          j++;
          break;
        }
        j++;
      }
      out.push(span(COLORS.string, code.slice(i, j)));
      i = j;
      continue;
    }

    // Numbers
    if (ch >= '0' && ch <= '9') {
      let j = i;
      while (j < n && ((code[j] >= '0' && code[j] <= '9') || code[j] === '.')) j++;
      const tok = code.slice(i, j);
      if (/^\d+\.?\d*$/.test(tok)) out.push(span(COLORS.number, tok));
      else plain(tok);
      i = j;
      continue;
    }

    // Words: keywords or plain identifiers
    if (/[A-Za-z_]/.test(ch)) {
      let j = i;
      while (j < n && /[A-Za-z0-9_]/.test(code[j])) j++;
      const tok = code.slice(i, j);
      if (kwSet.has(tok)) out.push(span(COLORS.keyword, tok));
      else plain(tok);
      i = j;
      continue;
    }

    // Runs of punctuation/whitespace
    let j = i;
    while (
      j < n &&
      !/[A-Za-z0-9_]/.test(code[j]) &&
      code[j] !== '/' &&
      code[j] !== '#' &&
      code[j] !== "'" &&
      code[j] !== '"' &&
      code[j] !== '`'
    ) {
      j++;
    }
    plain(code.slice(i, j));
    i = j;
  }

  return out.join('');
}
