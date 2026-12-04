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
exports.Pagination = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const Pagination = ({ total, current = 1, onChange, className = '', ...props }) => {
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
    return ((0, jsx_runtime_1.jsxs)("nav", { className: `cn-pagination ${className}`.trim(), "aria-label": "Pagination", ...props, children: [(0, jsx_runtime_1.jsx)("button", { className: "cn-pagination-item", onClick: () => goTo(activePage - 1), disabled: activePage === 1, "aria-label": "Previous page", children: (0, jsx_runtime_1.jsx)("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", width: "16", height: "16", children: (0, jsx_runtime_1.jsx)("polyline", { points: "15 18 9 12 15 6" }) }) }), getPages().map((p, idx) => p === '...' ? ((0, jsx_runtime_1.jsx)("button", { className: "cn-pagination-item cn-pagination-ellipsis", disabled: true, "aria-label": "More pages", "aria-hidden": "true", tabIndex: -1, children: p }, idx)) : ((0, jsx_runtime_1.jsx)("button", { className: `cn-pagination-item ${p === activePage ? 'cn-pagination-active' : ''}`.trim(), onClick: () => goTo(p), "aria-current": p === activePage ? 'page' : undefined, "aria-label": `Page ${p}`, children: p }, idx))), (0, jsx_runtime_1.jsx)("button", { className: "cn-pagination-item", onClick: () => goTo(activePage + 1), disabled: activePage === total, "aria-label": "Next page", children: (0, jsx_runtime_1.jsx)("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", width: "16", height: "16", children: (0, jsx_runtime_1.jsx)("polyline", { points: "9 18 15 12 9 6" }) }) })] }));
};
exports.Pagination = Pagination;
exports.Pagination.displayName = 'Pagination';
exports.default = exports.Pagination;
//# sourceMappingURL=Pagination.js.map