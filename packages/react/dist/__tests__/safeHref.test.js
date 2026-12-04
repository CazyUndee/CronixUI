import { jsx as _jsx } from "react/jsx-runtime";
import { render } from '@testing-library/react';
import { Footer } from '../index.js';
import { Breadcrumb } from '../components/Breadcrumb.js';
import { safeHref } from '../utils/safeHref.js';
// Caller-supplied hrefs must never smuggle an executable scheme into the
// DOM (React blocks javascript: itself, but Vue/Svelte/Solid do not — the
// library enforces its own policy in every framework).
describe('safeHref URL policy', () => {
    it('neutralizes javascript:/data:/vbscript: to #', () => {
        for (const bad of ['javascript:alert(1)', 'data:text/html,x', 'vbscript:msgbox(1)', 'file:///etc']) {
            expect(safeHref(bad)).toBe('#');
        }
    });
    it('passes legitimate URLs through untouched', () => {
        for (const ok of ['https://example.com', 'http://a.b/c?d=e', 'mailto:x@y.com', '/rel', '#frag', '../up', '']) {
            expect(safeHref(ok)).toBe(ok === '' ? '#' : ok);
        }
    });
    it('Footer neutralizes hostile link hrefs in the DOM', () => {
        const f = render(_jsx(Footer, { links: [{ href: 'javascript:alert(1)', label: 'L' }] }));
        expect(f.container.querySelector('a').getAttribute('href')).toBe('#');
    });
    it('Footer passes good hrefs', () => {
        const f = render(_jsx(Footer, { links: [{ href: 'https://ok.com', label: 'L' }] }));
        expect(f.container.querySelector('a').getAttribute('href')).toBe('https://ok.com');
    });
    it('Breadcrumb.Item neutralizes hostile hrefs', () => {
        const b = render(_jsx(Breadcrumb.Item, { href: "javascript:alert(1)", children: "x" }));
        expect(b.container.querySelector('a').getAttribute('href')).toBe('#');
    });
});
//# sourceMappingURL=safeHref.test.js.map