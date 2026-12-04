import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export const FormGroup = ({ children, label, error, help, required = false, className = '', ...props }) => {
    return (_jsxs("div", { className: `cn-form-group ${className}`.trim(), ...props, children: [label && (_jsxs("label", { className: "cn-form-label", children: [label, required && _jsx("span", { style: { color: 'var(--cn-error-text)', marginLeft: 'var(--cn-space-1)' }, children: "*" })] })), children, error && _jsx("div", { className: "cn-form-error", children: error }), !error && help && _jsx("div", { className: "cn-form-help", children: help })] }));
};
FormGroup.displayName = 'FormGroup';
export default FormGroup;
//# sourceMappingURL=FormGroup.js.map