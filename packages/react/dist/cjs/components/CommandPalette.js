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
exports.CommandPalette = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const CommandPalette = ({ items = [], isOpen = false, onClose, onSelect, placeholder = 'Search commands...', className = '', ...props }) => {
    const [query, setQuery] = React.useState('');
    const [activeIndex, setActiveIndex] = React.useState(0);
    const inputRef = React.useRef(null);
    const resultsId = React.useId();
    const filtered = items.filter((item) => item.title.toLowerCase().includes(query.toLowerCase()) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(query.toLowerCase())));
    React.useEffect(() => {
        if (isOpen) {
            setQuery('');
            setActiveIndex(0);
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [isOpen]);
    React.useEffect(() => {
        const handleKeyDown = (e) => {
            if (!isOpen)
                return;
            if (e.key === 'Escape') {
                onClose?.();
            }
            else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
            }
            else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((i) => Math.max(i - 1, 0));
            }
            else if (e.key === 'Enter' && filtered[activeIndex]) {
                handleSelect(filtered[activeIndex]);
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, filtered, activeIndex, onClose]);
    const handleSelect = (item) => {
        item.action?.();
        onSelect?.(item);
        onClose?.();
    };
    if (!isOpen)
        return null;
    return ((0, jsx_runtime_1.jsx)("div", { className: `cn-command-palette cn-command-palette-open ${className}`.trim(), onClick: (e) => e.target === e.currentTarget && onClose?.(), role: "dialog", "aria-modal": "true", "aria-label": "Command palette", ...props, children: (0, jsx_runtime_1.jsxs)("div", { className: "cn-command-palette-inner", children: [(0, jsx_runtime_1.jsx)("input", { ref: inputRef, type: "text", className: "cn-command-palette-input", placeholder: placeholder, value: query, onChange: (e) => {
                        setQuery(e.target.value);
                        setActiveIndex(0);
                    }, role: "combobox", "aria-autocomplete": "list", "aria-expanded": filtered.length > 0, "aria-controls": resultsId, "aria-activedescendant": filtered[activeIndex] ? `cmd-option-${activeIndex}` : undefined }), (0, jsx_runtime_1.jsx)("div", { className: "cn-command-palette-results", id: resultsId, role: "listbox", "aria-label": "Commands", children: filtered.length > 0 ? (filtered.map((item, idx) => ((0, jsx_runtime_1.jsxs)("div", { className: `cn-command-item ${idx === activeIndex ? 'cn-command-item-active' : ''}`.trim(), onClick: () => handleSelect(item), onMouseEnter: () => setActiveIndex(idx), id: `cmd-option-${idx}`, role: "option", "aria-selected": idx === activeIndex, children: [item.icon && (0, jsx_runtime_1.jsx)("div", { className: "cn-command-item-icon", children: item.icon }), (0, jsx_runtime_1.jsxs)("div", { className: "cn-command-item-content", children: [(0, jsx_runtime_1.jsx)("div", { className: "cn-command-item-title", children: item.title }), item.subtitle && ((0, jsx_runtime_1.jsx)("div", { className: "cn-command-item-subtitle", children: item.subtitle }))] }), item.kbd && (0, jsx_runtime_1.jsx)("div", { className: "cn-command-item-kbd", children: item.kbd })] }, idx)))) : ((0, jsx_runtime_1.jsx)("div", { className: "cn-command-empty", children: "No commands found" })) })] }) }));
};
exports.CommandPalette = CommandPalette;
exports.CommandPalette.displayName = 'CommandPalette';
exports.default = exports.CommandPalette;
//# sourceMappingURL=CommandPalette.js.map