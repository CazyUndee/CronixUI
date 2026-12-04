import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export const Tag = ({ children, onRemove, className = '', ...props }) => {
    return (_jsxs("div", { className: `cn-tag ${className}`.trim(), ...props, children: [_jsx("span", { children: children }), onRemove && (_jsx("button", { className: "cn-tag-remove", onClick: onRemove, "aria-label": "Remove", children: _jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", children: [_jsx("line", { x1: "18", y1: "6", x2: "6", y2: "18" }), _jsx("line", { x1: "6", y1: "6", x2: "18", y2: "18" })] }) }))] }));
};
Tag.displayName = 'Tag';
export default Tag;
//# sourceMappingURL=Tag.js.map