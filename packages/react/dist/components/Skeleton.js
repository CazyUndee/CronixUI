import { jsx as _jsx } from "react/jsx-runtime";
export const Skeleton = ({ variant = 'text', width, height, className = '', style, ...props }) => {
    const variantClass = variant !== 'text' ? `cn-skeleton-${variant}` : 'cn-skeleton';
    const mergedStyle = {
        width: width,
        height: height,
        ...style,
    };
    return (_jsx("div", { className: `${variantClass} ${className}`.trim(), style: mergedStyle, "aria-hidden": "true", ...props }));
};
Skeleton.displayName = 'Skeleton';
export default Skeleton;
//# sourceMappingURL=Skeleton.js.map