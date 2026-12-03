"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessageBubble = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const cn_1 = require("../../utils/cn");
const MessageBubble = ({ role, content, rawContent, timestamp, avatar, actions, isStreaming = false, className, onCopy, }) => {
    const isUser = role === 'user';
    return ((0, jsx_runtime_1.jsxs)("div", { className: (0, cn_1.cn)('cn-message-bubble', `cn-message-${role}`, isStreaming && 'cn-message-streaming', className), role: "article", "aria-label": `${role} message`, children: [!isUser && avatar && ((0, jsx_runtime_1.jsx)("div", { className: "cn-message-avatar", children: avatar })), (0, jsx_runtime_1.jsxs)("div", { className: "cn-message-content-wrapper", children: [(0, jsx_runtime_1.jsxs)("div", { className: (0, cn_1.cn)('cn-message-bubble-inner', isUser && 'cn-message-user'), children: [(0, jsx_runtime_1.jsx)("div", { className: "cn-message-role", children: role }), (0, jsx_runtime_1.jsxs)("div", { className: (0, cn_1.cn)('cn-message-content', isStreaming && 'cn-message-content-streaming'), children: [content, isStreaming && (0, jsx_runtime_1.jsx)("span", { className: "cn-cursor-blink", children: "|" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "cn-message-meta", children: [timestamp && ((0, jsx_runtime_1.jsx)("span", { className: "cn-message-time", children: timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) })), actions && (0, jsx_runtime_1.jsx)("div", { className: "cn-message-actions", children: actions }), onCopy && ((0, jsx_runtime_1.jsx)("button", { className: "cn-message-copy", onClick: () => onCopy(rawContent || (typeof content === 'string' ? content : '')), "aria-label": "Copy message", children: "\uD83D\uDCCB" }))] })] })] }));
};
exports.MessageBubble = MessageBubble;
//# sourceMappingURL=MessageBubble.js.map