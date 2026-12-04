import * as React from 'react';
export type AlertVariant = 'info' | 'success' | 'warning' | 'error';
export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: AlertVariant;
    title?: string;
    dismissible?: boolean;
    onClose?: () => void;
}
export declare const Alert: React.FC<AlertProps>;
export default Alert;
//# sourceMappingURL=Alert.d.ts.map