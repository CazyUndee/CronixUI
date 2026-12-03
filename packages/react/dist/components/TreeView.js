import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from 'react';
const TreeNodeItem = ({ node, level, selectedId, onSelect, onExpand }) => {
    const [expanded, setExpanded] = React.useState(node.expanded ?? true);
    const hasChildren = node.children && node.children.length > 0;
    const handleToggle = () => {
        const next = !expanded;
        setExpanded(next);
        onExpand?.(node.id, next);
    };
    return (_jsxs("div", { className: "cn-tree-node", role: "treeitem", "aria-expanded": hasChildren ? expanded : undefined, "aria-selected": node.id === selectedId, children: [_jsxs("div", { className: `cn-tree-node-content ${node.id === selectedId ? 'cn-tree-node-selected' : ''}`, style: { paddingLeft: level * 20 }, onClick: () => onSelect?.(node.id), onKeyDown: (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelect?.(node.id);
                    }
                    if (hasChildren && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
                        e.preventDefault();
                        handleToggle();
                    }
                }, tabIndex: 0, children: [hasChildren ? (_jsx("span", { className: "cn-tree-toggle", onClick: (e) => { e.stopPropagation(); handleToggle(); }, "aria-hidden": "true", children: expanded ? '▼' : '▶' })) : (_jsx("span", { className: "cn-tree-spacer" })), node.icon && _jsx("span", { className: "cn-tree-icon", "aria-hidden": "true", children: node.icon }), _jsx("span", { className: "cn-tree-label", children: node.label })] }), hasChildren && expanded && (_jsx("div", { className: "cn-tree-children", role: "group", children: node.children.map((child) => (_jsx(TreeNodeItem, { node: child, level: level + 1, selectedId: selectedId, onSelect: onSelect, onExpand: onExpand }, child.id))) }))] }));
};
export const TreeView = ({ nodes, selectedId, onSelect, onExpand, className = '', ...props }) => {
    return (_jsx("div", { className: `cn-treeview ${className}`.trim(), role: "tree", ...props, children: nodes.map((node) => (_jsx(TreeNodeItem, { node: node, level: 0, selectedId: selectedId, onSelect: onSelect, onExpand: onExpand }, node.id))) }));
};
TreeView.displayName = 'TreeView';
export default TreeView;
//# sourceMappingURL=TreeView.js.map