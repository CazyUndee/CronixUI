"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Table = Table;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
function Table({ columns = [], data = [], sortable = false, onSort, className = '', ...props }) {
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
    return ((0, jsx_runtime_1.jsx)("div", { className: `cn-table-wrapper ${sortable ? 'cn-table-sortable' : ''} ${className}`.trim(), ...props, children: (0, jsx_runtime_1.jsxs)("table", { className: "cn-table", children: [(0, jsx_runtime_1.jsx)("thead", { children: (0, jsx_runtime_1.jsx)("tr", { children: columns.map((col, idx) => {
                            const sortDirection = sortState[col.key] ?? 'none';
                            const sortIndicator = sortDirection === 'ascending' ? ' ↑' : sortDirection === 'descending' ? ' ↓' : col.sortable ? ' ↕' : '';
                            return ((0, jsx_runtime_1.jsxs)("th", { onClick: () => handleSort(col), onKeyDown: (e) => {
                                    if (col.sortable && (e.key === 'Enter' || e.key === ' ')) {
                                        e.preventDefault();
                                        handleSort(col);
                                    }
                                }, "data-sort": col.key, "aria-sort": col.sortable ? sortDirection : undefined, tabIndex: col.sortable ? 0 : undefined, role: "columnheader", children: [col.header, sortIndicator] }, idx));
                        }) }) }), (0, jsx_runtime_1.jsx)("tbody", { children: data.map((row, idx) => ((0, jsx_runtime_1.jsx)("tr", { children: columns.map((col, colIdx) => ((0, jsx_runtime_1.jsx)("td", { children: col.render ? col.render(row) : row[col.key] }, colIdx))) }, idx))) })] }) }));
}
Table.displayName = 'Table';
exports.default = Table;
//# sourceMappingURL=Table.js.map