import * as React from 'react';
export interface DropdownProps extends React.HTMLAttributes<HTMLDivElement> {
    trigger: React.ReactNode;
}
export interface DropdownItemProps extends React.HTMLAttributes<HTMLDivElement | HTMLButtonElement> {
    icon?: React.ReactNode;
    divider?: boolean;
}
export declare const Dropdown: React.FC<DropdownProps> & {
    Item: React.FC<DropdownItemProps>;
    Divider: React.FC;
};
export default Dropdown;
//# sourceMappingURL=Dropdown.d.ts.map