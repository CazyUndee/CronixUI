import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from 'react';
export const Pagination = ({ total, current = 1, onChange, className = '', ...props }) => {
    const [page, setPage] = React.useState(current);
    const activePage = onChange !== undefined ? current : page;
    const getPages = () => {
        const pages = [];
        const maxVisible = 5;
        if (total <= maxVisible) {
            for (let i = 1; i <= total; i++)
                pages.push(i);
        }
        else {
            if (activePage <= 3) {
                for (let i = 1; i <= 4; i++)
                    pages.push(i);
                pages.push('...');
                pages.push(total);
            }
            else if (activePage >= total - 2) {
                pages.push(1);
                pages.push('...');
                for (let i = total - 3; i <= total; i++)
                    pages.push(i);
            }
            else {
                pages.push(1);
                pages.push('...');
                for (let i = activePage - 1; i <= activePage + 1; i++)
                    pages.push(i);
                pages.push('...');
                pages.push(total);
            }
        }
        return pages;
    };
    const goTo = (p) => {
        if (p < 1 || p > total || p === activePage)
            return;
        if (onChange) {
            onChange(p);
        }
        else {
            setPage(p);
        }
    };
    return (_jsxs("nav", { className: `cn-pagination ${className}`.trim(), "aria-label": "Pagination", ...props, children: [_jsx("button", { className: "cn-pagination-item", onClick: () => goTo(activePage - 1), disabled: activePage === 1, "aria-label": "Previous page", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", width: "16", height: "16", children: _jsx("polyline", { points: "15 18 9 12 15 6" }) }) }), getPages().map((p, idx) => p === '...' ? (_jsx("button", { className: "cn-pagination-item cn-pagination-ellipsis", disabled: true, "aria-label": "More pages", "aria-hidden": "true", tabIndex: -1, children: p }, idx)) : (_jsx("button", { className: `cn-pagination-item ${p === activePage ? 'cn-pagination-active' : ''}`.trim(), onClick: () => goTo(p), "aria-current": p === activePage ? 'page' : undefined, "aria-label": `Page ${p}`, children: p }, idx))), _jsx("button", { className: "cn-pagination-item", onClick: () => goTo(activePage + 1), disabled: activePage === total, "aria-label": "Next page", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", width: "16", height: "16", children: _jsx("polyline", { points: "9 18 15 12 9 6" }) }) })] }));
};
Pagination.displayName = 'Pagination';
export default Pagination;
//# sourceMappingURL=Pagination.js.map