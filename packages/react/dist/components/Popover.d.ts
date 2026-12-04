import * as React from 'react';
export interface PopoverProps {
    trigger: React.ReactNode;
    children: React.ReactNode;
    placement?: 'top' | 'bottom' | 'left' | 'right';
    isOpen?: boolean;
    onToggle?: (open: boolean) => void;
}
export declare const Popover: React.FC<PopoverProps>;
export default Popover;
//# sourceMappingURL=Popover.d.ts.map