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
exports.Dropdown = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
exports.Dropdown = Object.assign(({ trigger, children, className = '', ...props }) => {
    const [isOpen, setIsOpen] = React.useState(false);
    const dropdownRef = React.useRef(null);
    const toggle = () => setIsOpen((prev) => !prev);
    const close = () => setIsOpen(false);
    React.useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                close();
            }
        };
        const handleEscape = (e) => {
            if (e.key === 'Escape')
                close();
        };
        if (isOpen) {
            document.addEventListener('click', handleClickOutside);
            document.addEventListener('keydown', handleEscape);
        }
        return () => {
            document.removeEventListener('click', handleClickOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [isOpen]);
    return ((0, jsx_runtime_1.jsxs)("div", { ref: dropdownRef, className: `cn-dropdown ${isOpen ? 'cn-dropdown-open' : ''} ${className}`.trim(), ...props, children: [(0, jsx_runtime_1.jsx)("div", { className: "cn-dropdown-trigger", onClick: toggle, role: "button", "aria-haspopup": "true", "aria-expanded": isOpen, tabIndex: 0, onKeyDown: (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggle();
                    }
                }, children: trigger }), (0, jsx_runtime_1.jsx)("div", { className: "cn-dropdown-menu", role: "menu", onClick: close, onKeyDown: (e) => {
                    const items = Array.from(dropdownRef.current?.querySelectorAll('[role=menuitem]') || []);
                    const currentIdx = items.indexOf(document.activeElement);
                    let nextIdx = currentIdx;
                    switch (e.key) {
                        case 'ArrowDown':
                            e.preventDefault();
                            nextIdx = (currentIdx + 1) % items.length;
                            break;
                        case 'ArrowUp':
                            e.preventDefault();
                            nextIdx = (currentIdx - 1 + items.length) % items.length;
                            break;
                        case 'Home':
                            e.preventDefault();
                            nextIdx = 0;
                            break;
                        case 'End':
                            e.preventDefault();
                            nextIdx = items.length - 1;
                            break;
                        default:
                            return;
                    }
                    items[nextIdx]?.focus();
                }, children: children })] }));
}, {
    Item: ({ children, icon, onClick, className = '', ...props }) => ((0, jsx_runtime_1.jsxs)("div", { className: `cn-dropdown-item ${className}`.trim(), onClick: onClick, role: "menuitem", tabIndex: 0, ...props, children: [icon && (0, jsx_runtime_1.jsx)("span", { className: "cn-dropdown-item-icon", children: icon }), children] })),
    Divider: () => (0, jsx_runtime_1.jsx)("div", { className: "cn-dropdown-divider", role: "separator" }),
});
exports.Dropdown.displayName = 'Dropdown';
exports.Dropdown.Item.displayName = 'Dropdown.Item';
exports.Dropdown.Divider.displayName = 'Dropdown.Divider';
exports.default = exports.Dropdown;
//# sourceMappingURL=Dropdown.js.map