import * as React from 'react';
export interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
    header?: React.ReactNode;
    footer?: React.ReactNode;
}
export interface SidebarItemProps extends React.HTMLAttributes<HTMLAnchorElement | HTMLDivElement> {
    active?: boolean;
    icon?: React.ReactNode;
    href?: string;
}
export declare const Sidebar: React.FC<SidebarProps> & {
    Item: React.FC<SidebarItemProps>;
};
export default Sidebar;
//# sourceMappingURL=Sidebar.d.ts.map