import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from 'react';
export const Checkbox = React.forwardRef(({ checked = false, onChange, disabled = false, children, label, className = '', ...props }, ref) => {
    return (_jsxs("label", { className: `cn-checkbox ${disabled ? 'disabled' : ''} ${className}`.trim(), children: [_jsx("input", { ref: ref, type: "checkbox", checked: checked, onChange: (e) => onChange?.(e.target.checked), disabled: disabled, ...props }), _jsx("span", { className: "cn-checkbox-box" }), (label || children) && _jsx("span", { className: "cn-checkbox-label", children: label || children })] }));
});
Checkbox.displayName = 'Checkbox';
export default Checkbox;
//# sourceMappingURL=Checkbox.js.map