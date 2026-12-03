import { jsx as _jsx } from "react/jsx-runtime";
export const H1 = ({ className = '', ...props }) => (_jsx("h1", { className: `cn-h1 ${className}`.trim(), ...props }));
H1.displayName = 'H1';
export const H2 = ({ className = '', ...props }) => (_jsx("h2", { className: `cn-h2 ${className}`.trim(), ...props }));
H2.displayName = 'H2';
export const H3 = ({ className = '', ...props }) => (_jsx("h3", { className: `cn-h3 ${className}`.trim(), ...props }));
H3.displayName = 'H3';
export const H4 = ({ className = '', ...props }) => (_jsx("h4", { className: `cn-h4 ${className}`.trim(), ...props }));
H4.displayName = 'H4';
export const H5 = ({ className = '', ...props }) => (_jsx("h5", { className: `cn-h5 ${className}`.trim(), ...props }));
H5.displayName = 'H5';
export const H6 = ({ className = '', ...props }) => (_jsx("h6", { className: `cn-h6 ${className}`.trim(), ...props }));
H6.displayName = 'H6';
export const Text = ({ variant, size, className = '', ...props }) => {
    const variantClass = variant ? `cn-text-${variant}` : '';
    const sizeClass = size ? `cn-text-${size}` : '';
    return (_jsx("p", { className: `cn-text-base ${variantClass} ${sizeClass} ${className}`.trim(), ...props }));
};
Text.displayName = 'Text';
export const Label = ({ className = '', ...props }) => (_jsx("label", { className: `cn-label ${className}`.trim(), ...props }));
Label.displayName = 'Label';
export default H1;
//# sourceMappingURL=Typography.js.map