import React from 'react';
export interface FeedbackButtonsProps {
    onFeedback?: (feedback: 'positive' | 'negative' | null, comment?: string) => void;
    showComment?: boolean;
    className?: string;
}
export declare const FeedbackButtons: React.FC<FeedbackButtonsProps>;
//# sourceMappingURL=FeedbackButtons.d.ts.map