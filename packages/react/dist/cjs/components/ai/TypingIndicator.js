"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TypingIndicator = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const cn_1 = require("../../utils/cn");
const TypingIndicator = ({ show = true, label = 'Thinking', className, }) => {
    if (!show)
        return null;
    return ((0, jsx_runtime_1.jsxs)("div", { className: (0, cn_1.cn)('cn-typing-indicator', className), role: "status", "aria-label": label, children: [(0, jsx_runtime_1.jsxs)("div", { className: "cn-typing-dots", children: [(0, jsx_runtime_1.jsx)("span", { className: "cn-typing-dot", style: { animationDelay: '0ms' } }), (0, jsx_runtime_1.jsx)("span", { className: "cn-typing-dot", style: { animationDelay: '150ms' } }), (0, jsx_runtime_1.jsx)("span", { className: "cn-typing-dot", style: { animationDelay: '300ms' } })] }), (0, jsx_runtime_1.jsx)("span", { className: "cn-typing-label", children: label })] }));
};
exports.TypingIndicator = TypingIndicator;
//# sourceMappingURL=TypingIndicator.js.map