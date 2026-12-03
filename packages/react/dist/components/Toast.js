import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from 'react';
const ToastItem = ({ toast, onRemove }) => {
    const [isLeaving, setIsLeaving] = React.useState(false);
    React.useEffect(() => {
        if (toast.duration && toast.duration > 0) {
            const timer = setTimeout(() => handleRemove(toast.id), toast.duration);
            return () => clearTimeout(timer);
        }
    }, [toast.id, toast.duration]);
    const handleRemove = (id) => {
        setIsLeaving(true);
        setTimeout(() => onRemove(id), 200);
    };
    const icons = {
        success: _jsx("polyline", { points: "20 6 9 17 4 12" }),
        error: (_jsxs(_Fragment, { children: [_jsx("circle", { cx: "12", cy: "12", r: "10" }), _jsx("line", { x1: "15", y1: "9", x2: "9", y2: "15" }), _jsx("line", { x1: "9", y1: "9", x2: "15", y2: "15" })] })),
        warning: (_jsxs(_Fragment, { children: [_jsx("path", { d: "M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" }), _jsx("line", { x1: "12", y1: "9", x2: "12", y2: "13" }), _jsx("line", { x1: "12", y1: "17", x2: "12.01", y2: "17" })] })),
        info: (_jsxs(_Fragment, { children: [_jsx("circle", { cx: "12", cy: "12", r: "10" }), _jsx("line", { x1: "12", y1: "16", x2: "12", y2: "12" }), _jsx("line", { x1: "12", y1: "8", x2: "12.01", y2: "8" })] })),
    };
    return (_jsxs("div", { className: `cn-toast cn-toast-${toast.type} ${isLeaving ? 'cn-toast-leaving' : ''}`.trim(), role: "alert", children: [_jsx("div", { className: "cn-alert-icon", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", children: icons[toast.type || 'info'] }) }), _jsxs("div", { className: "cn-alert-content", children: [toast.title && _jsx("div", { className: "cn-alert-title", children: toast.title }), toast.message && _jsx("div", { className: "cn-alert-message", children: toast.message })] }), toast.closable && (_jsx("button", { className: "cn-alert-close", onClick: () => handleRemove(toast.id), "aria-label": "Close", children: _jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", width: "16", height: "16", children: [_jsx("line", { x1: "18", y1: "6", x2: "6", y2: "18" }), _jsx("line", { x1: "6", y1: "6", x2: "18", y2: "18" })] }) }))] }));
};
export const Toast = ({ toasts = [], onRemove }) => {
    return (_jsx("div", { className: "cn-toast-container", children: toasts.map((toast) => (_jsx(ToastItem, { toast: toast, onRemove: onRemove }, toast.id))) }));
};
Toast.displayName = 'Toast';
export function useToast() {
    const [toasts, setToasts] = React.useState([]);
    const idRef = React.useRef(0);
    const addToast = (options) => {
        if (options == null || typeof options !== 'object' || Array.isArray(options)) {
            // Vanilla-core parity (cycle 1): a bare string/undefined must not
            // silently render an empty bubble (probed: show('text') produced
            // a message-less toast). Fail actionable instead.
            throw new TypeError('CronixUI toast.show: options object required, got ' +
                (Array.isArray(options) ? 'array' : typeof options));
        }
        const id = ++idRef.current;
        const toast = { id, duration: 4000, closable: true, type: 'info', ...options };
        setToasts((prev) => [...prev, toast]);
        return id;
    };
    const removeToast = (id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    };
    const toast = {
        success: (message, title) => addToast({ message, title, type: 'success' }),
        error: (message, title) => addToast({ message, title, type: 'error' }),
        warning: (message, title) => addToast({ message, title, type: 'warning' }),
        info: (message, title) => addToast({ message, title, type: 'info' }),
        show: addToast,
        remove: removeToast,
    };
    return { toasts, toast, removeToast };
}
export default Toast;
const ToastContext = React.createContext(null);
export const CronixUIToastProvider = ({ maxVisible = 4, children, }) => {
    const [toasts, setToasts] = React.useState([]);
    const idRef = React.useRef(0);
    // Keep the cap stable per call site without re-subscribing effects:
    // validate once at mount semantics identical to useToast's local queue.
    const max = Number.isFinite(maxVisible) && maxVisible > 0
        ? Math.floor(maxVisible)
        : 4;
    const addToast = (options) => {
        if (options == null || typeof options !== 'object' || Array.isArray(options)) {
            // Vanilla-core parity (cycle 1): a bare string/undefined must not
            // silently render an empty bubble (probed: show('text') produced
            // a message-less toast). Fail actionable instead.
            throw new TypeError('CronixUI toast.show: options object required, got ' +
                (Array.isArray(options) ? 'array' : typeof options));
        }
        const id = ++idRef.current;
        const toast = { id, duration: 4000, closable: true, type: 'info', ...options };
        setToasts((prev) => {
            const next = [...prev, toast];
            // Stack cap (vanilla-core parity): cull the OLDEST beyond the cap.
            return next.length > max ? next.slice(next.length - max) : next;
        });
        return id;
    };
    const removeToast = (id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    };
    const toast = {
        success: (message, title) => addToast({ message, title, type: 'success' }),
        error: (message, title) => addToast({ message, title, type: 'error' }),
        warning: (message, title) => addToast({ message, title, type: 'warning' }),
        info: (message, title) => addToast({ message, title, type: 'info' }),
        show: addToast,
        remove: removeToast,
    };
    const value = React.useMemo(() => ({ toasts, toast, removeToast, maxVisible: max }), 
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [toasts, max]);
    return (_jsxs(ToastContext.Provider, { value: value, children: [children, _jsx(Toast, { toasts: toasts, onRemove: removeToast })] }));
};
CronixUIToastProvider.displayName = 'CronixUIToastProvider';
/** useToast resolution order: app context first (single surface), then
 *  the local per-component queue (backwards-compatible standalone use). */
export function useAppToast() {
    const ctx = React.useContext(ToastContext);
    if (ctx)
        return ctx;
    // No provider: return a no-op surface so consumers can call
    // toast.success() without crashing (and can render <Toast toasts={ctx.toasts}>).
    return EMPTY_CONTEXT;
}
const EMPTY_CONTEXT = {
    toasts: [],
    toast: {
        success: () => -1,
        error: () => -1,
        warning: () => -1,
        info: () => -1,
        show: () => -1,
        remove: () => { },
    },
    removeToast: () => { },
};
//# sourceMappingURL=Toast.js.map