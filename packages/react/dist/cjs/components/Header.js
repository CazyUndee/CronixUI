"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Header = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const Header = ({ brand, nav, actions, children, className = '', ...props }) => {
    return ((0, jsx_runtime_1.jsxs)("header", { className: `cn-header ${className}`.trim(), ...props, children: [brand && (0, jsx_runtime_1.jsx)("div", { className: "cn-header-brand", children: brand }), nav && (0, jsx_runtime_1.jsx)("div", { className: "cn-header-nav", children: nav }), actions && (0, jsx_runtime_1.jsx)("div", { className: "cn-header-actions", children: actions }), children] }));
};
exports.Header = Header;
exports.Header.displayName = 'Header';
exports.default = exports.Header;
//# sourceMappingURL=Header.js.map