import * as React from 'react';
export interface ListProps extends React.HTMLAttributes<HTMLDivElement> {
}
export interface ListItemProps extends React.HTMLAttributes<HTMLDivElement> {
    icon?: React.ReactNode;
    title?: string;
    subtitle?: string;
    actions?: React.ReactNode;
    clickable?: boolean;
}
export declare const List: React.FC<ListProps>;
export declare const ListItem: React.FC<ListItemProps>;
export default List;
//# sourceMappingURL=List.d.ts.map