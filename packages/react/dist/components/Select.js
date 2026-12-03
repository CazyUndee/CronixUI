import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from 'react';
export const Select = React.forwardRef(({ options = [], value, onChange, placeholder = 'Select...', disabled = false, className = '', ...props }, ref) => {
    return (_jsx("div", { className: `cn-select-wrapper ${className}`.trim(), children: _jsxs("select", { ref: ref, className: "cn-select", value: value, onChange: (e) => onChange?.(e.target.value), disabled: disabled, ...props, children: [placeholder && _jsx("option", { value: "", disabled: true, children: placeholder }), options.map((opt, idx) => (_jsx("option", { value: opt.value, children: opt.label }, idx)))] }) }));
});
Select.displayName = 'Select';
export default Select;
//# sourceMappingURL=Select.js.map