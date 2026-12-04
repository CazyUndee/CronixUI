import React from 'react';
export interface Conversation {
    id: string;
    title: string;
    lastMessage: string;
    timestamp: Date;
    model?: string;
    messageCount: number;
}
export interface ConversationHistoryProps {
    conversations: Conversation[];
    activeId?: string;
    onSelect?: (id: string) => void;
    onDelete?: (id: string) => void;
    onRename?: (id: string, title: string) => void;
    onNewChat?: () => void;
    className?: string;
}
export declare const ConversationHistory: React.FC<ConversationHistoryProps>;
//# sourceMappingURL=ConversationHistory.d.ts.map