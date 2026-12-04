"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatePicker = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const DatePicker = ({ value = '', onChange, minDate, maxDate, format = 'YYYY-MM-DD', className = '', ...props }) => {
    return ((0, jsx_runtime_1.jsx)("div", { className: `cn-datepicker ${className}`.trim(), children: (0, jsx_runtime_1.jsx)("input", { type: "date", className: "cn-datepicker-input", value: value, onChange: (e) => onChange?.(e.target.value), min: minDate, max: maxDate, ...props }) }));
};
exports.DatePicker = DatePicker;
exports.DatePicker.displayName = 'DatePicker';
exports.default = exports.DatePicker;
//# sourceMappingURL=DatePicker.js.map