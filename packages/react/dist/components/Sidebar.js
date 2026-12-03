import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { safeHref } from '../utils/safeHref.js';
export const Sidebar = Object.assign(({ header, footer, children, className = '', ...props }) => {
    return (_jsxs("aside", { className: `cn-sidebar ${className}`.trim(), ...props, children: [header && _jsx("div", { className: "cn-sidebar-header", children: header }), _jsx("div", { className: "cn-sidebar-nav", children: children }), footer && _jsx("div", { className: "cn-sidebar-footer", children: footer })] }));
}, {
    Item: ({ children, active = false, icon, href, className = '', ...props }) => {
        const content = (_jsxs(_Fragment, { children: [icon && _jsx("span", { className: "cn-sidebar-item-icon", children: icon }), children] }));
        if (href) {
            return (_jsx("a", { href: safeHref(href), className: `cn-sidebar-item ${active ? 'cn-sidebar-active' : ''} ${className}`.trim(), role: "menuitem", ...props, children: content }));
        }
        return (_jsx("div", { className: `cn-sidebar-item ${active ? 'cn-sidebar-active' : ''} ${className}`.trim(), role: "menuitem", ...props, children: content }));
    },
});
Sidebar.displayName = 'Sidebar';
Sidebar.Item.displayName = 'SidebarItem';
export default Sidebar;
//# sourceMappingURL=Sidebar.js.map