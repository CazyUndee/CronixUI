import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { cn } from '../../utils/cn.js';
export const CopyButton = ({ text, label = 'Copy', copiedLabel = 'Copied!', showIcon = true, timeout = 2000, className, }) => {
    const [copied, setCopied] = useState(false);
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
    return (_jsxs("button", { type: "button", className: cn('cn-copy-button', copied && 'cn-copy-button-copied', className), onClick: handleCopy, "aria-label": copied ? copiedLabel : label, children: [showIcon && _jsx("span", { className: "cn-copy-icon", children: copied ? '✓' : '📋' }), _jsx("span", { className: "cn-copy-text", children: copied ? copiedLabel : label })] }));
};
//# sourceMappingURL=CopyButton.js.map