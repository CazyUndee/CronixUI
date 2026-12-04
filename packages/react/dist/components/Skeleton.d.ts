import * as React from 'react';
export type SkeletonVariant = 'text' | 'title' | 'avatar' | 'rect';
export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: SkeletonVariant;
    width?: string | number;
    height?: string | number;
}
export declare const Skeleton: React.FC<SkeletonProps>;
export default Skeleton;
//# sourceMappingURL=Skeleton.d.ts.map