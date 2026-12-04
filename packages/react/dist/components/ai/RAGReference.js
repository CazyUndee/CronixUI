import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { cn } from '../../utils/cn.js';
import { safeHref } from '../../utils/safeHref.js';
export const RAGReference = ({ references, expandable = true, className, }) => {
    const [expanded, setExpanded] = useState(!expandable);
    if (references.length === 0)
        return null;
    return (_jsxs("div", { className: cn('cn-rag-reference', className), children: [expandable && (_jsxs("button", { className: "cn-rag-toggle", onClick: () => setExpanded(!expanded), "aria-expanded": expanded, children: ["\uD83D\uDCDA Sources (", references.length, ")", _jsx("span", { className: "cn-rag-chevron", children: expanded ? '▲' : '▼' })] })), expanded && (_jsx("div", { className: "cn-rag-list", children: references.map((ref) => (_jsxs("div", { className: "cn-rag-item", children: [_jsxs("div", { className: "cn-rag-item-header", children: [_jsx("span", { className: "cn-rag-item-title", children: ref.title }), _jsx("span", { className: "cn-rag-item-source", children: ref.source }), ref.score !== undefined && (_jsxs("span", { className: "cn-rag-item-score", children: [Math.round(ref.score * 100), "% match"] }))] }), _jsx("div", { className: "cn-rag-item-snippet", children: ref.snippet }), ref.url && (_jsx("a", { className: "cn-rag-item-link", href: safeHref(ref.url), target: "_blank", rel: "noopener noreferrer", children: "View source \u2192" }))] }, ref.id))) }))] }));
};
//# sourceMappingURL=RAGReference.js.map