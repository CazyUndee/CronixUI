import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export const EmptyState = ({ icon, title, description, action, className = '', ...props }) => {
    return (_jsxs("div", { className: `cn-empty-state ${className}`.trim(), ...props, children: [icon && _jsx("div", { className: "cn-empty-state-icon", children: icon }), _jsx("div", { className: "cn-empty-state-title", children: title }), description && _jsx("div", { className: "cn-empty-state-description", children: description }), action && _jsx("div", { className: "cn-empty-state-action", children: action })] }));
};
EmptyState.displayName = 'EmptyState';
export default EmptyState;
//# sourceMappingURL=EmptyState.js.map