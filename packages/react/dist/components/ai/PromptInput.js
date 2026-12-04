import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useRef, useEffect } from 'react';
import { cn } from '../../utils/cn.js';
import { ModelSelector } from './ModelSelector.js';
import { TokenCounter } from './TokenCounter.js';
export const PromptInput = ({ onSubmit, models, selectedModel, onModelChange, placeholder = 'Ask AI anything...', disabled = false, loading = false, maxLength = 10000, showTokenCount = false, className, }) => {
    const [prompt, setPrompt] = useState('');
    const [tokenEstimate, setTokenEstimate] = useState(0);
    const textareaRef = useRef(null);
    // Simple token estimation (roughly 4 chars per token)
    useEffect(() => {
        setTokenEstimate(Math.ceil(prompt.length / 4));
    }, [prompt]);
    const handleSubmit = () => {
        if (!prompt.trim() || disabled || loading)
            return;
        onSubmit?.(prompt, selectedModel);
        setPrompt('');
    };
    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };
    // Auto-resize textarea
    const handleInput = (e) => {
        const textarea = e.target;
        textarea.style.height = 'auto';
        textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
        setPrompt(textarea.value);
    };
    return (_jsxs("div", { className: cn('cn-prompt-input', className), children: [_jsx("div", { className: "cn-prompt-input-toolbar", children: models && models.length > 0 && (_jsx(ModelSelector, { models: models, value: selectedModel || '', onChange: onModelChange || (() => { }), placeholder: "Select model" })) }), _jsxs("div", { className: "cn-prompt-input-main", children: [_jsx("textarea", { ref: textareaRef, className: "cn-prompt-textarea", placeholder: placeholder, value: prompt, onChange: handleInput, onKeyDown: handleKeyDown, disabled: disabled || loading, maxLength: maxLength, rows: 1, "aria-label": "AI prompt input" }), _jsx("button", { className: cn('cn-prompt-submit', (!prompt.trim() || disabled || loading) && 'cn-prompt-submit-disabled'), onClick: handleSubmit, disabled: !prompt.trim() || disabled || loading, "aria-label": "Send prompt", children: loading ? (_jsx("span", { className: "cn-prompt-loading", children: _jsx("span", { className: "cn-spinner-small" }) })) : (_jsx("span", { className: "cn-prompt-send-icon", children: "\u2191" })) })] }), _jsxs("div", { className: "cn-prompt-footer", children: [_jsx("span", { className: "cn-prompt-hint", children: "Press Enter to send \u00B7 Shift+Enter for new line" }), showTokenCount && (_jsx(TokenCounter, { promptTokens: tokenEstimate, completionTokens: 0, showBreakdown: false }))] })] }));
};
//# sourceMappingURL=PromptInput.js.map