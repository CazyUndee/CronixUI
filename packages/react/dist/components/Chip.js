import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export const Chip = ({ children, variant = 'default', size = 'md', selected = false, onRemove, onClick, className = '', ...props }) => {
    return (_jsxs("span", { className: `cn-chip cn-chip-${variant} cn-chip-${size} ${selected ? 'cn-chip-selected' : ''} ${className}`.trim(), onClick: onClick, role: onClick ? 'button' : undefined, tabIndex: onClick ? 0 : undefined, ...props, children: [children, onRemove && (_jsx("button", { className: "cn-chip-remove", onClick: (e) => { e.stopPropagation(); onRemove(); }, "aria-label": "Remove", children: "\u00D7" }))] }));
};
Chip.displayName = 'Chip';
export default Chip;
//# sourceMappingURL=Chip.js.map