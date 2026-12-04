import * as React from 'react';
export type StatDeltaType = 'up' | 'down';
export interface StatProps extends React.HTMLAttributes<HTMLDivElement> {
    value: React.ReactNode;
    label?: string;
    delta?: string;
    deltaType?: StatDeltaType;
}
export declare const Stat: React.FC<StatProps>;
export default Stat;
//# sourceMappingURL=Stat.d.ts.map