"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Skeleton = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const Skeleton = ({ variant = 'text', width, height, className = '', style, ...props }) => {
    const variantClass = variant !== 'text' ? `cn-skeleton-${variant}` : 'cn-skeleton';
    const mergedStyle = {
        width: width,
        height: height,
        ...style,
    };
    return ((0, jsx_runtime_1.jsx)("div", { className: `${variantClass} ${className}`.trim(), style: mergedStyle, "aria-hidden": "true", ...props }));
};
exports.Skeleton = Skeleton;
exports.Skeleton.displayName = 'Skeleton';
exports.default = exports.Skeleton;
//# sourceMappingURL=Skeleton.js.map