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
exports.Rating = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
exports.Rating = React.forwardRef(({ value = 0, max = 5, size = 'md', disabled = false, onChange, className = '', ...props }, ref) => {
    const stars = Array.from({ length: Math.max(1, max) }, (_, i) => i + 1);
    const starRefs = React.useRef([]);
    const handleKeyDown = (e, star) => {
        if (disabled)
            return;
        let nextStar = star;
        switch (e.key) {
            case 'ArrowRight':
            case 'ArrowUp':
                e.preventDefault();
                nextStar = Math.min(star + 1, max);
                break;
            case 'ArrowLeft':
            case 'ArrowDown':
                e.preventDefault();
                nextStar = Math.max(star - 1, 1);
                break;
            case 'Home':
                e.preventDefault();
                nextStar = 1;
                break;
            case 'End':
                e.preventDefault();
                nextStar = max;
                break;
            default:
                return;
        }
        onChange?.(nextStar);
        starRefs.current[nextStar - 1]?.focus();
    };
    return ((0, jsx_runtime_1.jsx)("div", { ref: ref, role: "radiogroup", "aria-label": "Rating", className: `cn-rating cn-rating-${size} ${disabled ? 'cn-rating-disabled' : ''} ${className}`.trim(), ...props, children: stars.map((star) => ((0, jsx_runtime_1.jsx)("button", { ref: (el) => { starRefs.current[star - 1] = el; }, type: "button", role: "radio", "aria-checked": star <= value, "aria-label": `${star} star${star > 1 ? 's' : ''}`, className: `cn-rating-star ${star <= value ? 'cn-rating-star-active' : ''}`, disabled: disabled, tabIndex: star === value || (value === 0 && star === 1) ? 0 : -1, onClick: () => onChange?.(star), onKeyDown: (e) => handleKeyDown(e, star), children: "\u2605" }, star))) }));
});
exports.Rating.displayName = 'Rating';
exports.default = exports.Rating;
//# sourceMappingURL=Rating.js.map