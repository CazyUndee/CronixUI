import React from 'react';
export interface ModelOption {
    id: string;
    name: string;
    provider?: string;
    description?: string;
    contextLength?: number;
    costPer1k?: number;
}
export interface ModelSelectorProps {
    models: ModelOption[];
    value: string;
    onChange: (modelId: string) => void;
    placeholder?: string;
    disabled?: boolean;
    className?: string;
}
export declare const ModelSelector: React.FC<ModelSelectorProps>;
//# sourceMappingURL=ModelSelector.d.ts.map