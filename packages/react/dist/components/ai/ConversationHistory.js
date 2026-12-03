import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { cn } from '../../utils/cn.js';
export const ConversationHistory = ({ conversations, activeId, onSelect, onDelete, onRename, onNewChat, className, }) => {
    const [editingId, setEditingId] = useState(null);
    const [editTitle, setEditTitle] = useState('');
    const handleStartRename = (id, title) => {
        setEditingId(id);
        setEditTitle(title);
    };
    const handleFinishRename = () => {
        if (editingId && editTitle.trim()) {
            onRename?.(editingId, editTitle.trim());
        }
        setEditingId(null);
    };
    // Group conversations by date
    const grouped = conversations.reduce((acc, conv) => {
        const date = new Date(conv.timestamp).toLocaleDateString();
        if (!acc[date])
            acc[date] = [];
        acc[date].push(conv);
        return acc;
    }, {});
    return (_jsxs("div", { className: cn('cn-conversation-history', className), children: [_jsxs("div", { className: "cn-conversation-header", children: [_jsx("h3", { className: "cn-conversation-title", children: "History" }), onNewChat && (_jsx("button", { className: "cn-conversation-new", onClick: onNewChat, "aria-label": "New chat", children: "+ New" }))] }), _jsx("div", { className: "cn-conversation-list", children: Object.entries(grouped).map(([date, convs]) => (_jsxs("div", { className: "cn-conversation-group", children: [_jsx("div", { className: "cn-conversation-date", children: date }), convs.map((conv) => (_jsxs("div", { className: cn('cn-conversation-item', conv.id === activeId && 'cn-conversation-item-active'), onClick: () => onSelect?.(conv.id), children: [_jsx("div", { className: "cn-conversation-item-content", children: editingId === conv.id ? (_jsx("input", { className: "cn-conversation-edit", value: editTitle, onChange: (e) => setEditTitle(e.target.value), onBlur: handleFinishRename, onKeyDown: (e) => e.key === 'Enter' && handleFinishRename(), autoFocus: true, onClick: (e) => e.stopPropagation() })) : (_jsxs(_Fragment, { children: [_jsx("div", { className: "cn-conversation-item-title", title: conv.title, children: conv.title }), _jsx("div", { className: "cn-conversation-item-preview", title: conv.lastMessage, children: conv.lastMessage })] })) }), _jsxs("div", { className: "cn-conversation-item-meta", children: [_jsxs("span", { className: "cn-conversation-item-count", children: [conv.messageCount, " msgs"] }), _jsxs("div", { className: "cn-conversation-item-actions", children: [_jsx("button", { className: "cn-conversation-action", onClick: (e) => {
                                                        e.stopPropagation();
                                                        handleStartRename(conv.id, conv.title);
                                                    }, "aria-label": "Rename", children: "\u270F\uFE0F" }), _jsx("button", { className: "cn-conversation-action", onClick: (e) => {
                                                        e.stopPropagation();
                                                        onDelete?.(conv.id);
                                                    }, "aria-label": "Delete", children: "\uD83D\uDDD1\uFE0F" })] })] })] }, conv.id)))] }, date))) })] }));
};
//# sourceMappingURL=ConversationHistory.js.map