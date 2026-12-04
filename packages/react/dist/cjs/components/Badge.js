"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Badge = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const Badge = ({ children, variant = 'default', solid = false, className = '', ...props }) => {
    const variantClass = variant !== 'default' ? `cn-badge-${variant}` : '';
    const solidClass = solid ? 'cn-badge-solid' : '';
    return ((0, jsx_runtime_1.jsx)("span", { className: `cn-badge ${variantClass} ${solidClass} ${className}`.trim(), ...props, children: children }));
};
exports.Badge = Badge;
exports.Badge.displayName = 'Badge';
exports.default = exports.Badge;
//# sourceMappingURL=Badge.js.map