import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../../utils/cn.js';
const statusConfig = {
    idle: { label: 'Ready', color: 'success', icon: '●' },
    generating: { label: 'Generating', color: 'warning', icon: '◉' },
    streaming: { label: 'Streaming', color: 'info', icon: '◉' },
    error: { label: 'Error', color: 'error', icon: '✕' },
    'rate-limited': { label: 'Rate Limited', color: 'warning', icon: '◉' },
};
export const AIStatus = ({ status, model, errorMessage, retryAfter, className, }) => {
    const config = statusConfig[status];
    return (_jsxs("div", { className: cn('cn-ai-status', `cn-ai-status-${config.color}`, className), role: "status", "aria-live": "polite", children: [_jsx("span", { className: cn('cn-ai-status-dot', status === 'generating' || status === 'streaming' ? 'cn-ai-status-pulse' : ''), children: config.icon }), _jsx("span", { className: "cn-ai-status-label", children: config.label }), model && _jsx("span", { className: "cn-ai-status-model", children: model }), status === 'error' && errorMessage && (_jsx("span", { className: "cn-ai-status-error", children: errorMessage })), status === 'rate-limited' && retryAfter && (_jsxs("span", { className: "cn-ai-status-retry", children: ["Retry in ", retryAfter, "s"] }))] }));
};
//# sourceMappingURL=AIStatus.js.map