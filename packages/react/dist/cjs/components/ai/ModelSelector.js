"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ModelSelector = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const cn_1 = require("../../utils/cn");
const ModelSelector = ({ models, value, onChange, placeholder = 'Select model', disabled = false, className, }) => {
    const [isOpen, setIsOpen] = (0, react_1.useState)(false);
    const [search, setSearch] = (0, react_1.useState)('');
    const ref = (0, react_1.useRef)(null);
    const inputRef = (0, react_1.useRef)(null);
    const selectedModel = models.find((m) => m.id === value);
    const filteredModels = models.filter((m) => m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.provider?.toLowerCase().includes(search.toLowerCase()));
    (0, react_1.useEffect)(() => {
        const handleClickOutside = (e) => {
            if (ref.current && !ref.current.contains(e.target)) {
                setIsOpen(false);
                setSearch('');
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);
    const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
            setIsOpen(false);
            setSearch('');
        }
    };
    return ((0, jsx_runtime_1.jsxs)("div", { className: (0, cn_1.cn)('cn-model-selector', disabled && 'cn-disabled', className), ref: ref, children: [(0, jsx_runtime_1.jsxs)("button", { className: "cn-model-selector-trigger", onClick: () => {
                    setIsOpen(!isOpen);
                    setTimeout(() => inputRef.current?.focus(), 0);
                }, disabled: disabled, "aria-expanded": isOpen, "aria-haspopup": "listbox", "aria-label": selectedModel?.name || placeholder, children: [(0, jsx_runtime_1.jsx)("span", { className: "cn-model-name", children: selectedModel?.name || placeholder }), (0, jsx_runtime_1.jsx)("span", { className: "cn-model-chevron", children: isOpen ? '▲' : '▼' })] }), isOpen && ((0, jsx_runtime_1.jsxs)("div", { className: "cn-model-dropdown", role: "listbox", children: [(0, jsx_runtime_1.jsx)("div", { className: "cn-model-search", children: (0, jsx_runtime_1.jsx)("input", { ref: inputRef, type: "text", className: "cn-model-search-input", placeholder: "Search models...", value: search, onChange: (e) => setSearch(e.target.value), onKeyDown: handleKeyDown, "aria-label": "Search models" }) }), (0, jsx_runtime_1.jsx)("div", { className: "cn-model-list", children: filteredModels.map((model) => ((0, jsx_runtime_1.jsxs)("button", { className: (0, cn_1.cn)('cn-model-option', model.id === value && 'cn-model-option-selected'), onClick: () => {
                                onChange(model.id);
                                setIsOpen(false);
                                setSearch('');
                            }, role: "option", "aria-selected": model.id === value, children: [(0, jsx_runtime_1.jsxs)("div", { className: "cn-model-option-header", children: [(0, jsx_runtime_1.jsx)("span", { className: "cn-model-option-name", children: model.name }), model.provider && ((0, jsx_runtime_1.jsx)("span", { className: "cn-model-option-provider", children: model.provider }))] }), model.description && ((0, jsx_runtime_1.jsx)("div", { className: "cn-model-option-desc", children: model.description })), model.contextLength && ((0, jsx_runtime_1.jsxs)("div", { className: "cn-model-option-meta", children: [model.contextLength.toLocaleString(), " tokens context", model.costPer1k && ` · $${model.costPer1k}/1k tokens`] }))] }, model.id))) })] }))] }));
};
exports.ModelSelector = ModelSelector;
//# sourceMappingURL=ModelSelector.js.map