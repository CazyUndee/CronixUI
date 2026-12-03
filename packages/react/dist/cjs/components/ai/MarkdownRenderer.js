"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MarkdownRenderer = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const cn_1 = require("../../utils/cn");
// HTML entities built with \u escapes so this source file itself contains no
// literal entity text that authoring tools might re-interpret.
const AMP = '\u0026'; // &
const ENT_AMP = AMP + 'amp;'; // &
const ENT_LT = AMP + 'lt;'; // <
const ENT_GT = AMP + 'gt;'; // >
const ENT_QUOT = AMP + 'quot;'; // "
const ENT_SQUOT = AMP + '#039;'; // '
/** Escape all HTML-significant characters. Untrusted input is escaped BEFORE
 *  any markdown transform, so nothing the markdown parser doesn't explicitly
 *  generate can ever become a live tag or attribute. */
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
    // Relative URL: reject protocol-relative "//host" form.
    return decoded.startsWith('//') ? null : decoded;
}
// Markdown image syntax ![alt](src), optional quoted "title".
// Runs before the link pass, since the link regex would otherwise consume
// image syntax. Titles arrive entity-escaped, so match anything but ")"/newline.
const IMAGE_RE = /!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^")\n]*")?\)/g;
// Simple markdown parser (no external deps). Input is fully escaped first,
// so every transform below works on inert text and only emits known-safe markup.
function parseMarkdown(raw) {
    let html = escapeHtml(raw);
    // Code blocks ```...``` — content was escaped above; the language label is
    // a \w+ capture so it can never carry markup.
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
    html = html.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^")\n]*")?\)/g, (_, text, href) => {
        const url = safeUrl(href);
        return url
            ? `<a class="cn-md-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${text}</a>`
            : `<span>${text}</span>`;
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
        const headers = header.split('|').filter(Boolean).map((h) => `<th class="cn-md-table-th">${h.trim()}</th>`).join('');
        const rowsHtml = rows.trim().split('\n').map((row) => {
            const cells = row.split('|').filter(Boolean).map((c) => `<td class="cn-md-table-td">${c.trim()}</td>`).join('');
            return `<tr>${cells}</tr>`;
        }).join('');
        return `<table class="cn-md-table"><thead><tr>${headers}</tr></thead><tbody>${rowsHtml}</tbody></table>`;
    });
    // Horizontal rule
    html = html.replace(/^---$/gm, '<hr class="cn-md-hr" />');
    // Paragraphs (lines that aren't already wrapped)
    html = html.replace(/^(?!<[a-z/])((?!^$).+)$/gm, '<p class="cn-md-paragraph">$1</p>');
    // Line breaks
    html = html.replace(/\n\n/g, '\n');
    return html;
}
const MarkdownRenderer = ({ content = '', className, }) => {
    // JS consumers bypass TS types; missing content renders as empty text,
    // never as the string "undefined".
    const html = (0, react_1.useMemo)(() => parseMarkdown(typeof content === 'string' ? content : ''), [content]);
    return ((0, jsx_runtime_1.jsx)("div", { className: (0, cn_1.cn)('cn-markdown-renderer', className), role: "document", "aria-label": "Markdown content", dangerouslySetInnerHTML: { __html: html } }));
};
exports.MarkdownRenderer = MarkdownRenderer;
//# sourceMappingURL=MarkdownRenderer.js.map