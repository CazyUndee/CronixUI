"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmptyState = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const EmptyState = ({ icon, title, description, action, className = '', ...props }) => {
    return ((0, jsx_runtime_1.jsxs)("div", { className: `cn-empty-state ${className}`.trim(), ...props, children: [icon && (0, jsx_runtime_1.jsx)("div", { className: "cn-empty-state-icon", children: icon }), (0, jsx_runtime_1.jsx)("div", { className: "cn-empty-state-title", children: title }), description && (0, jsx_runtime_1.jsx)("div", { className: "cn-empty-state-description", children: description }), action && (0, jsx_runtime_1.jsx)("div", { className: "cn-empty-state-action", children: action })] }));
};
exports.EmptyState = EmptyState;
exports.EmptyState.displayName = 'EmptyState';
exports.default = exports.EmptyState;
//# sourceMappingURL=EmptyState.js.map