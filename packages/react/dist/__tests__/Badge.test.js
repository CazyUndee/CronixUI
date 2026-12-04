import { jsx as _jsx } from "react/jsx-runtime";
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import Badge from '../components/Badge.js';
describe('Badge', () => {
    it('renders text', () => {
        render(_jsx(Badge, { children: "Active" }));
        expect(screen.getByText('Active')).toBeInTheDocument();
    });
    it('applies default variant class', () => {
        const { container } = render(_jsx(Badge, { children: "Default" }));
        expect(container.firstChild).toHaveClass('cn-badge');
    });
    it('applies accent variant', () => {
        const { container } = render(_jsx(Badge, { variant: "accent", children: "Accent" }));
        expect(container.firstChild).toHaveClass('cn-badge-accent');
    });
    it('applies success variant', () => {
        const { container } = render(_jsx(Badge, { variant: "success", children: "Success" }));
        expect(container.firstChild).toHaveClass('cn-badge-success');
    });
    it('applies error variant', () => {
        const { container } = render(_jsx(Badge, { variant: "error", children: "Error" }));
        expect(container.firstChild).toHaveClass('cn-badge-error');
    });
    it('applies className', () => {
        const { container } = render(_jsx(Badge, { className: "custom", children: "Test" }));
        expect(container.firstChild).toHaveClass('custom');
    });
});
//# sourceMappingURL=Badge.test.js.map