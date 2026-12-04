"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Stat = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const Stat = ({ value, label, delta, deltaType = 'up', className = '', ...props }) => {
    return ((0, jsx_runtime_1.jsxs)("div", { className: `cn-stat ${className}`.trim(), ...props, children: [(0, jsx_runtime_1.jsx)("div", { className: "cn-stat-value", children: value }), label && (0, jsx_runtime_1.jsx)("div", { className: "cn-stat-label", children: label }), delta && ((0, jsx_runtime_1.jsxs)("div", { className: `cn-stat-delta cn-stat-delta-${deltaType}`.trim(), children: [deltaType === 'up' ? '↑' : '↓', " ", delta] }))] }));
};
exports.Stat = Stat;
exports.Stat.displayName = 'Stat';
exports.default = exports.Stat;
//# sourceMappingURL=Stat.js.map