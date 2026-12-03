import { jsx as _jsx } from "react/jsx-runtime";
export const DatePicker = ({ value = '', onChange, minDate, maxDate, format = 'YYYY-MM-DD', className = '', ...props }) => {
    return (_jsx("div", { className: `cn-datepicker ${className}`.trim(), children: _jsx("input", { type: "date", className: "cn-datepicker-input", value: value, onChange: (e) => onChange?.(e.target.value), min: minDate, max: maxDate, ...props }) }));
};
DatePicker.displayName = 'DatePicker';
export default DatePicker;
//# sourceMappingURL=DatePicker.js.map