import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../../utils/cn.js';
export const TypingIndicator = ({ show = true, label = 'Thinking', className, }) => {
    if (!show)
        return null;
    return (_jsxs("div", { className: cn('cn-typing-indicator', className), role: "status", "aria-label": label, children: [_jsxs("div", { className: "cn-typing-dots", children: [_jsx("span", { className: "cn-typing-dot", style: { animationDelay: '0ms' } }), _jsx("span", { className: "cn-typing-dot", style: { animationDelay: '150ms' } }), _jsx("span", { className: "cn-typing-dot", style: { animationDelay: '300ms' } })] }), _jsx("span", { className: "cn-typing-label", children: label })] }));
};
//# sourceMappingURL=TypingIndicator.js.map