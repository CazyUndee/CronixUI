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
exports.Input = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
exports.Input = React.forwardRef(({ size = 'md', error = false, icon, action, className = '', ...props }, ref) => {
    const sizeClass = size !== 'md' ? `cn-input-${size}` : '';
    if (icon) {
        return ((0, jsx_runtime_1.jsxs)("div", { className: "cn-input-icon-wrapper", children: [(0, jsx_runtime_1.jsx)("div", { className: "cn-input-icon", children: icon }), (0, jsx_runtime_1.jsx)("input", { ref: ref, className: `cn-input ${sizeClass} ${error ? 'cn-input-error' : ''} ${className}`.trim(), ...props })] }));
    }
    if (action) {
        return ((0, jsx_runtime_1.jsxs)("div", { className: "cn-input-action-wrapper", children: [(0, jsx_runtime_1.jsx)("input", { ref: ref, className: `cn-input ${sizeClass} ${error ? 'cn-input-error' : ''} ${className}`.trim(), ...props }), (0, jsx_runtime_1.jsx)("div", { className: "cn-input-action", children: action })] }));
    }
    return ((0, jsx_runtime_1.jsx)("input", { ref: ref, className: `cn-input ${sizeClass} ${error ? 'cn-input-error' : ''} ${className}`.trim(), ...props }));
});
exports.Input.displayName = 'Input';
exports.default = exports.Input;
//# sourceMappingURL=Input.js.map