import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { safeHref } from '../utils/safeHref.js';
export const Footer = ({ links, copyright, children, className = '', ...props }) => {
    return (_jsx("footer", { className: `cn-footer ${className}`.trim(), ...props, children: _jsxs("div", { className: "cn-footer-content", children: [links && (_jsx("div", { className: "cn-footer-links", children: links.map((link, idx) => (_jsx("a", { href: safeHref(link.href), className: "cn-footer-link", children: link.label }, idx))) })), copyright && _jsx("div", { className: "cn-footer-copyright", children: copyright }), children] }) }));
};
Footer.displayName = 'Footer';
export default Footer;
//# sourceMappingURL=Footer.js.map