"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Footer = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const safeHref_1 = require("../utils/safeHref");
const Footer = ({ links, copyright, children, className = '', ...props }) => {
    return ((0, jsx_runtime_1.jsx)("footer", { className: `cn-footer ${className}`.trim(), ...props, children: (0, jsx_runtime_1.jsxs)("div", { className: "cn-footer-content", children: [links && ((0, jsx_runtime_1.jsx)("div", { className: "cn-footer-links", children: links.map((link, idx) => ((0, jsx_runtime_1.jsx)("a", { href: (0, safeHref_1.safeHref)(link.href), className: "cn-footer-link", children: link.label }, idx))) })), copyright && (0, jsx_runtime_1.jsx)("div", { className: "cn-footer-copyright", children: copyright }), children] }) }));
};
exports.Footer = Footer;
exports.Footer.displayName = 'Footer';
exports.default = exports.Footer;
//# sourceMappingURL=Footer.js.map