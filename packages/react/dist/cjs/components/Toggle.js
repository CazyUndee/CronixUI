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
exports.Toggle = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const Toggle = ({ on: controlledOn, onChange, disabled = false, size = 'md', label, className = '', }) => {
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
    return ((0, jsx_runtime_1.jsxs)("label", { className: `cn-toggle-wrapper ${className}`.trim(), children: [(0, jsx_runtime_1.jsx)("div", { className: `cn-toggle ${isOn ? 'on' : ''} ${sizeClass} ${disabled ? 'disabled' : ''}`.trim(), onClick: handleToggle, role: "switch", "aria-checked": isOn, "aria-disabled": disabled, tabIndex: disabled ? -1 : 0, onKeyDown: (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleToggle();
                    }
                } }), label && (0, jsx_runtime_1.jsx)("span", { className: "cn-toggle-label", children: label })] }));
};
exports.Toggle = Toggle;
exports.Toggle.displayName = 'Toggle';
exports.default = exports.Toggle;
//# sourceMappingURL=Toggle.js.map