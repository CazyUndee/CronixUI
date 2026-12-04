import * as React from 'react';
export type ContainerSize = 'sm' | 'md' | 'lg' | 'xl' | 'fluid';
export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
    size?: ContainerSize;
}
export declare const Container: React.FC<ContainerProps>;
export default Container;
//# sourceMappingURL=Container.d.ts.map