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
exports.TreeView = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const TreeNodeItem = ({ node, level, selectedId, onSelect, onExpand }) => {
    const [expanded, setExpanded] = React.useState(node.expanded ?? true);
    const hasChildren = node.children && node.children.length > 0;
    const handleToggle = () => {
        const next = !expanded;
        setExpanded(next);
        onExpand?.(node.id, next);
    };
    return ((0, jsx_runtime_1.jsxs)("div", { className: "cn-tree-node", role: "treeitem", "aria-expanded": hasChildren ? expanded : undefined, "aria-selected": node.id === selectedId, children: [(0, jsx_runtime_1.jsxs)("div", { className: `cn-tree-node-content ${node.id === selectedId ? 'cn-tree-node-selected' : ''}`, style: { paddingLeft: level * 20 }, onClick: () => onSelect?.(node.id), onKeyDown: (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelect?.(node.id);
                    }
                    if (hasChildren && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
                        e.preventDefault();
                        handleToggle();
                    }
                }, tabIndex: 0, children: [hasChildren ? ((0, jsx_runtime_1.jsx)("span", { className: "cn-tree-toggle", onClick: (e) => { e.stopPropagation(); handleToggle(); }, "aria-hidden": "true", children: expanded ? '▼' : '▶' })) : ((0, jsx_runtime_1.jsx)("span", { className: "cn-tree-spacer" })), node.icon && (0, jsx_runtime_1.jsx)("span", { className: "cn-tree-icon", "aria-hidden": "true", children: node.icon }), (0, jsx_runtime_1.jsx)("span", { className: "cn-tree-label", children: node.label })] }), hasChildren && expanded && ((0, jsx_runtime_1.jsx)("div", { className: "cn-tree-children", role: "group", children: node.children.map((child) => ((0, jsx_runtime_1.jsx)(TreeNodeItem, { node: child, level: level + 1, selectedId: selectedId, onSelect: onSelect, onExpand: onExpand }, child.id))) }))] }));
};
const TreeView = ({ nodes, selectedId, onSelect, onExpand, className = '', ...props }) => {
    return ((0, jsx_runtime_1.jsx)("div", { className: `cn-treeview ${className}`.trim(), role: "tree", ...props, children: nodes.map((node) => ((0, jsx_runtime_1.jsx)(TreeNodeItem, { node: node, level: 0, selectedId: selectedId, onSelect: onSelect, onExpand: onExpand }, node.id))) }));
};
exports.TreeView = TreeView;
exports.TreeView.displayName = 'TreeView';
exports.default = exports.TreeView;
//# sourceMappingURL=TreeView.js.map