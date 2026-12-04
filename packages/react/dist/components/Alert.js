import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from 'react';
export const Alert = ({ variant = 'info', title, children, dismissible = true, onClose, className = '', ...props }) => {
    const [visible, setVisible] = React.useState(true);
    const handleClose = () => {
        setVisible(false);
        onClose?.();
    };
    if (!visible)
        return null;
    const icons = {
        success: _jsx("polyline", { points: "20 6 9 17 4 12" }),
        error: (_jsxs(_Fragment, { children: [_jsx("circle", { cx: "12", cy: "12", r: "10" }), _jsx("line", { x1: "15", y1: "9", x2: "9", y2: "15" }), _jsx("line", { x1: "9", y1: "9", x2: "15", y2: "15" })] })),
        warning: (_jsxs(_Fragment, { children: [_jsx("path", { d: "M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" }), _jsx("line", { x1: "12", y1: "9", x2: "12", y2: "13" }), _jsx("line", { x1: "12", y1: "17", x2: "12.01", y2: "17" })] })),
        info: (_jsxs(_Fragment, { children: [_jsx("circle", { cx: "12", cy: "12", r: "10" }), _jsx("line", { x1: "12", y1: "16", x2: "12", y2: "12" }), _jsx("line", { x1: "12", y1: "8", x2: "12.01", y2: "8" })] })),
    };
    return (_jsxs("div", { className: `cn-alert cn-alert-${variant} ${className}`.trim(), role: "alert", ...props, children: [_jsx("div", { className: "cn-alert-icon", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", children: icons[variant] }) }), _jsxs("div", { className: "cn-alert-content", children: [title && _jsx("div", { className: "cn-alert-title", children: title }), _jsx("div", { className: "cn-alert-message", children: children })] }), dismissible && (_jsx("button", { className: "cn-alert-close", onClick: handleClose, "aria-label": "Close", children: _jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", width: "16", height: "16", children: [_jsx("line", { x1: "18", y1: "6", x2: "6", y2: "18" }), _jsx("line", { x1: "6", y1: "6", x2: "18", y2: "18" })] }) }))] }));
};
Alert.displayName = 'Alert';
export default Alert;
//# sourceMappingURL=Alert.js.map