import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export const Header = ({ brand, nav, actions, children, className = '', ...props }) => {
    return (_jsxs("header", { className: `cn-header ${className}`.trim(), ...props, children: [brand && _jsx("div", { className: "cn-header-brand", children: brand }), nav && _jsx("div", { className: "cn-header-nav", children: nav }), actions && _jsx("div", { className: "cn-header-actions", children: actions }), children] }));
};
Header.displayName = 'Header';
export default Header;
//# sourceMappingURL=Header.js.map