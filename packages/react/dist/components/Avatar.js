import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from 'react';
export const Avatar = ({ src, alt = '', initials, size = 'md', className = '', ...props }) => {
    const sizeClass = size !== 'md' ? `cn-avatar-${size}` : '';
    return (_jsx("div", { className: `cn-avatar ${sizeClass} ${className}`.trim(), ...props, children: src ? (_jsx("img", { src: src, alt: alt })) : initials ? (initials) : null }));
};
Avatar.displayName = 'Avatar';
export const AvatarGroup = ({ children, max, className = '', ...props }) => {
    const items = React.Children.toArray(children);
    const visible = max ? items.slice(0, max) : items;
    const remaining = max ? items.length - max : 0;
    return (_jsxs("div", { className: `cn-avatar-group ${className}`.trim(), ...props, children: [visible, remaining > 0 && _jsxs("div", { className: "cn-avatar", children: ["+", remaining] })] }));
};
AvatarGroup.displayName = 'AvatarGroup';
export default Avatar;
//# sourceMappingURL=Avatar.js.map