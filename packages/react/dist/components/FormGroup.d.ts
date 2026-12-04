import * as React from 'react';
export interface FormGroupProps extends React.HTMLAttributes<HTMLDivElement> {
    label?: React.ReactNode;
    error?: React.ReactNode;
    help?: React.ReactNode;
    required?: boolean;
}
export declare const FormGroup: React.FC<FormGroupProps>;
export default FormGroup;
//# sourceMappingURL=FormGroup.d.ts.map