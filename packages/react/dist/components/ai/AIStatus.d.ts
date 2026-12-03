import React from 'react';
export type AIStatusType = 'idle' | 'generating' | 'streaming' | 'error' | 'rate-limited';
export interface AIStatusProps {
    status: AIStatusType;
    model?: string;
    errorMessage?: string;
    retryAfter?: number;
    className?: string;
}
export declare const AIStatus: React.FC<AIStatusProps>;
//# sourceMappingURL=AIStatus.d.ts.map