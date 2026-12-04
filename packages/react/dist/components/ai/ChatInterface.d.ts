import React from 'react';
import type { MessageRole } from './MessageBubble.js';
import type { ModelOption } from './ModelSelector.js';
import type { AIStatusType } from './AIStatus.js';
export interface ChatMessage {
    id: string;
    role: MessageRole;
    content: string;
    timestamp: Date;
    model?: string;
    tokens?: {
        prompt: number;
        completion: number;
    };
    references?: Array<{
        id: string;
        title: string;
        snippet: string;
    }>;
    isStreaming?: boolean;
}
export interface ChatInterfaceProps {
    messages: ChatMessage[];
    models?: ModelOption[];
    selectedModel?: string;
    onModelChange?: (modelId: string) => void;
    onSend?: (message: string, model?: string) => void;
    onRegenerate?: (messageId: string) => void;
    onCopy?: (content: string) => void;
    status?: AIStatusType;
    showTokenCounts?: boolean;
    showModelSelector?: boolean;
    className?: string;
}
export declare const ChatInterface: React.FC<ChatInterfaceProps>;
//# sourceMappingURL=ChatInterface.d.ts.map