import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from 'react';
export const Search = ({ items = [], placeholder = 'Search...', onSelect, className = '', ...props }) => {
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
    return (_jsxs("div", { ref: ref, className: `cn-search ${isOpen ? 'cn-search-open' : ''} ${className}`.trim(), ...props, children: [_jsxs("svg", { className: "cn-search-icon", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", "aria-hidden": "true", children: [_jsx("circle", { cx: "11", cy: "11", r: "8" }), _jsx("line", { x1: "21", y1: "21", x2: "16.65", y2: "16.65" })] }), _jsx("input", { type: "search", className: "cn-input cn-search-input", placeholder: placeholder, "aria-label": placeholder, value: query, onChange: (e) => {
                    setQuery(e.target.value);
                    setIsOpen(true);
                }, onFocus: () => setIsOpen(true), role: "combobox", "aria-autocomplete": "list", "aria-expanded": isOpen, "aria-controls": searchResultsId }), isOpen && (_jsx("div", { className: "cn-search-results", id: searchResultsId, role: "listbox", children: filtered.length > 0 ? (filtered.map((item, idx) => (_jsxs("div", { className: "cn-search-result", onClick: () => handleSelect(item), role: "option", "aria-selected": query === item.title, children: [_jsx("div", { className: "cn-search-result-title", children: item.title }), item.subtitle && (_jsx("div", { className: "cn-search-result-subtitle", children: item.subtitle }))] }, idx)))) : (_jsx("div", { className: "cn-search-empty", children: "No results found" })) }))] }));
};
Search.displayName = 'Search';
export default Search;
//# sourceMappingURL=Search.js.map