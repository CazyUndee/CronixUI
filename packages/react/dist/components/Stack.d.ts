import * as React from 'react';
export interface StackProps extends React.HTMLAttributes<HTMLDivElement> {
    spacing?: '1' | '2' | '4' | '6';
}
export declare const Stack: React.FC<StackProps>;
export declare const HStack: React.FC<StackProps>;
export interface DividerProps extends React.HTMLAttributes<HTMLHRElement> {
    orientation?: 'horizontal' | 'vertical';
}
export declare const Divider: React.FC<DividerProps>;
export default Stack;
//# sourceMappingURL=Stack.d.ts.map