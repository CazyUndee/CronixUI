import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useRef, useEffect } from 'react';
import { cn } from '../../utils/cn.js';
export const ModelSelector = ({ models, value, onChange, placeholder = 'Select model', disabled = false, className, }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const ref = useRef(null);
    const inputRef = useRef(null);
    const selectedModel = models.find((m) => m.id === value);
    const filteredModels = models.filter((m) => m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.provider?.toLowerCase().includes(search.toLowerCase()));
    useEffect(() => {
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
    return (_jsxs("div", { className: cn('cn-model-selector', disabled && 'cn-disabled', className), ref: ref, children: [_jsxs("button", { className: "cn-model-selector-trigger", onClick: () => {
                    setIsOpen(!isOpen);
                    setTimeout(() => inputRef.current?.focus(), 0);
                }, disabled: disabled, "aria-expanded": isOpen, "aria-haspopup": "listbox", "aria-label": selectedModel?.name || placeholder, children: [_jsx("span", { className: "cn-model-name", children: selectedModel?.name || placeholder }), _jsx("span", { className: "cn-model-chevron", children: isOpen ? '▲' : '▼' })] }), isOpen && (_jsxs("div", { className: "cn-model-dropdown", role: "listbox", children: [_jsx("div", { className: "cn-model-search", children: _jsx("input", { ref: inputRef, type: "text", className: "cn-model-search-input", placeholder: "Search models...", value: search, onChange: (e) => setSearch(e.target.value), onKeyDown: handleKeyDown, "aria-label": "Search models" }) }), _jsx("div", { className: "cn-model-list", children: filteredModels.map((model) => (_jsxs("button", { className: cn('cn-model-option', model.id === value && 'cn-model-option-selected'), onClick: () => {
                                onChange(model.id);
                                setIsOpen(false);
                                setSearch('');
                            }, role: "option", "aria-selected": model.id === value, children: [_jsxs("div", { className: "cn-model-option-header", children: [_jsx("span", { className: "cn-model-option-name", children: model.name }), model.provider && (_jsx("span", { className: "cn-model-option-provider", children: model.provider }))] }), model.description && (_jsx("div", { className: "cn-model-option-desc", children: model.description })), model.contextLength && (_jsxs("div", { className: "cn-model-option-meta", children: [model.contextLength.toLocaleString(), " tokens context", model.costPer1k && ` · $${model.costPer1k}/1k tokens`] }))] }, model.id))) })] }))] }));
};
//# sourceMappingURL=ModelSelector.js.map