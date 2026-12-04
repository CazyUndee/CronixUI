import React from 'react';
import type { ModelOption } from './ModelSelector.js';
export interface PromptInputProps {
    onSubmit?: (prompt: string, model?: string) => void;
    models?: ModelOption[];
    selectedModel?: string;
    onModelChange?: (modelId: string) => void;
    placeholder?: string;
    disabled?: boolean;
    loading?: boolean;
    maxLength?: number;
    showTokenCount?: boolean;
    className?: string;
}
export declare const PromptInput: React.FC<PromptInputProps>;
//# sourceMappingURL=PromptInput.d.ts.map