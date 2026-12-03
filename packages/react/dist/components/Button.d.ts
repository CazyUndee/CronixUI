import * as React from 'react';
export type ButtonVariant = 'primary' | 'ghost' | 'outline' | 'danger' | 'success' | 'default';
export type ButtonSize = 'sm' | 'md' | 'lg';
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    icon?: boolean;
    loading?: boolean;
}
export interface ButtonGroupProps extends React.HTMLAttributes<HTMLDivElement> {
}
export declare const Button: React.FC<ButtonProps> & {
    Group: React.FC<ButtonGroupProps>;
};
export default Button;
//# sourceMappingURL=Button.d.ts.map