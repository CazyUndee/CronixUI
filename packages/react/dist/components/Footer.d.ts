import * as React from 'react';
export interface FooterProps extends React.HTMLAttributes<HTMLElement> {
    links?: Array<{
        label: string;
        href: string;
    }>;
    copyright?: string;
}
export declare const Footer: React.FC<FooterProps>;
export default Footer;
//# sourceMappingURL=Footer.d.ts.map