import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import * as React from 'react';
export function Table({ columns = [], data = [], sortable = false, onSort, className = '', ...props }) {
    const [sortState, setSortState] = React.useState(Object.fromEntries(columns.map((col) => [col.key, 'none'])));
    const handleSort = (column) => {
        if (!sortable || !column.sortable)
            return;
        const next = {};
        columns.forEach((col) => {
            next[col.key] = 'none';
        });
        const current = sortState[column.key] ?? 'none';
        if (current === 'none') {
            next[column.key] = 'ascending';
        }
        else if (current === 'ascending') {
            next[column.key] = 'descending';
        }
        else {
            next[column.key] = 'none';
        }
        setSortState(next);
        onSort?.(column.key);
    };
    return (_jsx("div", { className: `cn-table-wrapper ${sortable ? 'cn-table-sortable' : ''} ${className}`.trim(), ...props, children: _jsxs("table", { className: "cn-table", children: [_jsx("thead", { children: _jsx("tr", { children: columns.map((col, idx) => {
                            const sortDirection = sortState[col.key] ?? 'none';
                            const sortIndicator = sortDirection === 'ascending' ? ' ↑' : sortDirection === 'descending' ? ' ↓' : col.sortable ? ' ↕' : '';
                            return (_jsxs("th", { onClick: () => handleSort(col), onKeyDown: (e) => {
                                    if (col.sortable && (e.key === 'Enter' || e.key === ' ')) {
                                        e.preventDefault();
                                        handleSort(col);
                                    }
                                }, "data-sort": col.key, "aria-sort": col.sortable ? sortDirection : undefined, tabIndex: col.sortable ? 0 : undefined, role: "columnheader", children: [col.header, sortIndicator] }, idx));
                        }) }) }), _jsx("tbody", { children: data.map((row, idx) => (_jsx("tr", { children: columns.map((col, colIdx) => (_jsx("td", { children: col.render ? col.render(row) : row[col.key] }, colIdx))) }, idx))) })] }) }));
}
Table.displayName = 'Table';
export default Table;
//# sourceMappingURL=Table.js.map