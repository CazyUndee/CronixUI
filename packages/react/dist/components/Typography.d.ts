import * as React from 'react';
export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
    level?: 1 | 2 | 3 | 4 | 5 | 6;
}
export declare const H1: React.FC<React.HTMLAttributes<HTMLHeadingElement>>;
export declare const H2: React.FC<React.HTMLAttributes<HTMLHeadingElement>>;
export declare const H3: React.FC<React.HTMLAttributes<HTMLHeadingElement>>;
export declare const H4: React.FC<React.HTMLAttributes<HTMLHeadingElement>>;
export declare const H5: React.FC<React.HTMLAttributes<HTMLHeadingElement>>;
export declare const H6: React.FC<React.HTMLAttributes<HTMLHeadingElement>>;
export interface TextProps extends React.HTMLAttributes<HTMLParagraphElement> {
    variant?: 'muted' | 'dim' | 'accent' | 'mono';
    size?: 'xs' | 'sm' | 'base' | 'md' | 'lg' | 'xl';
}
export declare const Text: React.FC<TextProps>;
export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
}
export declare const Label: React.FC<LabelProps>;
export default H1;
//# sourceMappingURL=Typography.d.ts.map