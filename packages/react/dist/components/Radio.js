import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from 'react';
export const Radio = React.forwardRef(({ checked = false, onChange, disabled = false, children, name, className = '', ...props }, ref) => {
    return (_jsxs("label", { className: `cn-radio ${disabled ? 'disabled' : ''} ${className}`.trim(), children: [_jsx("input", { ref: ref, type: "radio", checked: checked, onChange: (e) => onChange?.(e.target.checked), disabled: disabled, name: name, ...props }), _jsx("span", { className: "cn-radio-box" }), children && _jsx("span", { className: "cn-radio-label", children: children })] }));
});
Radio.displayName = 'Radio';
export const RadioGroup = ({ children, name, value, onChange, className = '', }) => {
    return (_jsx("div", { className: className, role: "radiogroup", children: React.Children.map(children, (child) => {
            if (React.isValidElement(child) && child.type === Radio) {
                return React.cloneElement(child, {
                    name,
                    checked: child.props.value === value,
                    onChange: () => onChange?.(child.props.value),
                });
            }
            return child;
        }) }));
};
RadioGroup.displayName = 'RadioGroup';
export default Radio;
//# sourceMappingURL=Radio.js.map