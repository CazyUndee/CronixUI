"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Progress = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const Progress = ({ value = 0, max = 100, showLabel = false, label, variant = 'default', size = 'md', className = '', ...props }) => {
    const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
    return ((0, jsx_runtime_1.jsxs)("div", { className: className, ...props, children: [showLabel && ((0, jsx_runtime_1.jsx)("div", { className: "cn-progress-label", children: (0, jsx_runtime_1.jsx)("span", { children: label ?? `${percentage.toFixed(0)}%` }) })), (0, jsx_runtime_1.jsx)("div", { className: `cn-progress ${size !== 'md' ? `cn-progress-${size}` : ''} ${variant !== 'default' ? `cn-progress-${variant}` : ''}`.trim(), role: "progressbar", "aria-valuenow": percentage, "aria-valuemin": 0, "aria-valuemax": 100, children: (0, jsx_runtime_1.jsx)("div", { className: "cn-progress-bar", style: { width: `${percentage}%` } }) })] }));
};
exports.Progress = Progress;
exports.Progress.displayName = 'Progress';
exports.default = exports.Progress;
//# sourceMappingURL=Progress.js.map