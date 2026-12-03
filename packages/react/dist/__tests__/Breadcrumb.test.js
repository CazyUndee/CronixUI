import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import Breadcrumb from '../components/Breadcrumb.js';
describe('Breadcrumb', () => {
    it('renders all items', () => {
        render(_jsxs(Breadcrumb, { children: [_jsx(Breadcrumb.Item, { href: "/", children: "Home" }), _jsx(Breadcrumb.Item, { href: "/products", children: "Products" }), _jsx(Breadcrumb.Item, { active: true, children: "Detail" })] }));
        expect(screen.getByText('Home')).toBeInTheDocument();
        expect(screen.getByText('Products')).toBeInTheDocument();
        expect(screen.getByText('Detail')).toBeInTheDocument();
    });
    it('renders separators', () => {
        const { container } = render(_jsxs(Breadcrumb, { children: [_jsx(Breadcrumb.Item, { href: "/", children: "Home" }), _jsx(Breadcrumb.Item, { href: "/products", children: "Products" })] }));
        expect(container.querySelector('.cn-breadcrumb-separator')).toBeInTheDocument();
    });
    it('applies className', () => {
        const { container } = render(_jsx(Breadcrumb, { className: "custom", children: _jsx(Breadcrumb.Item, { href: "/", active: true, children: "Home" }) }));
        expect(container.firstChild).toHaveClass('custom');
    });
    it('marks last item as active/current', () => {
        render(_jsxs(Breadcrumb, { children: [_jsx(Breadcrumb.Item, { href: "/", children: "Home" }), _jsx(Breadcrumb.Item, { active: true, children: "Current" })] }));
        expect(screen.getByText('Current')).toHaveAttribute('aria-current', 'page');
    });
});
//# sourceMappingURL=Breadcrumb.test.js.map