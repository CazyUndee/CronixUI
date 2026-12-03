import * as React from 'react';
export interface TableColumn<T = Record<string, unknown>> {
    key: string;
    header: string;
    sortable?: boolean;
    render?: (row: T) => React.ReactNode;
}
export interface TableProps<T = Record<string, unknown>> extends React.HTMLAttributes<HTMLDivElement> {
    columns: TableColumn<T>[];
    data: T[];
    sortable?: boolean;
    onSort?: (key: string) => void;
}
export declare function Table<T extends Record<string, unknown> = Record<string, unknown>>({ columns, data, sortable, onSort, className, ...props }: TableProps<T>): React.ReactElement;
export declare namespace Table {
    var displayName: string;
}
export default Table;
//# sourceMappingURL=Table.d.ts.map