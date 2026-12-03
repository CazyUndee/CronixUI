import { jsx as _jsx } from "react/jsx-runtime";
export const Container = ({ size = 'md', children, className = '', ...props }) => {
    const sizeClass = size !== 'md' ? `cn-container-${size}` : '';
    return (_jsx("div", { className: `cn-container ${sizeClass} ${className}`.trim(), ...props, children: children }));
};
Container.displayName = 'Container';
export default Container;
//# sourceMappingURL=Container.js.map