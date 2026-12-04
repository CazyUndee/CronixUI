import * as React from 'react';
export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';
export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
    src?: string;
    alt?: string;
    initials?: string;
    size?: AvatarSize;
}
export interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
    max?: number;
}
export declare const Avatar: React.FC<AvatarProps>;
export declare const AvatarGroup: React.FC<AvatarGroupProps>;
export default Avatar;
//# sourceMappingURL=Avatar.d.ts.map