"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIStatus = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const cn_1 = require("../../utils/cn");
const statusConfig = {
    idle: { label: 'Ready', color: 'success', icon: '●' },
    generating: { label: 'Generating', color: 'warning', icon: '◉' },
    streaming: { label: 'Streaming', color: 'info', icon: '◉' },
    error: { label: 'Error', color: 'error', icon: '✕' },
    'rate-limited': { label: 'Rate Limited', color: 'warning', icon: '◉' },
};
const AIStatus = ({ status, model, errorMessage, retryAfter, className, }) => {
    const config = statusConfig[status];
    return ((0, jsx_runtime_1.jsxs)("div", { className: (0, cn_1.cn)('cn-ai-status', `cn-ai-status-${config.color}`, className), role: "status", "aria-live": "polite", children: [(0, jsx_runtime_1.jsx)("span", { className: (0, cn_1.cn)('cn-ai-status-dot', status === 'generating' || status === 'streaming' ? 'cn-ai-status-pulse' : ''), children: config.icon }), (0, jsx_runtime_1.jsx)("span", { className: "cn-ai-status-label", children: config.label }), model && (0, jsx_runtime_1.jsx)("span", { className: "cn-ai-status-model", children: model }), status === 'error' && errorMessage && ((0, jsx_runtime_1.jsx)("span", { className: "cn-ai-status-error", children: errorMessage })), status === 'rate-limited' && retryAfter && ((0, jsx_runtime_1.jsxs)("span", { className: "cn-ai-status-retry", children: ["Retry in ", retryAfter, "s"] }))] }));
};
exports.AIStatus = AIStatus;
//# sourceMappingURL=AIStatus.js.map