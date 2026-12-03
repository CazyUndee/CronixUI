"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FeedbackButtons = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const cn_1 = require("../../utils/cn");
const FeedbackButtons = ({ onFeedback, showComment = true, className, }) => {
    const [selected, setSelected] = (0, react_1.useState)(null);
    const [comment, setComment] = (0, react_1.useState)('');
    const [showCommentField, setShowCommentField] = (0, react_1.useState)(false);
    const handleFeedback = (feedback) => {
        const newValue = selected === feedback ? null : feedback;
        setSelected(newValue);
        if (newValue === 'negative') {
            setShowCommentField(true);
        }
        else {
            setShowCommentField(false);
            setComment('');
        }
        onFeedback?.(newValue);
    };
    const handleSubmitComment = () => {
        onFeedback?.(selected, comment);
    };
    return ((0, jsx_runtime_1.jsxs)("div", { className: (0, cn_1.cn)('cn-feedback-buttons', className), children: [(0, jsx_runtime_1.jsxs)("div", { className: "cn-feedback-actions", children: [(0, jsx_runtime_1.jsx)("button", { className: (0, cn_1.cn)('cn-feedback-btn', selected === 'positive' && 'cn-feedback-btn-active'), onClick: () => handleFeedback('positive'), "aria-label": "Good response", "aria-pressed": selected === 'positive', children: "\uD83D\uDC4D" }), (0, jsx_runtime_1.jsx)("button", { className: (0, cn_1.cn)('cn-feedback-btn', selected === 'negative' && 'cn-feedback-btn-active'), onClick: () => handleFeedback('negative'), "aria-label": "Bad response", "aria-pressed": selected === 'negative', children: "\uD83D\uDC4E" })] }), showComment && showCommentField && selected === 'negative' && ((0, jsx_runtime_1.jsxs)("div", { className: "cn-feedback-comment", children: [(0, jsx_runtime_1.jsx)("textarea", { className: "cn-feedback-textarea", placeholder: "Tell us how we can improve...", value: comment, onChange: (e) => setComment(e.target.value), rows: 2, "aria-label": "Feedback comment" }), (0, jsx_runtime_1.jsx)("button", { className: "cn-feedback-submit", onClick: handleSubmitComment, disabled: !comment.trim(), children: "Submit" })] }))] }));
};
exports.FeedbackButtons = FeedbackButtons;
//# sourceMappingURL=FeedbackButtons.js.map