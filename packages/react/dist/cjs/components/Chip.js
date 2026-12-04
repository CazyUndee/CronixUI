"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Chip = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const Chip = ({ children, variant = 'default', size = 'md', selected = false, onRemove, onClick, className = '', ...props }) => {
    return ((0, jsx_runtime_1.jsxs)("span", { className: `cn-chip cn-chip-${variant} cn-chip-${size} ${selected ? 'cn-chip-selected' : ''} ${className}`.trim(), onClick: onClick, role: onClick ? 'button' : undefined, tabIndex: onClick ? 0 : undefined, ...props, children: [children, onRemove && ((0, jsx_runtime_1.jsx)("button", { className: "cn-chip-remove", onClick: (e) => { e.stopPropagation(); onRemove(); }, "aria-label": "Remove", children: "\u00D7" }))] }));
};
exports.Chip = Chip;
exports.Chip.displayName = 'Chip';
exports.default = exports.Chip;
//# sourceMappingURL=Chip.js.map