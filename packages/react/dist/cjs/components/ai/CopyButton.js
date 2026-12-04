"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CopyButton = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const cn_1 = require("../../utils/cn");
const CopyButton = ({ text, label = 'Copy', copiedLabel = 'Copied!', showIcon = true, timeout = 2000, className, }) => {
    const [copied, setCopied] = (0, react_1.useState)(false);
    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), timeout);
        }
        catch {
            try {
                // Fallback for older browsers / insecure contexts.
                const textarea = document.createElement('textarea');
                textarea.value = text;
                textarea.setAttribute('readonly', '');
                textarea.style.position = 'fixed';
                textarea.style.opacity = '0';
                document.body.appendChild(textarea);
                let ok;
                try {
                    textarea.select();
                    ok = document.execCommand('copy');
                }
                finally {
                    textarea.remove();
                }
                if (ok) {
                    setCopied(true);
                    setTimeout(() => setCopied(false), timeout);
                }
            }
            catch {
                // Clipboard unavailable — degrade without claiming success.
            }
        }
    };
    return ((0, jsx_runtime_1.jsxs)("button", { type: "button", className: (0, cn_1.cn)('cn-copy-button', copied && 'cn-copy-button-copied', className), onClick: handleCopy, "aria-label": copied ? copiedLabel : label, children: [showIcon && (0, jsx_runtime_1.jsx)("span", { className: "cn-copy-icon", children: copied ? '✓' : '📋' }), (0, jsx_runtime_1.jsx)("span", { className: "cn-copy-text", children: copied ? copiedLabel : label })] }));
};
exports.CopyButton = CopyButton;
//# sourceMappingURL=CopyButton.js.map