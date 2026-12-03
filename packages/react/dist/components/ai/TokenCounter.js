import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../../utils/cn.js';
export const TokenCounter = ({ promptTokens = 0, completionTokens = 0, totalTokens, maxTokens, showBreakdown = true, className, }) => {
    const total = totalTokens ?? promptTokens + completionTokens;
    const percentage = maxTokens ? Math.min((total / maxTokens) * 100, 100) : null;
    return (_jsxs("div", { className: cn('cn-token-counter', className), "aria-label": `${total} tokens used`, children: [percentage !== null && (_jsx("div", { className: "cn-token-bar", children: _jsx("div", { className: cn('cn-token-bar-fill', percentage > 80 && 'cn-token-bar-warning', percentage > 95 && 'cn-token-bar-danger'), style: { width: `${percentage}%` } }) })), _jsxs("div", { className: "cn-token-info", children: [_jsxs("span", { className: "cn-token-total", children: [total.toLocaleString(), " tokens"] }), showBreakdown && (_jsxs("span", { className: "cn-token-breakdown", children: ["(", promptTokens.toLocaleString(), " prompt + ", completionTokens.toLocaleString(), " completion)"] })), maxTokens && (_jsxs("span", { className: "cn-token-limit", children: ["/ ", maxTokens.toLocaleString()] }))] })] }));
};
//# sourceMappingURL=TokenCounter.js.map