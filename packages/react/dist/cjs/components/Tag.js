"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Tag = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const Tag = ({ children, onRemove, className = '', ...props }) => {
    return ((0, jsx_runtime_1.jsxs)("div", { className: `cn-tag ${className}`.trim(), ...props, children: [(0, jsx_runtime_1.jsx)("span", { children: children }), onRemove && ((0, jsx_runtime_1.jsx)("button", { className: "cn-tag-remove", onClick: onRemove, "aria-label": "Remove", children: (0, jsx_runtime_1.jsxs)("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", children: [(0, jsx_runtime_1.jsx)("line", { x1: "18", y1: "6", x2: "6", y2: "18" }), (0, jsx_runtime_1.jsx)("line", { x1: "6", y1: "6", x2: "18", y2: "18" })] }) }))] }));
};
exports.Tag = Tag;
exports.Tag.displayName = 'Tag';
exports.default = exports.Tag;
//# sourceMappingURL=Tag.js.map