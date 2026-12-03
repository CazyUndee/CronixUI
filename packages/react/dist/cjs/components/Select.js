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
exports.Select = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
exports.Select = React.forwardRef(({ options = [], value, onChange, placeholder = 'Select...', disabled = false, className = '', ...props }, ref) => {
    return ((0, jsx_runtime_1.jsx)("div", { className: `cn-select-wrapper ${className}`.trim(), children: (0, jsx_runtime_1.jsxs)("select", { ref: ref, className: "cn-select", value: value, onChange: (e) => onChange?.(e.target.value), disabled: disabled, ...props, children: [placeholder && (0, jsx_runtime_1.jsx)("option", { value: "", disabled: true, children: placeholder }), options.map((opt, idx) => ((0, jsx_runtime_1.jsx)("option", { value: opt.value, children: opt.label }, idx)))] }) }));
});
exports.Select.displayName = 'Select';
exports.default = exports.Select;
//# sourceMappingURL=Select.js.map