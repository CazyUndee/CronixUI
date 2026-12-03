import * as React from 'react';
export type RatingSize = 'sm' | 'md' | 'lg';
export interface RatingProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
    value?: number;
    max?: number;
    size?: RatingSize;
    disabled?: boolean;
    onChange?: (value: number) => void;
}
export declare const Rating: React.ForwardRefExoticComponent<RatingProps & React.RefAttributes<HTMLDivElement>>;
export default Rating;
//# sourceMappingURL=Rating.d.ts.map