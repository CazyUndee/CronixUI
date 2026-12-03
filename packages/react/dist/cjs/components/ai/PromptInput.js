"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromptInput = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const cn_1 = require("../../utils/cn");
const ModelSelector_1 = require("./ModelSelector");
const TokenCounter_1 = require("./TokenCounter");
const PromptInput = ({ onSubmit, models, selectedModel, onModelChange, placeholder = 'Ask AI anything...', disabled = false, loading = false, maxLength = 10000, showTokenCount = false, className, }) => {
    const [prompt, setPrompt] = (0, react_1.useState)('');
    const [tokenEstimate, setTokenEstimate] = (0, react_1.useState)(0);
    const textareaRef = (0, react_1.useRef)(null);
    // Simple token estimation (roughly 4 chars per token)
    (0, react_1.useEffect)(() => {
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
    return ((0, jsx_runtime_1.jsxs)("div", { className: (0, cn_1.cn)('cn-prompt-input', className), children: [(0, jsx_runtime_1.jsx)("div", { className: "cn-prompt-input-toolbar", children: models && models.length > 0 && ((0, jsx_runtime_1.jsx)(ModelSelector_1.ModelSelector, { models: models, value: selectedModel || '', onChange: onModelChange || (() => { }), placeholder: "Select model" })) }), (0, jsx_runtime_1.jsxs)("div", { className: "cn-prompt-input-main", children: [(0, jsx_runtime_1.jsx)("textarea", { ref: textareaRef, className: "cn-prompt-textarea", placeholder: placeholder, value: prompt, onChange: handleInput, onKeyDown: handleKeyDown, disabled: disabled || loading, maxLength: maxLength, rows: 1, "aria-label": "AI prompt input" }), (0, jsx_runtime_1.jsx)("button", { className: (0, cn_1.cn)('cn-prompt-submit', (!prompt.trim() || disabled || loading) && 'cn-prompt-submit-disabled'), onClick: handleSubmit, disabled: !prompt.trim() || disabled || loading, "aria-label": "Send prompt", children: loading ? ((0, jsx_runtime_1.jsx)("span", { className: "cn-prompt-loading", children: (0, jsx_runtime_1.jsx)("span", { className: "cn-spinner-small" }) })) : ((0, jsx_runtime_1.jsx)("span", { className: "cn-prompt-send-icon", children: "\u2191" })) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "cn-prompt-footer", children: [(0, jsx_runtime_1.jsx)("span", { className: "cn-prompt-hint", children: "Press Enter to send \u00B7 Shift+Enter for new line" }), showTokenCount && ((0, jsx_runtime_1.jsx)(TokenCounter_1.TokenCounter, { promptTokens: tokenEstimate, completionTokens: 0, showBreakdown: false }))] })] }));
};
exports.PromptInput = PromptInput;
//# sourceMappingURL=PromptInput.js.map