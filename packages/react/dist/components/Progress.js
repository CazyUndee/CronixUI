import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export const Progress = ({ value = 0, max = 100, showLabel = false, label, variant = 'default', size = 'md', className = '', ...props }) => {
    const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
    return (_jsxs("div", { className: className, ...props, children: [showLabel && (_jsx("div", { className: "cn-progress-label", children: _jsx("span", { children: label ?? `${percentage.toFixed(0)}%` }) })), _jsx("div", { className: `cn-progress ${size !== 'md' ? `cn-progress-${size}` : ''} ${variant !== 'default' ? `cn-progress-${variant}` : ''}`.trim(), role: "progressbar", "aria-valuenow": percentage, "aria-valuemin": 0, "aria-valuemax": 100, children: _jsx("div", { className: "cn-progress-bar", style: { width: `${percentage}%` } }) })] }));
};
Progress.displayName = 'Progress';
export default Progress;
//# sourceMappingURL=Progress.js.map