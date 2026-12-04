import { jsx as _jsx } from "react/jsx-runtime";
export const Spinner = ({ size = 'md', className = '', ...props }) => {
    const sizeClass = size !== 'md' ? `cn-spinner-${size}` : '';
    return (_jsx("div", { className: `cn-spinner ${sizeClass} ${className}`.trim(), role: "status", "aria-label": "Loading", ...props }));
};
Spinner.displayName = 'Spinner';
export default Spinner;
//# sourceMappingURL=Spinner.js.map