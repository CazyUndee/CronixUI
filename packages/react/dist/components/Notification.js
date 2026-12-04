import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from 'react';
export const Notification = ({ isOpen, onClose, variant = 'info', title, message, duration = 5000, }) => {
    React.useEffect(() => {
        if (isOpen && duration > 0) {
            const timer = setTimeout(onClose, duration);
            return () => clearTimeout(timer);
        }
    }, [isOpen, duration, onClose]);
    if (!isOpen)
        return null;
    return (_jsxs("div", { className: `cn-notification cn-notification-${variant}`, role: "alert", children: [_jsxs("div", { className: "cn-notification-content", children: [title && _jsx("div", { className: "cn-notification-title", children: title }), _jsx("div", { className: "cn-notification-message", children: message })] }), _jsx("button", { className: "cn-notification-close", onClick: onClose, children: "\u00D7" })] }));
};
Notification.displayName = 'Notification';
export default Notification;
//# sourceMappingURL=Notification.js.map