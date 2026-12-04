"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ColorPicker = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const DEFAULT_PRESETS = [
    '#6B2323', '#8B3A3A', '#C97A7A', '#1A1A1A', '#2A2A2A',
    '#FFFFFF', '#3B7A3B', '#2A6B23', '#6B5A23', '#23356B',
];
const ColorPicker = ({ value = '#6B2323', onChange, presets = DEFAULT_PRESETS, showInput = true, }) => {
    const [currentColor, setCurrentColor] = React.useState(value);
    const handleChange = (color) => {
        setCurrentColor(color);
        onChange?.(color);
    };
    return ((0, jsx_runtime_1.jsxs)("div", { className: "cn-colorpicker", children: [(0, jsx_runtime_1.jsx)("div", { className: "cn-colorpicker-preview", style: { backgroundColor: currentColor } }), (0, jsx_runtime_1.jsx)("div", { className: "cn-colorpicker-presets", role: "radiogroup", "aria-label": "Color presets", children: presets.map((preset) => ((0, jsx_runtime_1.jsx)("button", { className: `cn-colorpicker-swatch ${preset === currentColor ? 'cn-colorpicker-swatch-active' : ''}`, style: { backgroundColor: preset }, onClick: () => handleChange(preset), role: "radio", "aria-checked": preset === currentColor, "aria-label": `Color ${preset}` }, preset))) }), showInput && ((0, jsx_runtime_1.jsx)("input", { type: "color", className: "cn-colorpicker-input", value: currentColor, onChange: (e) => handleChange(e.target.value) }))] }));
};
exports.ColorPicker = ColorPicker;
exports.ColorPicker.displayName = 'ColorPicker';
exports.default = exports.ColorPicker;
//# sourceMappingURL=ColorPicker.js.map