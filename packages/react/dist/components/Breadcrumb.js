import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from 'react';
import { safeHref } from '../utils/safeHref.js';
export const Breadcrumb = Object.assign(({ children, className = '', ...props }) => {
    const items = React.Children.toArray(children);
    return (_jsx("nav", { className: `cn-breadcrumb ${className}`.trim(), "aria-label": "Breadcrumb", ...props, children: items.map((child, idx) => (_jsxs("span", { children: [child, idx < items.length - 1 && (_jsx("span", { className: "cn-breadcrumb-separator", "aria-hidden": "true", children: "/" }))] }, idx))) }));
}, {
    Item: ({ children, href, active = false, className = '', ...props }) => {
        if (active) {
            return (_jsx("span", { className: `cn-breadcrumb-current ${className}`.trim(), "aria-current": "page", ...props, children: children }));
        }
        return (_jsx("a", { href: safeHref(href), className: `cn-breadcrumb-item ${className}`.trim(), ...props, children: children }));
    },
});
Breadcrumb.displayName = 'Breadcrumb';
Breadcrumb.Item.displayName = 'BreadcrumbItem';
export default Breadcrumb;
//# sourceMappingURL=Breadcrumb.js.map