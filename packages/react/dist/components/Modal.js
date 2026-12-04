import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from 'react';
import { acquireScrollLock, releaseScrollLock } from './scrollLock.js';
export const Modal = Object.assign(({ isOpen = false, onClose, size = 'md', children, className = '', ...props }) => {
    const modalRef = React.useRef(null);
    const previousFocusRef = React.useRef(null);
    // Keep the latest onClose in a ref so the document keydown listener can
    // call it WITHOUT being an effect dependency — otherwise every render
    // with a fresh inline handler tears down and re-runs the whole effect,
    // briefly releasing the scroll lock and re-grabbing focus mid-interaction.
    const onCloseRef = React.useRef(onClose);
    React.useLayoutEffect(() => {
        onCloseRef.current = onClose;
    });
    React.useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === 'Escape' && onCloseRef.current) {
                onCloseRef.current();
            }
        };
        if (isOpen) {
            previousFocusRef.current = document.activeElement;
            document.addEventListener('keydown', handleEscape);
            acquireScrollLock();
            // Focus the first focusable element in the modal
            requestAnimationFrame(() => {
                if (modalRef.current) {
                    const focusable = modalRef.current.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
                    focusable?.focus();
                }
            });
        }
        return () => {
            document.removeEventListener('keydown', handleEscape);
            releaseScrollLock();
            // Restore focus when modal closes or unmounts
            previousFocusRef.current?.focus();
        };
    }, [isOpen]);
    const handleKeyDown = (e) => {
        if (e.key !== 'Tab' || !modalRef.current)
            return;
        const focusableElements = modalRef.current.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        if (e.shiftKey) {
            if (document.activeElement === firstElement) {
                e.preventDefault();
                lastElement?.focus();
            }
        }
        else {
            if (document.activeElement === lastElement) {
                e.preventDefault();
                firstElement?.focus();
            }
        }
    };
    if (!isOpen)
        return null;
    const sizeClass = size !== 'md' ? `cn-modal-${size}` : '';
    return (_jsx("div", { className: `cn-modal-backdrop cn-modal-open ${className}`.trim(), onClick: (e) => e.target === e.currentTarget && onClose?.(), role: "dialog", "aria-modal": "true", onKeyDown: handleKeyDown, ...props, children: _jsx("div", { className: `cn-modal ${sizeClass}`.trim(), ref: modalRef, children: children }) }));
}, {
    Header: ({ children, onClose, className = '', ...props }) => (_jsxs("div", { className: `cn-modal-header ${className}`.trim(), ...props, children: [_jsx("div", { className: "cn-modal-title", children: children }), onClose && (_jsx("button", { className: "cn-modal-close", onClick: onClose, "aria-label": "Close", children: _jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", children: [_jsx("line", { x1: "18", y1: "6", x2: "6", y2: "18" }), _jsx("line", { x1: "6", y1: "6", x2: "18", y2: "18" })] }) }))] })),
    Body: ({ children, className = '', ...props }) => (_jsx("div", { className: `cn-modal-body ${className}`.trim(), ...props, children: children })),
    Footer: ({ children, className = '', ...props }) => (_jsx("div", { className: `cn-modal-footer ${className}`.trim(), ...props, children: children })),
});
Modal.displayName = 'Modal';
Modal.Header.displayName = 'Modal.Header';
Modal.Body.displayName = 'Modal.Body';
Modal.Footer.displayName = 'Modal.Footer';
export default Modal;
//# sourceMappingURL=Modal.js.map