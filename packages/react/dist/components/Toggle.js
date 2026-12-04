import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from 'react';
export const Toggle = ({ on: controlledOn, onChange, disabled = false, size = 'md', label, className = '', }) => {
    const [internalOn, setInternalOn] = React.useState(false);
    const isOn = controlledOn !== undefined ? controlledOn : internalOn;
    const handleToggle = () => {
        if (disabled)
            return;
        if (onChange) {
            onChange(!controlledOn);
        }
        else {
            setInternalOn(!internalOn);
        }
    };
    const sizeClass = size === 'sm' ? 'cn-toggle-sm' : size === 'lg' ? 'cn-toggle-lg' : '';
    return (_jsxs("label", { className: `cn-toggle-wrapper ${className}`.trim(), children: [_jsx("div", { className: `cn-toggle ${isOn ? 'on' : ''} ${sizeClass} ${disabled ? 'disabled' : ''}`.trim(), onClick: handleToggle, role: "switch", "aria-checked": isOn, "aria-disabled": disabled, tabIndex: disabled ? -1 : 0, onKeyDown: (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleToggle();
                    }
                } }), label && _jsx("span", { className: "cn-toggle-label", children: label })] }));
};
Toggle.displayName = 'Toggle';
export default Toggle;
//# sourceMappingURL=Toggle.js.map