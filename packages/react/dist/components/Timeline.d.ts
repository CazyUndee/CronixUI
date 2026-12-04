import * as React from 'react';
export interface TimelineItem {
    title: string;
    description?: string;
    timestamp?: string;
    icon?: React.ReactNode;
    variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
}
export interface TimelineProps extends React.HTMLAttributes<HTMLDivElement> {
    items: TimelineItem[];
}
export declare const Timeline: React.FC<TimelineProps>;
export default Timeline;
//# sourceMappingURL=Timeline.d.ts.map