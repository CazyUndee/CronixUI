import * as React from 'react';
export interface ChipProps extends React.HTMLAttributes<HTMLSpanElement> {
    variant?: 'default' | 'accent' | 'success' | 'warning' | 'error' | 'info';
    size?: 'sm' | 'md' | 'lg';
    selected?: boolean;
    onRemove?: () => void;
    onClick?: () => void;
}
export declare const Chip: React.FC<ChipProps>;
export default Chip;
//# sourceMappingURL=Chip.d.ts.map