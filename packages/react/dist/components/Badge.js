import { jsx as _jsx } from "react/jsx-runtime";
export const Badge = ({ children, variant = 'default', solid = false, className = '', ...props }) => {
    const variantClass = variant !== 'default' ? `cn-badge-${variant}` : '';
    const solidClass = solid ? 'cn-badge-solid' : '';
    return (_jsx("span", { className: `cn-badge ${variantClass} ${solidClass} ${className}`.trim(), ...props, children: children }));
};
Badge.displayName = 'Badge';
export default Badge;
//# sourceMappingURL=Badge.js.map