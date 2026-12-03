import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { cn } from '../../utils/cn.js';
export const FeedbackButtons = ({ onFeedback, showComment = true, className, }) => {
    const [selected, setSelected] = useState(null);
    const [comment, setComment] = useState('');
    const [showCommentField, setShowCommentField] = useState(false);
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
    return (_jsxs("div", { className: cn('cn-feedback-buttons', className), children: [_jsxs("div", { className: "cn-feedback-actions", children: [_jsx("button", { className: cn('cn-feedback-btn', selected === 'positive' && 'cn-feedback-btn-active'), onClick: () => handleFeedback('positive'), "aria-label": "Good response", "aria-pressed": selected === 'positive', children: "\uD83D\uDC4D" }), _jsx("button", { className: cn('cn-feedback-btn', selected === 'negative' && 'cn-feedback-btn-active'), onClick: () => handleFeedback('negative'), "aria-label": "Bad response", "aria-pressed": selected === 'negative', children: "\uD83D\uDC4E" })] }), showComment && showCommentField && selected === 'negative' && (_jsxs("div", { className: "cn-feedback-comment", children: [_jsx("textarea", { className: "cn-feedback-textarea", placeholder: "Tell us how we can improve...", value: comment, onChange: (e) => setComment(e.target.value), rows: 2, "aria-label": "Feedback comment" }), _jsx("button", { className: "cn-feedback-submit", onClick: handleSubmitComment, disabled: !comment.trim(), children: "Submit" })] }))] }));
};
//# sourceMappingURL=FeedbackButtons.js.map