import * as React from 'react';
export interface DatePickerProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
    value?: string;
    onChange?: (date: string) => void;
    minDate?: string;
    maxDate?: string;
    format?: string;
}
export declare const DatePicker: React.FC<DatePickerProps>;
export default DatePicker;
//# sourceMappingURL=DatePicker.d.ts.map