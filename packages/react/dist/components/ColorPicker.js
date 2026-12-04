import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from 'react';
const DEFAULT_PRESETS = [
    '#6B2323', '#8B3A3A', '#C97A7A', '#1A1A1A', '#2A2A2A',
    '#FFFFFF', '#3B7A3B', '#2A6B23', '#6B5A23', '#23356B',
];
export const ColorPicker = ({ value = '#6B2323', onChange, presets = DEFAULT_PRESETS, showInput = true, }) => {
    const [currentColor, setCurrentColor] = React.useState(value);
    const handleChange = (color) => {
        setCurrentColor(color);
        onChange?.(color);
    };
    return (_jsxs("div", { className: "cn-colorpicker", children: [_jsx("div", { className: "cn-colorpicker-preview", style: { backgroundColor: currentColor } }), _jsx("div", { className: "cn-colorpicker-presets", role: "radiogroup", "aria-label": "Color presets", children: presets.map((preset) => (_jsx("button", { className: `cn-colorpicker-swatch ${preset === currentColor ? 'cn-colorpicker-swatch-active' : ''}`, style: { backgroundColor: preset }, onClick: () => handleChange(preset), role: "radio", "aria-checked": preset === currentColor, "aria-label": `Color ${preset}` }, preset))) }), showInput && (_jsx("input", { type: "color", className: "cn-colorpicker-input", value: currentColor, onChange: (e) => handleChange(e.target.value) }))] }));
};
ColorPicker.displayName = 'ColorPicker';
export default ColorPicker;
//# sourceMappingURL=ColorPicker.js.map