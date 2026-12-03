"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RAGReference = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const cn_1 = require("../../utils/cn");
const safeHref_1 = require("../../utils/safeHref");
const RAGReference = ({ references, expandable = true, className, }) => {
    const [expanded, setExpanded] = (0, react_1.useState)(!expandable);
    if (references.length === 0)
        return null;
    return ((0, jsx_runtime_1.jsxs)("div", { className: (0, cn_1.cn)('cn-rag-reference', className), children: [expandable && ((0, jsx_runtime_1.jsxs)("button", { className: "cn-rag-toggle", onClick: () => setExpanded(!expanded), "aria-expanded": expanded, children: ["\uD83D\uDCDA Sources (", references.length, ")", (0, jsx_runtime_1.jsx)("span", { className: "cn-rag-chevron", children: expanded ? '▲' : '▼' })] })), expanded && ((0, jsx_runtime_1.jsx)("div", { className: "cn-rag-list", children: references.map((ref) => ((0, jsx_runtime_1.jsxs)("div", { className: "cn-rag-item", children: [(0, jsx_runtime_1.jsxs)("div", { className: "cn-rag-item-header", children: [(0, jsx_runtime_1.jsx)("span", { className: "cn-rag-item-title", children: ref.title }), (0, jsx_runtime_1.jsx)("span", { className: "cn-rag-item-source", children: ref.source }), ref.score !== undefined && ((0, jsx_runtime_1.jsxs)("span", { className: "cn-rag-item-score", children: [Math.round(ref.score * 100), "% match"] }))] }), (0, jsx_runtime_1.jsx)("div", { className: "cn-rag-item-snippet", children: ref.snippet }), ref.url && ((0, jsx_runtime_1.jsx)("a", { className: "cn-rag-item-link", href: (0, safeHref_1.safeHref)(ref.url), target: "_blank", rel: "noopener noreferrer", children: "View source \u2192" }))] }, ref.id))) }))] }));
};
exports.RAGReference = RAGReference;
//# sourceMappingURL=RAGReference.js.map