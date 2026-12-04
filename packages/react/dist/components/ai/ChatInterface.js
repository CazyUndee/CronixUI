import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useRef, useEffect } from 'react';
import { cn } from '../../utils/cn.js';
import { MessageBubble } from './MessageBubble.js';
import { TypingIndicator } from './TypingIndicator.js';
import { PromptInput } from './PromptInput.js';
import { ModelSelector } from './ModelSelector.js';
import { TokenCounter } from './TokenCounter.js';
import { StreamingText } from './StreamingText.js';
import { AIStatus } from './AIStatus.js';
import { MarkdownRenderer } from './MarkdownRenderer.js';
export const ChatInterface = ({ messages, models, selectedModel, onModelChange, onSend, onRegenerate, onCopy, status = 'idle', showTokenCounts = false, showModelSelector = true, className, }) => {
    // JS consumers bypass TS types: a missing messages array renders an empty
    // chat instead of crashing on .map(undefined). Malformed entries are
    // skipped so one bad message cannot take down the whole interface.
    const safeMessages = Array.isArray(messages)
        ? messages.filter((m) => m != null && typeof m === 'object' &&
            typeof m.content === 'string' &&
            (m.role === 'user' || m.role === 'assistant' || m.role === 'system'))
        : [];
    const messagesEndRef = useRef(null);
    const [isAutoScroll, setIsAutoScroll] = useState(true);
    // Auto-scroll to bottom on new messages
    useEffect(() => {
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
    return (_jsxs("div", { className: cn('cn-chat-interface', className), children: [_jsxs("div", { className: "cn-chat-header", children: [_jsx("h2", { className: "cn-chat-title", children: "Chat" }), _jsxs("div", { className: "cn-chat-header-right", children: [_jsx(AIStatus, { status: status }), showModelSelector && models && models.length > 0 && (_jsx(ModelSelector, { models: models, value: selectedModel || '', onChange: onModelChange || (() => { }), placeholder: "Select model" }))] })] }), _jsxs("div", { className: "cn-chat-messages", onScroll: handleScroll, role: "log", "aria-live": "polite", children: [safeMessages.map((msg, index) => (_jsxs("div", { className: "cn-chat-message-wrapper", children: [_jsx(MessageBubble, { role: msg.role, content: msg.isStreaming ? (_jsx(StreamingText, { text: msg.content, showCursor: true })) : (_jsx(MarkdownRenderer, { content: msg.content })), rawContent: msg.content, timestamp: msg.timestamp, isStreaming: msg.isStreaming, onCopy: onCopy, actions: msg.role === 'assistant' && !msg.isStreaming ? (_jsx("button", { className: "cn-chat-regenerate", onClick: () => onRegenerate?.(msg.id), "aria-label": "Regenerate response", children: "\u21BB" })) : undefined }), showTokenCounts && msg.tokens && (_jsx("div", { className: "cn-chat-token-info", children: _jsx(TokenCounter, { promptTokens: msg.tokens.prompt, completionTokens: msg.tokens.completion, showBreakdown: true }) })), msg.references && msg.references.length > 0 && (_jsx("div", { className: "cn-chat-references", children: msg.references.map((ref) => (_jsxs("span", { className: "cn-chat-reference", title: ref.snippet, children: ["\uD83D\uDCC4 ", ref.title] }, ref.id))) }))] }, msg.id ?? `msg-${index}`))), status === 'generating' && (_jsx(TypingIndicator, { show: true, label: "Thinking..." })), _jsx("div", { ref: messagesEndRef })] }), _jsx("div", { className: "cn-chat-input-container", children: _jsx(PromptInput, { onSubmit: onSend, models: models, selectedModel: selectedModel, onModelChange: onModelChange, loading: status === 'generating' || status === 'streaming', showTokenCount: showTokenCounts }) })] }));
};
//# sourceMappingURL=ChatInterface.js.map