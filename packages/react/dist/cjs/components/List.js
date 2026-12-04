"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ListItem = exports.List = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const List = ({ children, className = '', ...props }) => {
    return ((0, jsx_runtime_1.jsx)("div", { className: `cn-list ${className}`.trim(), role: "list", ...props, children: children }));
};
exports.List = List;
exports.List.displayName = 'List';
const ListItem = ({ children, icon, title, subtitle, actions, clickable = false, onClick, className = '', ...props }) => {
    return ((0, jsx_runtime_1.jsxs)("div", { className: `cn-list-item ${clickable ? 'cn-list-item-clickable' : ''} ${className}`.trim(), onClick: onClick, role: clickable ? 'button' : 'listitem', tabIndex: clickable ? 0 : undefined, ...props, children: [icon && (0, jsx_runtime_1.jsx)("div", { className: "cn-list-item-icon", children: icon }), (0, jsx_runtime_1.jsxs)("div", { className: "cn-list-item-content", children: [title && (0, jsx_runtime_1.jsx)("div", { className: "cn-list-item-title", children: title }), subtitle && (0, jsx_runtime_1.jsx)("div", { className: "cn-list-item-subtitle", children: subtitle }), children] }), actions && (0, jsx_runtime_1.jsx)("div", { className: "cn-list-item-actions", children: actions })] }));
};
exports.ListItem = ListItem;
exports.ListItem.displayName = 'ListItem';
exports.default = exports.List;
//# sourceMappingURL=List.js.map