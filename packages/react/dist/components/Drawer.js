import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from 'react';
import { createPortal } from 'react-dom';
import { acquireScrollLock, releaseScrollLock } from './scrollLock.js';
export const Drawer = ({ isOpen, onClose, title, children, side = 'right', size = 'md', }) => {
    const drawerRef = React.useRef(null);
    const previousFocusRef = React.useRef(null);
    React.useEffect(() => {
        if (isOpen) {
            previousFocusRef.current = document.activeElement;
            acquireScrollLock();
            requestAnimationFrame(() => {
                if (drawerRef.current) {
                    const focusable = drawerRef.current.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
                    focusable?.focus();
                }
            });
        }
        return () => {
            releaseScrollLock();
            previousFocusRef.current?.focus();
        };
    }, [isOpen]);
    const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
            onClose();
            return;
        }
        if (e.key !== 'Tab' || !drawerRef.current)
            return;
        const focusableElements = drawerRef.current.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        if (e.shiftKey && document.activeElement === firstElement) {
            e.preventDefault();
            lastElement?.focus();
        }
        else if (!e.shiftKey && document.activeElement === lastElement) {
            e.preventDefault();
            firstElement?.focus();
        }
    };
    if (!isOpen)
        return null;
    return createPortal(_jsx("div", { className: "cn-drawer-overlay", onClick: onClose, children: _jsxs("div", { ref: drawerRef, className: `cn-drawer cn-drawer-${side} cn-drawer-${size}`, onClick: (e) => e.stopPropagation(), role: "dialog", "aria-modal": "true", "aria-label": title || 'Drawer', onKeyDown: handleKeyDown, children: [title && (_jsxs("div", { className: "cn-drawer-header", children: [_jsx("h3", { className: "cn-drawer-title", children: title }), _jsx("button", { className: "cn-drawer-close", onClick: onClose, "aria-label": "Close", children: "\u00D7" })] })), _jsx("div", { className: "cn-drawer-body", children: children })] }) }), document.body);
};
Drawer.displayName = 'Drawer';
export default Drawer;
//# sourceMappingURL=Drawer.js.map