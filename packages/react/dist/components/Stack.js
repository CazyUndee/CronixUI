import { jsx as _jsx } from "react/jsx-runtime";
export const Stack = ({ children, spacing = '4', className = '', ...props }) => {
    return (_jsx("div", { className: `cn-stack cn-stack-${spacing} ${className}`.trim(), ...props, children: children }));
};
Stack.displayName = 'Stack';
export const HStack = ({ children, spacing = '4', className = '', ...props }) => {
    return (_jsx("div", { className: `cn-hstack cn-hstack-${spacing} ${className}`.trim(), ...props, children: children }));
};
HStack.displayName = 'HStack';
export const Divider = ({ className = '', orientation = 'horizontal', style, ...props }) => {
    const dividerStyle = orientation === 'vertical'
        ? { width: '1px', height: 'auto', minHeight: '100%', borderRight: 'none', borderBottom: '1px solid var(--cn-border)', ...style }
        : { height: '1px', border: 'none', backgroundColor: 'var(--cn-border)', ...style };
    return (_jsx("hr", { className: `cn-divider ${className}`.trim(), style: dividerStyle, role: "separator", ...props }));
};
Divider.displayName = 'Divider';
export default Stack;
//# sourceMappingURL=Stack.js.map