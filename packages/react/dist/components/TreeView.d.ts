import * as React from 'react';
export interface TreeNode {
    id: string;
    label: string;
    children?: TreeNode[];
    icon?: React.ReactNode;
    expanded?: boolean;
}
export interface TreeViewProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'> {
    nodes: TreeNode[];
    selectedId?: string;
    onSelect?: (id: string) => void;
    onExpand?: (id: string, expanded: boolean) => void;
}
export declare const TreeView: React.FC<TreeViewProps>;
export default TreeView;
//# sourceMappingURL=TreeView.d.ts.map