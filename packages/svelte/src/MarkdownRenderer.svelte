<script>
  /** @type {string} */
  export let content = '';

  // HTML entities built with \u escapes so this source file itself contains no
  // literal entity text that authoring tools might re-interpret.
  const AMP = '\u0026';            // &
  const ENT_AMP = AMP + 'amp;';    // &
  const ENT_LT = AMP + 'lt;';     // <
  const ENT_GT = AMP + 'gt;';     // >
  const ENT_QUOT = AMP + 'quot;'; // "
  const ENT_SQUOT = AMP + '#039;';// '

  function escapeHtml(text) {
    return text
      .replace(/&/g, ENT_AMP)
      .replace(/</g, ENT_LT)
      .replace(/>/g, ENT_GT)
      .replace(/"/g, ENT_QUOT)
      .replace(/'/g, ENT_SQUOT);
  }

  /** Allow only http(s) and mailto URLs, plus same-origin relative paths.
   *  Blocks javascript:, data:, vbscript:, file:, and protocol-relative URLs.
   *  The url arrives already HTML-escaped, so reverse the entities we emit
   *  before scheme-checking, then re-escape the allowed result. */
  function safeUrl(url) {
    const decoded = url
      .replace(new RegExp(ENT_AMP, 'g'), AMP)
      .replace(new RegExp(ENT_QUOT, 'g'), '"')
      .replace(new RegExp(ENT_SQUOT, 'g'), "'");
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(decoded)) {
      return /^(https?|mailto):/i.test(decoded) ? decoded : null;
    }
    return decoded.startsWith('//') ? null : decoded;
  }

  // Markdown image syntax, before links (link regex would eat image syntax).
  const IMAGE_RE = /!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^")\n]*")?\)/g;

  // Simple markdown parser (no external deps). Input is fully escaped first,
  // so every transform below works on inert text and only emits known-safe markup.
  function parseMarkdown(text) {
    let html = escapeHtml(text);

    // Code blocks
    html = html.replace(/```(\w+)?\n([\s\S]*?)```/g, (_, lang, code) => {
      const language = lang || 'text';
      return `<pre class="cn-md-code-block"><div class="cn-md-code-lang">${language}</div><code>${code.trim()}</code></pre>`;
    });

    // Images
    html = html.replace(IMAGE_RE, (_, alt, src) => {
      const url = safeUrl(src);
      return url
        ? `<img class="cn-md-image" src="${escapeHtml(url)}" alt="${alt}" />`
        : '';
    });

    // Links — href passes the safeUrl gate; unsafe links degrade to plain text.
    html = html.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^")\n]*")?\)/g, (_, linkText, href) => {
      const url = safeUrl(href);
      return url
        ? `<a class="cn-md-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${linkText}</a>`
        : `<span>${linkText}</span>`;
    });

    // Inline code
    html = html.replace(/`([^`]+)`/g, '<code class="cn-md-inline-code">$1</code>');

    // Headers
    html = html.replace(/^### (.+)$/gm, '<h3 class="cn-md-h3">$1</h3>');
    html = html.replace(/^## (.+)$/gm, '<h2 class="cn-md-h2">$1</h2>');
    html = html.replace(/^# (.+)$/gm, '<h1 class="cn-md-h1">$1</h1>');

    // Bold and italic
    html = html.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');

    // Blockquotes
    html = html.replace(/^> (.+)$/gm, '<blockquote class="cn-md-blockquote">$1</blockquote>');

    // Unordered lists
    html = html.replace(/^[\-\*] (.+)$/gm, '<li class="cn-md-list-item">$1</li>');
    html = html.replace(/((?:<li class="cn-md-list-item">.*<\/li>\n?)+)/g, '<ul class="cn-md-list">$1</ul>');

    // Ordered lists
    html = html.replace(/^\d+\. (.+)$/gm, '<li class="cn-md-list-item-ordered">$1</li>');
    html = html.replace(/((?:<li class="cn-md-list-item-ordered">.*<\/li>\n?)+)/g, '<ol class="cn-md-list-ordered">$1</ol>');

    // Tables
    html = html.replace(/\|(.+)\|\n\|[-| ]+\|\n((?:\|.+\|\n?)+)/g, (_, header, rows) => {
      const headers = header.split('|').filter(Boolean).map(h => `<th class="cn-md-table-th">${h.trim()}</th>`).join('');
      const rowsHtml = rows.trim().split('\n').map(row => {
        const cells = row.split('|').filter(Boolean).map(c => `<td class="cn-md-table-td">${c.trim()}</td>`).join('');
        return `<tr>${cells}</tr>`;
      }).join('');
      return `<table class="cn-md-table"><thead><tr>${headers}</tr></thead><tbody>${rowsHtml}</tbody></table>`;
    });

    // Horizontal rule
    html = html.replace(/^---$/gm, '<hr class="cn-md-hr" />');

    // Paragraphs (lines that aren't already wrapped)
    html = html.replace(/^(?!<[a-z/])((?!^$).+)$/gm, '<p class="cn-md-paragraph">$1</p>');

    return html;
  }

  $: html = parseMarkdown(content);
</script>

<div class="cn-markdown-renderer">
  {@html html}
</div>

<style>
  .cn-markdown-renderer { line-height: 1.6; }
  :global(.cn-md-h1) { font-size: 1.5em; margin: 0.5em 0; font-weight: 600; }
  :global(.cn-md-h2) { font-size: 1.3em; margin: 0.5em 0; font-weight: 600; }
  :global(.cn-md-h3) { font-size: 1.1em; margin: 0.5em 0; font-weight: 600; }
  :global(.cn-md-inline-code) { background: var(--cn-surface-2); padding: 2px 6px; border-radius: var(--cn-radius); font-family: monospace; font-size: 0.9em; }
  :global(.cn-md-code-block) { background: var(--cn-code-bg, #1e1e1e); border-radius: var(--cn-radius); overflow: auto; margin: 1em 0; padding: 12px; font-family: monospace; font-size: 13px; }
  :global(.cn-md-blockquote) { border-left: 3px solid var(--cn-primary); padding-left: 12px; margin: 0.5em 0; color: var(--cn-text-muted); }
  :global(.cn-md-link) { color: var(--cn-primary); text-decoration: underline; }
  :global(.cn-md-list), :global(.cn-md-list-ordered) { padding-left: 1.5em; margin: 0.5em 0; }
  :global(.cn-md-list-item), :global(.cn-md-list-item-ordered) { margin: 0.25em 0; }
  :global(.cn-md-paragraph) { margin: 0.5em 0; }
  :global(.cn-md-hr) { border: none; border-top: 1px solid var(--cn-border); margin: 1em 0; }
</style>
