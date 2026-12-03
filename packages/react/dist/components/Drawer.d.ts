import * as React from 'react';
export interface DrawerProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    children: React.ReactNode;
    side?: 'left' | 'right' | 'top' | 'bottom';
    size?: 'sm' | 'md' | 'lg';
}
export declare const Drawer: React.FC<DrawerProps>;
export default Drawer;
//# sourceMappingURL=Drawer.d.ts.map