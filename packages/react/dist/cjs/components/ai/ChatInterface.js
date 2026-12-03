"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatInterface = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const cn_1 = require("../../utils/cn");
const MessageBubble_1 = require("./MessageBubble");
const TypingIndicator_1 = require("./TypingIndicator");
const PromptInput_1 = require("./PromptInput");
const ModelSelector_1 = require("./ModelSelector");
const TokenCounter_1 = require("./TokenCounter");
const StreamingText_1 = require("./StreamingText");
const AIStatus_1 = require("./AIStatus");
const MarkdownRenderer_1 = require("./MarkdownRenderer");
const ChatInterface = ({ messages, models, selectedModel, onModelChange, onSend, onRegenerate, onCopy, status = 'idle', showTokenCounts = false, showModelSelector = true, className, }) => {
    // JS consumers bypass TS types: a missing messages array renders an empty
    // chat instead of crashing on .map(undefined). Malformed entries are
    // skipped so one bad message cannot take down the whole interface.
    const safeMessages = Array.isArray(messages)
        ? messages.filter((m) => m != null && typeof m === 'object' &&
            typeof m.content === 'string' &&
            (m.role === 'user' || m.role === 'assistant' || m.role === 'system'))
        : [];
    const messagesEndRef = (0, react_1.useRef)(null);
    const [isAutoScroll, setIsAutoScroll] = (0, react_1.useState)(true);
    // Auto-scroll to bottom on new messages
    (0, react_1.useEffect)(() => {
        if (isAutoScroll && messagesEndRef.current) {
            try {
                messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
            }
            catch {
                // scrollIntoView may not be available in test environments
            }
        }
    }, [safeMessages, isAutoScroll]);
    const handleScroll = (e) => {
        const target = e.currentTarget;
        const isAtBottom = target.scrollHeight - target.scrollTop === target.clientHeight;
        setIsAutoScroll(isAtBottom);
    };
    return ((0, jsx_runtime_1.jsxs)("div", { className: (0, cn_1.cn)('cn-chat-interface', className), children: [(0, jsx_runtime_1.jsxs)("div", { className: "cn-chat-header", children: [(0, jsx_runtime_1.jsx)("h2", { className: "cn-chat-title", children: "Chat" }), (0, jsx_runtime_1.jsxs)("div", { className: "cn-chat-header-right", children: [(0, jsx_runtime_1.jsx)(AIStatus_1.AIStatus, { status: status }), showModelSelector && models && models.length > 0 && ((0, jsx_runtime_1.jsx)(ModelSelector_1.ModelSelector, { models: models, value: selectedModel || '', onChange: onModelChange || (() => { }), placeholder: "Select model" }))] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "cn-chat-messages", onScroll: handleScroll, role: "log", "aria-live": "polite", children: [safeMessages.map((msg, index) => ((0, jsx_runtime_1.jsxs)("div", { className: "cn-chat-message-wrapper", children: [(0, jsx_runtime_1.jsx)(MessageBubble_1.MessageBubble, { role: msg.role, content: msg.isStreaming ? ((0, jsx_runtime_1.jsx)(StreamingText_1.StreamingText, { text: msg.content, showCursor: true })) : ((0, jsx_runtime_1.jsx)(MarkdownRenderer_1.MarkdownRenderer, { content: msg.content })), rawContent: msg.content, timestamp: msg.timestamp, isStreaming: msg.isStreaming, onCopy: onCopy, actions: msg.role === 'assistant' && !msg.isStreaming ? ((0, jsx_runtime_1.jsx)("button", { className: "cn-chat-regenerate", onClick: () => onRegenerate?.(msg.id), "aria-label": "Regenerate response", children: "\u21BB" })) : undefined }), showTokenCounts && msg.tokens && ((0, jsx_runtime_1.jsx)("div", { className: "cn-chat-token-info", children: (0, jsx_runtime_1.jsx)(TokenCounter_1.TokenCounter, { promptTokens: msg.tokens.prompt, completionTokens: msg.tokens.completion, showBreakdown: true }) })), msg.references && msg.references.length > 0 && ((0, jsx_runtime_1.jsx)("div", { className: "cn-chat-references", children: msg.references.map((ref) => ((0, jsx_runtime_1.jsxs)("span", { className: "cn-chat-reference", title: ref.snippet, children: ["\uD83D\uDCC4 ", ref.title] }, ref.id))) }))] }, msg.id ?? `msg-${index}`))), status === 'generating' && ((0, jsx_runtime_1.jsx)(TypingIndicator_1.TypingIndicator, { show: true, label: "Thinking..." })), (0, jsx_runtime_1.jsx)("div", { ref: messagesEndRef })] }), (0, jsx_runtime_1.jsx)("div", { className: "cn-chat-input-container", children: (0, jsx_runtime_1.jsx)(PromptInput_1.PromptInput, { onSubmit: onSend, models: models, selectedModel: selectedModel, onModelChange: onModelChange, loading: status === 'generating' || status === 'streaming', showTokenCount: showTokenCounts }) })] }));
};
exports.ChatInterface = ChatInterface;
//# sourceMappingURL=ChatInterface.js.map