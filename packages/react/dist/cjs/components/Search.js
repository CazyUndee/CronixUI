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
exports.Search = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const Search = ({ items = [], placeholder = 'Search...', onSelect, className = '', ...props }) => {
    const [query, setQuery] = React.useState('');
    const [isOpen, setIsOpen] = React.useState(false);
    const ref = React.useRef(null);
    const filtered = items.filter((item) => item.title.toLowerCase().includes(query.toLowerCase()) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(query.toLowerCase())));
    React.useEffect(() => {
        const handleClickOutside = (e) => {
            if (ref.current && !ref.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, []);
    const handleSelect = (item) => {
        setQuery(item.title);
        setIsOpen(false);
        onSelect?.(item);
    };
    const searchResultsId = React.useId();
    return ((0, jsx_runtime_1.jsxs)("div", { ref: ref, className: `cn-search ${isOpen ? 'cn-search-open' : ''} ${className}`.trim(), ...props, children: [(0, jsx_runtime_1.jsxs)("svg", { className: "cn-search-icon", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", "aria-hidden": "true", children: [(0, jsx_runtime_1.jsx)("circle", { cx: "11", cy: "11", r: "8" }), (0, jsx_runtime_1.jsx)("line", { x1: "21", y1: "21", x2: "16.65", y2: "16.65" })] }), (0, jsx_runtime_1.jsx)("input", { type: "search", className: "cn-input cn-search-input", placeholder: placeholder, "aria-label": placeholder, value: query, onChange: (e) => {
                    setQuery(e.target.value);
                    setIsOpen(true);
                }, onFocus: () => setIsOpen(true), role: "combobox", "aria-autocomplete": "list", "aria-expanded": isOpen, "aria-controls": searchResultsId }), isOpen && ((0, jsx_runtime_1.jsx)("div", { className: "cn-search-results", id: searchResultsId, role: "listbox", children: filtered.length > 0 ? (filtered.map((item, idx) => ((0, jsx_runtime_1.jsxs)("div", { className: "cn-search-result", onClick: () => handleSelect(item), role: "option", "aria-selected": query === item.title, children: [(0, jsx_runtime_1.jsx)("div", { className: "cn-search-result-title", children: item.title }), item.subtitle && ((0, jsx_runtime_1.jsx)("div", { className: "cn-search-result-subtitle", children: item.subtitle }))] }, idx)))) : ((0, jsx_runtime_1.jsx)("div", { className: "cn-search-empty", children: "No results found" })) }))] }));
};
exports.Search = Search;
exports.Search.displayName = 'Search';
exports.default = exports.Search;
//# sourceMappingURL=Search.js.map