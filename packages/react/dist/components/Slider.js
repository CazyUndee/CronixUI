import { jsx as _jsx } from "react/jsx-runtime";
import * as React from 'react';
export const Slider = React.forwardRef(({ value = 0, min = 0, max = 100, step = 1, onChange, disabled = false, className = '', ...props }, ref) => {
    return (_jsx("input", { ref: ref, type: "range", className: `cn-slider ${className}`.trim(), value: value, min: min, max: max, step: step, onChange: (e) => onChange?.(Number(e.target.value)), disabled: disabled, "aria-valuemin": min, "aria-valuemax": max, "aria-valuenow": value, "aria-valuetext": `${value}`, ...props }));
});
Slider.displayName = 'Slider';
export default Slider;
//# sourceMappingURL=Slider.js.map