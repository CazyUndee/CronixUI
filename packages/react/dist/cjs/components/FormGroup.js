"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FormGroup = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const FormGroup = ({ children, label, error, help, required = false, className = '', ...props }) => {
    return ((0, jsx_runtime_1.jsxs)("div", { className: `cn-form-group ${className}`.trim(), ...props, children: [label && ((0, jsx_runtime_1.jsxs)("label", { className: "cn-form-label", children: [label, required && (0, jsx_runtime_1.jsx)("span", { style: { color: 'var(--cn-error-text)', marginLeft: 'var(--cn-space-1)' }, children: "*" })] })), children, error && (0, jsx_runtime_1.jsx)("div", { className: "cn-form-error", children: error }), !error && help && (0, jsx_runtime_1.jsx)("div", { className: "cn-form-help", children: help })] }));
};
exports.FormGroup = FormGroup;
exports.FormGroup.displayName = 'FormGroup';
exports.default = exports.FormGroup;
//# sourceMappingURL=FormGroup.js.map