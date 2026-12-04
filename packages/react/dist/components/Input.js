import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from 'react';
export const Input = React.forwardRef(({ size = 'md', error = false, icon, action, className = '', ...props }, ref) => {
    const sizeClass = size !== 'md' ? `cn-input-${size}` : '';
    if (icon) {
        return (_jsxs("div", { className: "cn-input-icon-wrapper", children: [_jsx("div", { className: "cn-input-icon", children: icon }), _jsx("input", { ref: ref, className: `cn-input ${sizeClass} ${error ? 'cn-input-error' : ''} ${className}`.trim(), ...props })] }));
    }
    if (action) {
        return (_jsxs("div", { className: "cn-input-action-wrapper", children: [_jsx("input", { ref: ref, className: `cn-input ${sizeClass} ${error ? 'cn-input-error' : ''} ${className}`.trim(), ...props }), _jsx("div", { className: "cn-input-action", children: action })] }));
    }
    return (_jsx("input", { ref: ref, className: `cn-input ${sizeClass} ${error ? 'cn-input-error' : ''} ${className}`.trim(), ...props }));
});
Input.displayName = 'Input';
export default Input;
//# sourceMappingURL=Input.js.map