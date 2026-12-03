import React from 'react';
export type MessageRole = 'user' | 'assistant' | 'system' | 'function';
export interface MessageBubbleProps {
    role: MessageRole;
    content: React.ReactNode;
    rawContent?: string;
    timestamp?: Date;
    avatar?: React.ReactNode;
    actions?: React.ReactNode;
    isStreaming?: boolean;
    className?: string;
    onCopy?: (content: string) => void;
}
export declare const MessageBubble: React.FC<MessageBubbleProps>;
//# sourceMappingURL=MessageBubble.d.ts.map