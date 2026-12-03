import * as React from 'react';
export type BadgeVariant = 'default' | 'accent' | 'success' | 'warning' | 'error' | 'info';
export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
    variant?: BadgeVariant;
    solid?: boolean;
}
export declare const Badge: React.FC<BadgeProps>;
export default Badge;
//# sourceMappingURL=Badge.d.ts.map