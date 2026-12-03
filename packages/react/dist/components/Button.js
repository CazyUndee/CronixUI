import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from 'react';
export const Button = Object.assign(React.forwardRef(({ children, variant = 'default', size = 'md', icon = false, disabled = false, loading = false, className = '', ...props }, ref) => {
    const variantClass = variant !== 'default' ? `cn-btn-${variant}` : '';
    const sizeClass = size !== 'md' ? `cn-btn-${size}` : '';
    const iconClass = icon ? 'cn-btn-icon' : '';
    return (_jsxs("button", { ref: ref, className: `cn-btn ${variantClass} ${sizeClass} ${iconClass} ${className}`.trim(), disabled: disabled || loading, "aria-busy": loading, ...props, children: [loading && _jsx("span", { className: "cn-btn-spinner", "aria-hidden": "true", children: "\u23F3" }), children] }));
}), {
    Group: ({ children, className = '', ...props }) => (_jsx("div", { className: `cn-btn-group ${className}`.trim(), ...props, children: children })),
});
Button.displayName = 'Button';
Button.Group.displayName = 'Button.Group';
export default Button;
//# sourceMappingURL=Button.js.map