import * as React from 'react';
export type ToggleSize = 'sm' | 'md' | 'lg';
export interface ToggleProps {
    on?: boolean;
    onChange?: (on: boolean) => void;
    disabled?: boolean;
    size?: ToggleSize;
    label?: React.ReactNode;
    className?: string;
}
export declare const Toggle: React.FC<ToggleProps>;
export default Toggle;
//# sourceMappingURL=Toggle.d.ts.map