"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Modal = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const scrollLock_1 = require("./scrollLock");
exports.Modal = Object.assign(({ isOpen = false, onClose, size = 'md', children, className = '', ...props }) => {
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
            (0, scrollLock_1.acquireScrollLock)();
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
            (0, scrollLock_1.releaseScrollLock)();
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
    return ((0, jsx_runtime_1.jsx)("div", { className: `cn-modal-backdrop cn-modal-open ${className}`.trim(), onClick: (e) => e.target === e.currentTarget && onClose?.(), role: "dialog", "aria-modal": "true", onKeyDown: handleKeyDown, ...props, children: (0, jsx_runtime_1.jsx)("div", { className: `cn-modal ${sizeClass}`.trim(), ref: modalRef, children: children }) }));
}, {
    Header: ({ children, onClose, className = '', ...props }) => ((0, jsx_runtime_1.jsxs)("div", { className: `cn-modal-header ${className}`.trim(), ...props, children: [(0, jsx_runtime_1.jsx)("div", { className: "cn-modal-title", children: children }), onClose && ((0, jsx_runtime_1.jsx)("button", { className: "cn-modal-close", onClick: onClose, "aria-label": "Close", children: (0, jsx_runtime_1.jsxs)("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", children: [(0, jsx_runtime_1.jsx)("line", { x1: "18", y1: "6", x2: "6", y2: "18" }), (0, jsx_runtime_1.jsx)("line", { x1: "6", y1: "6", x2: "18", y2: "18" })] }) }))] })),
    Body: ({ children, className = '', ...props }) => ((0, jsx_runtime_1.jsx)("div", { className: `cn-modal-body ${className}`.trim(), ...props, children: children })),
    Footer: ({ children, className = '', ...props }) => ((0, jsx_runtime_1.jsx)("div", { className: `cn-modal-footer ${className}`.trim(), ...props, children: children })),
});
exports.Modal.displayName = 'Modal';
exports.Modal.Header.displayName = 'Modal.Header';
exports.Modal.Body.displayName = 'Modal.Body';
exports.Modal.Footer.displayName = 'Modal.Footer';
exports.default = exports.Modal;
//# sourceMappingURL=Modal.js.map