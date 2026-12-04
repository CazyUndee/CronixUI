import * as React from 'react';
export interface NavProps extends Omit<React.HTMLAttributes<HTMLElement>, 'onChange'> {
    defaultActive?: string;
    active?: string;
    onChange?: (id: string) => void;
}
export interface NavItemProps extends React.HTMLAttributes<HTMLDivElement> {
    id: string;
    active?: boolean;
}
export declare const Nav: React.FC<NavProps> & {
    Item: React.FC<NavItemProps>;
};
export default Nav;
//# sourceMappingURL=Nav.d.ts.map