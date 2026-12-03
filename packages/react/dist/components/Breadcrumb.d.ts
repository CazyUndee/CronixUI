import * as React from 'react';
export interface BreadcrumbProps extends React.HTMLAttributes<HTMLElement> {
}
export interface BreadcrumbItemProps extends React.HTMLAttributes<HTMLAnchorElement | HTMLSpanElement> {
    href?: string;
    active?: boolean;
}
export declare const Breadcrumb: React.FC<BreadcrumbProps> & {
    Item: React.FC<BreadcrumbItemProps>;
};
export default Breadcrumb;
//# sourceMappingURL=Breadcrumb.d.ts.map