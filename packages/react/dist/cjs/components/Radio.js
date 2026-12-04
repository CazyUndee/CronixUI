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
exports.RadioGroup = exports.Radio = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
exports.Radio = React.forwardRef(({ checked = false, onChange, disabled = false, children, name, className = '', ...props }, ref) => {
    return ((0, jsx_runtime_1.jsxs)("label", { className: `cn-radio ${disabled ? 'disabled' : ''} ${className}`.trim(), children: [(0, jsx_runtime_1.jsx)("input", { ref: ref, type: "radio", checked: checked, onChange: (e) => onChange?.(e.target.checked), disabled: disabled, name: name, ...props }), (0, jsx_runtime_1.jsx)("span", { className: "cn-radio-box" }), children && (0, jsx_runtime_1.jsx)("span", { className: "cn-radio-label", children: children })] }));
});
exports.Radio.displayName = 'Radio';
const RadioGroup = ({ children, name, value, onChange, className = '', }) => {
    return ((0, jsx_runtime_1.jsx)("div", { className: className, role: "radiogroup", children: React.Children.map(children, (child) => {
            if (React.isValidElement(child) && child.type === exports.Radio) {
                return React.cloneElement(child, {
                    name,
                    checked: child.props.value === value,
                    onChange: () => onChange?.(child.props.value),
                });
            }
            return child;
        }) }));
};
exports.RadioGroup = RadioGroup;
exports.RadioGroup.displayName = 'RadioGroup';
exports.default = exports.Radio;
//# sourceMappingURL=Radio.js.map