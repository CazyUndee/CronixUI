import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { cn } from '../../utils/cn.js';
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
export const CodeBlock = ({ code = '', language = 'text', showLineNumbers = false, maxHeight = 400, filename, className, }) => {
    const [copied, setCopied] = useState(false);
    const [copyFailed, setCopyFailed] = useState(false);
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
    return (_jsxs("div", { className: cn('cn-code-block', className), children: [_jsxs("div", { className: "cn-code-header", children: [_jsxs("div", { className: "cn-code-lang", children: [filename && _jsx("span", { className: "cn-code-filename", children: filename }), _jsx("span", { className: "cn-code-language", children: language })] }), _jsx("button", { type: "button", className: "cn-code-copy", onClick: handleCopy, "aria-label": copied ? 'Copied' : copyFailed ? 'Copy failed' : 'Copy code', children: copied ? '✓ Copied' : copyFailed ? '✕ Copy failed' : '📋 Copy' })] }), _jsx("pre", { className: "cn-code-pre", style: { maxHeight }, children: _jsx("code", { className: "cn-code-content", children: showLineNumbers
                        ? lines.map((line, i) => (_jsxs("div", { className: "cn-code-line", children: [_jsx("span", { className: "cn-code-line-number", children: i + 1 }), _jsx("span", { className: "cn-code-line-text", children: line })] }, i)))
                        : code }) })] }));
};
//# sourceMappingURL=CodeBlock.js.map