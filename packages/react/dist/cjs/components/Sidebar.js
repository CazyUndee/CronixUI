"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Sidebar = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const safeHref_1 = require("../utils/safeHref");
exports.Sidebar = Object.assign(({ header, footer, children, className = '', ...props }) => {
    return ((0, jsx_runtime_1.jsxs)("aside", { className: `cn-sidebar ${className}`.trim(), ...props, children: [header && (0, jsx_runtime_1.jsx)("div", { className: "cn-sidebar-header", children: header }), (0, jsx_runtime_1.jsx)("div", { className: "cn-sidebar-nav", children: children }), footer && (0, jsx_runtime_1.jsx)("div", { className: "cn-sidebar-footer", children: footer })] }));
}, {
    Item: ({ children, active = false, icon, href, className = '', ...props }) => {
        const content = ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [icon && (0, jsx_runtime_1.jsx)("span", { className: "cn-sidebar-item-icon", children: icon }), children] }));
        if (href) {
            return ((0, jsx_runtime_1.jsx)("a", { href: (0, safeHref_1.safeHref)(href), className: `cn-sidebar-item ${active ? 'cn-sidebar-active' : ''} ${className}`.trim(), role: "menuitem", ...props, children: content }));
        }
        return ((0, jsx_runtime_1.jsx)("div", { className: `cn-sidebar-item ${active ? 'cn-sidebar-active' : ''} ${className}`.trim(), role: "menuitem", ...props, children: content }));
    },
});
exports.Sidebar.displayName = 'Sidebar';
exports.Sidebar.Item.displayName = 'SidebarItem';
exports.default = exports.Sidebar;
//# sourceMappingURL=Sidebar.js.map