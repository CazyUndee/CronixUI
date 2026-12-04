"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Timeline = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const Timeline = ({ items, className = '', ...props }) => {
    return ((0, jsx_runtime_1.jsx)("div", { className: `cn-timeline ${className}`.trim(), ...props, children: items.map((item, index) => ((0, jsx_runtime_1.jsxs)("div", { className: `cn-timeline-item ${item.variant || 'default'}`, children: [(0, jsx_runtime_1.jsxs)("div", { className: "cn-timeline-connector", children: [(0, jsx_runtime_1.jsx)("div", { className: "cn-timeline-dot", children: item.icon || (0, jsx_runtime_1.jsx)("span", { className: "cn-timeline-dot-inner" }) }), index < items.length - 1 && (0, jsx_runtime_1.jsx)("div", { className: "cn-timeline-line" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "cn-timeline-content", children: [(0, jsx_runtime_1.jsxs)("div", { className: "cn-timeline-header", children: [(0, jsx_runtime_1.jsx)("span", { className: "cn-timeline-title", children: item.title }), item.timestamp && ((0, jsx_runtime_1.jsx)("span", { className: "cn-timeline-timestamp", children: item.timestamp }))] }), item.description && ((0, jsx_runtime_1.jsx)("div", { className: "cn-timeline-description", children: item.description }))] })] }, index))) }));
};
exports.Timeline = Timeline;
exports.Timeline.displayName = 'Timeline';
exports.default = exports.Timeline;
//# sourceMappingURL=Timeline.js.map