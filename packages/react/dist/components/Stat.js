import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export const Stat = ({ value, label, delta, deltaType = 'up', className = '', ...props }) => {
    return (_jsxs("div", { className: `cn-stat ${className}`.trim(), ...props, children: [_jsx("div", { className: "cn-stat-value", children: value }), label && _jsx("div", { className: "cn-stat-label", children: label }), delta && (_jsxs("div", { className: `cn-stat-delta cn-stat-delta-${deltaType}`.trim(), children: [deltaType === 'up' ? '↑' : '↓', " ", delta] }))] }));
};
Stat.displayName = 'Stat';
export default Stat;
//# sourceMappingURL=Stat.js.map