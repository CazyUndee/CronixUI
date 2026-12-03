import * as React from 'react';
export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';
export interface TooltipProps {
    children?: React.ReactNode;
    content: React.ReactNode;
    position?: TooltipPosition;
    className?: string;
}
export declare const Tooltip: React.FC<TooltipProps>;
export default Tooltip;
//# sourceMappingURL=Tooltip.d.ts.map