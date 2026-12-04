import * as React from 'react';
export type ProgressVariant = 'default' | 'success' | 'warning' | 'error';
export type ProgressSize = 'sm' | 'md' | 'lg';
export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
    value?: number;
    max?: number;
    showLabel?: boolean;
    label?: string;
    variant?: ProgressVariant;
    size?: ProgressSize;
}
export declare const Progress: React.FC<ProgressProps>;
export default Progress;
//# sourceMappingURL=Progress.d.ts.map