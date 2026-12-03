"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenCounter = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const cn_1 = require("../../utils/cn");
const TokenCounter = ({ promptTokens = 0, completionTokens = 0, totalTokens, maxTokens, showBreakdown = true, className, }) => {
    const total = totalTokens ?? promptTokens + completionTokens;
    const percentage = maxTokens ? Math.min((total / maxTokens) * 100, 100) : null;
    return ((0, jsx_runtime_1.jsxs)("div", { className: (0, cn_1.cn)('cn-token-counter', className), "aria-label": `${total} tokens used`, children: [percentage !== null && ((0, jsx_runtime_1.jsx)("div", { className: "cn-token-bar", children: (0, jsx_runtime_1.jsx)("div", { className: (0, cn_1.cn)('cn-token-bar-fill', percentage > 80 && 'cn-token-bar-warning', percentage > 95 && 'cn-token-bar-danger'), style: { width: `${percentage}%` } }) })), (0, jsx_runtime_1.jsxs)("div", { className: "cn-token-info", children: [(0, jsx_runtime_1.jsxs)("span", { className: "cn-token-total", children: [total.toLocaleString(), " tokens"] }), showBreakdown && ((0, jsx_runtime_1.jsxs)("span", { className: "cn-token-breakdown", children: ["(", promptTokens.toLocaleString(), " prompt + ", completionTokens.toLocaleString(), " completion)"] })), maxTokens && ((0, jsx_runtime_1.jsxs)("span", { className: "cn-token-limit", children: ["/ ", maxTokens.toLocaleString()] }))] })] }));
};
exports.TokenCounter = TokenCounter;
//# sourceMappingURL=TokenCounter.js.map