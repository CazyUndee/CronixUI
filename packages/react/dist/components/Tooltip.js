import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from 'react';
export const Tooltip = ({ children, content, position = 'top', className = '', }) => {
    const positionClass = position !== 'top' ? `cn-tooltip-${position}` : '';
    const tooltipId = React.useId();
    return (_jsxs("div", { className: `cn-tooltip ${positionClass} ${className}`.trim(), children: [_jsx("span", { "aria-describedby": tooltipId, children: children }), _jsx("div", { className: "cn-tooltip-content", id: tooltipId, role: "tooltip", children: content })] }));
};
Tooltip.displayName = 'Tooltip';
export default Tooltip;
//# sourceMappingURL=Tooltip.js.map