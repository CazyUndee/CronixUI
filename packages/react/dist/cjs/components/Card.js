"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Card = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
exports.Card = Object.assign(({ children, clickable = false, className = '', ...props }) => {
    return ((0, jsx_runtime_1.jsx)("div", { className: `cn-card ${clickable ? 'cn-card-clickable' : ''} ${className}`.trim(), ...props, children: children }));
}, {
    Header: ({ children, className = '', ...props }) => ((0, jsx_runtime_1.jsx)("div", { className: `cn-card-header ${className}`.trim(), ...props, children: children })),
    Body: ({ children, className = '', ...props }) => ((0, jsx_runtime_1.jsx)("div", { className: `cn-card-body ${className}`.trim(), ...props, children: children })),
    Footer: ({ children, className = '', ...props }) => ((0, jsx_runtime_1.jsx)("div", { className: `cn-card-footer ${className}`.trim(), ...props, children: children })),
    Icon: ({ children, className = '', ...props }) => ((0, jsx_runtime_1.jsx)("div", { className: `cn-card-icon ${className}`.trim(), ...props, children: children })),
    Title: ({ children, className = '', ...props }) => ((0, jsx_runtime_1.jsx)("div", { className: `cn-card-title ${className}`.trim(), ...props, children: children })),
    Subtitle: ({ children, className = '', ...props }) => ((0, jsx_runtime_1.jsx)("div", { className: `cn-card-subtitle ${className}`.trim(), ...props, children: children })),
});
exports.Card.displayName = 'Card';
exports.Card.Header.displayName = 'Card.Header';
exports.Card.Body.displayName = 'Card.Body';
exports.Card.Footer.displayName = 'Card.Footer';
exports.Card.Icon.displayName = 'Card.Icon';
exports.Card.Title.displayName = 'Card.Title';
exports.Card.Subtitle.displayName = 'Card.Subtitle';
exports.default = exports.Card;
//# sourceMappingURL=Card.js.map