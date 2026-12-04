"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Divider = exports.HStack = exports.Stack = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const Stack = ({ children, spacing = '4', className = '', ...props }) => {
    return ((0, jsx_runtime_1.jsx)("div", { className: `cn-stack cn-stack-${spacing} ${className}`.trim(), ...props, children: children }));
};
exports.Stack = Stack;
exports.Stack.displayName = 'Stack';
const HStack = ({ children, spacing = '4', className = '', ...props }) => {
    return ((0, jsx_runtime_1.jsx)("div", { className: `cn-hstack cn-hstack-${spacing} ${className}`.trim(), ...props, children: children }));
};
exports.HStack = HStack;
exports.HStack.displayName = 'HStack';
const Divider = ({ className = '', orientation = 'horizontal', style, ...props }) => {
    const dividerStyle = orientation === 'vertical'
        ? { width: '1px', height: 'auto', minHeight: '100%', borderRight: 'none', borderBottom: '1px solid var(--cn-border)', ...style }
        : { height: '1px', border: 'none', backgroundColor: 'var(--cn-border)', ...style };
    return ((0, jsx_runtime_1.jsx)("hr", { className: `cn-divider ${className}`.trim(), style: dividerStyle, role: "separator", ...props }));
};
exports.Divider = Divider;
exports.Divider.displayName = 'Divider';
exports.default = exports.Stack;
//# sourceMappingURL=Stack.js.map