import * as React from 'react';
export interface AccordionProps extends React.HTMLAttributes<HTMLDivElement> {
    allowMultiple?: boolean;
    defaultOpen?: number[];
}
export interface AccordionItemProps {
    title: string;
    children: React.ReactNode;
}
export declare const Accordion: React.FC<AccordionProps> & {
    Item: React.FC<AccordionItemProps>;
};
export default Accordion;
//# sourceMappingURL=Accordion.d.ts.map