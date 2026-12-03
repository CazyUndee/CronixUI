"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CodeBlock = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const cn_1 = require("../../utils/cn");
/** Copy text to the clipboard, falling back to the deprecated execCommand
 *  path when the async Clipboard API is unavailable (insecure context,
 *  permission denied, old browsers, jsdom). Never throws: failures resolve
 *  to false so callers can surface an error state instead of an unhandled
 *  promise rejection. */
async function copyToClipboard(text) {
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return true;
        }
    }
    catch {
        // fall through to the legacy path
    }
    try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        try {
            textarea.select();
            return document.execCommand('copy');
        }
        finally {
            textarea.remove();
        }
    }
    catch {
        return false;
    }
}
const CodeBlock = ({ code = '', language = 'text', showLineNumbers = false, maxHeight = 400, filename, className, }) => {
    const [copied, setCopied] = (0, react_1.useState)(false);
    const [copyFailed, setCopyFailed] = (0, react_1.useState)(false);
    const handleCopy = async () => {
        const ok = await copyToClipboard(code);
        if (ok) {
            setCopyFailed(false);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
        else {
            // Fail visibly instead of silently doing nothing (or rejecting).
            setCopied(false);
            setCopyFailed(true);
            setTimeout(() => setCopyFailed(false), 2000);
        }
    };
    const lines = code.split('\n');
    return ((0, jsx_runtime_1.jsxs)("div", { className: (0, cn_1.cn)('cn-code-block', className), children: [(0, jsx_runtime_1.jsxs)("div", { className: "cn-code-header", children: [(0, jsx_runtime_1.jsxs)("div", { className: "cn-code-lang", children: [filename && (0, jsx_runtime_1.jsx)("span", { className: "cn-code-filename", children: filename }), (0, jsx_runtime_1.jsx)("span", { className: "cn-code-language", children: language })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", className: "cn-code-copy", onClick: handleCopy, "aria-label": copied ? 'Copied' : copyFailed ? 'Copy failed' : 'Copy code', children: copied ? '✓ Copied' : copyFailed ? '✕ Copy failed' : '📋 Copy' })] }), (0, jsx_runtime_1.jsx)("pre", { className: "cn-code-pre", style: { maxHeight }, children: (0, jsx_runtime_1.jsx)("code", { className: "cn-code-content", children: showLineNumbers
                        ? lines.map((line, i) => ((0, jsx_runtime_1.jsxs)("div", { className: "cn-code-line", children: [(0, jsx_runtime_1.jsx)("span", { className: "cn-code-line-number", children: i + 1 }), (0, jsx_runtime_1.jsx)("span", { className: "cn-code-line-text", children: line })] }, i)))
                        : code }) })] }));
};
exports.CodeBlock = CodeBlock;
//# sourceMappingURL=CodeBlock.js.map