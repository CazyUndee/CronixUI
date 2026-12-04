import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export const Timeline = ({ items, className = '', ...props }) => {
    return (_jsx("div", { className: `cn-timeline ${className}`.trim(), ...props, children: items.map((item, index) => (_jsxs("div", { className: `cn-timeline-item ${item.variant || 'default'}`, children: [_jsxs("div", { className: "cn-timeline-connector", children: [_jsx("div", { className: "cn-timeline-dot", children: item.icon || _jsx("span", { className: "cn-timeline-dot-inner" }) }), index < items.length - 1 && _jsx("div", { className: "cn-timeline-line" })] }), _jsxs("div", { className: "cn-timeline-content", children: [_jsxs("div", { className: "cn-timeline-header", children: [_jsx("span", { className: "cn-timeline-title", children: item.title }), item.timestamp && (_jsx("span", { className: "cn-timeline-timestamp", children: item.timestamp }))] }), item.description && (_jsx("div", { className: "cn-timeline-description", children: item.description }))] })] }, index))) }));
};
Timeline.displayName = 'Timeline';
export default Timeline;
//# sourceMappingURL=Timeline.js.map