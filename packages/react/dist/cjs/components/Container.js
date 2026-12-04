"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Container = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const Container = ({ size = 'md', children, className = '', ...props }) => {
    const sizeClass = size !== 'md' ? `cn-container-${size}` : '';
    return ((0, jsx_runtime_1.jsx)("div", { className: `cn-container ${sizeClass} ${className}`.trim(), ...props, children: children }));
};
exports.Container = Container;
exports.Container.displayName = 'Container';
exports.default = exports.Container;
//# sourceMappingURL=Container.js.map