"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Spinner = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const Spinner = ({ size = 'md', className = '', ...props }) => {
    const sizeClass = size !== 'md' ? `cn-spinner-${size}` : '';
    return ((0, jsx_runtime_1.jsx)("div", { className: `cn-spinner ${sizeClass} ${className}`.trim(), role: "status", "aria-label": "Loading", ...props }));
};
exports.Spinner = Spinner;
exports.Spinner.displayName = 'Spinner';
exports.default = exports.Spinner;
//# sourceMappingURL=Spinner.js.map