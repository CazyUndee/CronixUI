import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export const List = ({ children, className = '', ...props }) => {
    return (_jsx("div", { className: `cn-list ${className}`.trim(), role: "list", ...props, children: children }));
};
List.displayName = 'List';
export const ListItem = ({ children, icon, title, subtitle, actions, clickable = false, onClick, className = '', ...props }) => {
    return (_jsxs("div", { className: `cn-list-item ${clickable ? 'cn-list-item-clickable' : ''} ${className}`.trim(), onClick: onClick, role: clickable ? 'button' : 'listitem', tabIndex: clickable ? 0 : undefined, ...props, children: [icon && _jsx("div", { className: "cn-list-item-icon", children: icon }), _jsxs("div", { className: "cn-list-item-content", children: [title && _jsx("div", { className: "cn-list-item-title", children: title }), subtitle && _jsx("div", { className: "cn-list-item-subtitle", children: subtitle }), children] }), actions && _jsx("div", { className: "cn-list-item-actions", children: actions })] }));
};
ListItem.displayName = 'ListItem';
export default List;
//# sourceMappingURL=List.js.map