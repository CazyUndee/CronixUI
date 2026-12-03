import * as React from 'react';
export interface TabsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
    defaultIndex?: number;
    index?: number;
    onChange?: (index: number) => void;
}
export interface TabProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
}
export interface TabPanelProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
}
export declare const Tabs: React.FC<TabsProps> & {
    Tab: React.FC<TabProps>;
    Panel: React.FC<TabPanelProps>;
};
export default Tabs;
//# sourceMappingURL=Tabs.d.ts.map