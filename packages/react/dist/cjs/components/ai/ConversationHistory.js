"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConversationHistory = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const cn_1 = require("../../utils/cn");
const ConversationHistory = ({ conversations, activeId, onSelect, onDelete, onRename, onNewChat, className, }) => {
    const [editingId, setEditingId] = (0, react_1.useState)(null);
    const [editTitle, setEditTitle] = (0, react_1.useState)('');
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
    return ((0, jsx_runtime_1.jsxs)("div", { className: (0, cn_1.cn)('cn-conversation-history', className), children: [(0, jsx_runtime_1.jsxs)("div", { className: "cn-conversation-header", children: [(0, jsx_runtime_1.jsx)("h3", { className: "cn-conversation-title", children: "History" }), onNewChat && ((0, jsx_runtime_1.jsx)("button", { className: "cn-conversation-new", onClick: onNewChat, "aria-label": "New chat", children: "+ New" }))] }), (0, jsx_runtime_1.jsx)("div", { className: "cn-conversation-list", children: Object.entries(grouped).map(([date, convs]) => ((0, jsx_runtime_1.jsxs)("div", { className: "cn-conversation-group", children: [(0, jsx_runtime_1.jsx)("div", { className: "cn-conversation-date", children: date }), convs.map((conv) => ((0, jsx_runtime_1.jsxs)("div", { className: (0, cn_1.cn)('cn-conversation-item', conv.id === activeId && 'cn-conversation-item-active'), onClick: () => onSelect?.(conv.id), children: [(0, jsx_runtime_1.jsx)("div", { className: "cn-conversation-item-content", children: editingId === conv.id ? ((0, jsx_runtime_1.jsx)("input", { className: "cn-conversation-edit", value: editTitle, onChange: (e) => setEditTitle(e.target.value), onBlur: handleFinishRename, onKeyDown: (e) => e.key === 'Enter' && handleFinishRename(), autoFocus: true, onClick: (e) => e.stopPropagation() })) : ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)("div", { className: "cn-conversation-item-title", title: conv.title, children: conv.title }), (0, jsx_runtime_1.jsx)("div", { className: "cn-conversation-item-preview", title: conv.lastMessage, children: conv.lastMessage })] })) }), (0, jsx_runtime_1.jsxs)("div", { className: "cn-conversation-item-meta", children: [(0, jsx_runtime_1.jsxs)("span", { className: "cn-conversation-item-count", children: [conv.messageCount, " msgs"] }), (0, jsx_runtime_1.jsxs)("div", { className: "cn-conversation-item-actions", children: [(0, jsx_runtime_1.jsx)("button", { className: "cn-conversation-action", onClick: (e) => {
                                                        e.stopPropagation();
                                                        handleStartRename(conv.id, conv.title);
                                                    }, "aria-label": "Rename", children: "\u270F\uFE0F" }), (0, jsx_runtime_1.jsx)("button", { className: "cn-conversation-action", onClick: (e) => {
                                                        e.stopPropagation();
                                                        onDelete?.(conv.id);
                                                    }, "aria-label": "Delete", children: "\uD83D\uDDD1\uFE0F" })] })] })] }, conv.id)))] }, date))) })] }));
};
exports.ConversationHistory = ConversationHistory;
//# sourceMappingURL=ConversationHistory.js.map