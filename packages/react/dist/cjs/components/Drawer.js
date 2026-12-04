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
exports.Drawer = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const react_dom_1 = require("react-dom");
const scrollLock_1 = require("./scrollLock");
const Drawer = ({ isOpen, onClose, title, children, side = 'right', size = 'md', }) => {
    const drawerRef = React.useRef(null);
    const previousFocusRef = React.useRef(null);
    React.useEffect(() => {
        if (isOpen) {
            previousFocusRef.current = document.activeElement;
            (0, scrollLock_1.acquireScrollLock)();
            requestAnimationFrame(() => {
                if (drawerRef.current) {
                    const focusable = drawerRef.current.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
                    focusable?.focus();
                }
            });
        }
        return () => {
            (0, scrollLock_1.releaseScrollLock)();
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
    return (0, react_dom_1.createPortal)((0, jsx_runtime_1.jsx)("div", { className: "cn-drawer-overlay", onClick: onClose, children: (0, jsx_runtime_1.jsxs)("div", { ref: drawerRef, className: `cn-drawer cn-drawer-${side} cn-drawer-${size}`, onClick: (e) => e.stopPropagation(), role: "dialog", "aria-modal": "true", "aria-label": title || 'Drawer', onKeyDown: handleKeyDown, children: [title && ((0, jsx_runtime_1.jsxs)("div", { className: "cn-drawer-header", children: [(0, jsx_runtime_1.jsx)("h3", { className: "cn-drawer-title", children: title }), (0, jsx_runtime_1.jsx)("button", { className: "cn-drawer-close", onClick: onClose, "aria-label": "Close", children: "\u00D7" })] })), (0, jsx_runtime_1.jsx)("div", { className: "cn-drawer-body", children: children })] }) }), document.body);
};
exports.Drawer = Drawer;
exports.Drawer.displayName = 'Drawer';
exports.default = exports.Drawer;
//# sourceMappingURL=Drawer.js.map