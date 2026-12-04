import React from 'react';
export interface Reference {
    id: string;
    title: string;
    source: string;
    snippet: string;
    url?: string;
    score?: number;
}
export interface RAGReferenceProps {
    references: Reference[];
    expandable?: boolean;
    className?: string;
}
export declare const RAGReference: React.FC<RAGReferenceProps>;
//# sourceMappingURL=RAGReference.d.ts.map