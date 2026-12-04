import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import Accordion from '../components/Accordion.js';
describe('Accordion', () => {
    it('renders all section titles', () => {
        render(_jsxs(Accordion, { children: [_jsx(Accordion.Item, { title: "Section 1", children: "Content 1" }), _jsx(Accordion.Item, { title: "Section 2", children: "Content 2" }), _jsx(Accordion.Item, { title: "Section 3", children: "Content 3" })] }));
        expect(screen.getByText('Section 1')).toBeInTheDocument();
        expect(screen.getByText('Section 2')).toBeInTheDocument();
        expect(screen.getByText('Section 3')).toBeInTheDocument();
    });
    it('expands a section on click (adds open class)', () => {
        const { container } = render(_jsx(Accordion, { children: _jsx(Accordion.Item, { title: "Section 1", children: "Content 1" }) }));
        const item = container.querySelector('.cn-accordion-item');
        expect(item).not.toHaveClass('cn-accordion-open');
        fireEvent.click(screen.getByText('Section 1'));
        expect(item).toHaveClass('cn-accordion-open');
    });
    it('toggles open/closed on repeated clicks', () => {
        const { container } = render(_jsx(Accordion, { children: _jsx(Accordion.Item, { title: "Section 1", children: "Content 1" }) }));
        const item = container.querySelector('.cn-accordion-item');
        fireEvent.click(screen.getByText('Section 1'));
        expect(item).toHaveClass('cn-accordion-open');
        fireEvent.click(screen.getByText('Section 1'));
        expect(item).not.toHaveClass('cn-accordion-open');
    });
    it('supports multiple open sections', () => {
        const { container } = render(_jsxs(Accordion, { allowMultiple: true, children: [_jsx(Accordion.Item, { title: "Section 1", children: "Content 1" }), _jsx(Accordion.Item, { title: "Section 2", children: "Content 2" })] }));
        const items = container.querySelectorAll('.cn-accordion-item');
        fireEvent.click(screen.getByText('Section 1'));
        fireEvent.click(screen.getByText('Section 2'));
        expect(items[0]).toHaveClass('cn-accordion-open');
        expect(items[1]).toHaveClass('cn-accordion-open');
    });
    it('closes first when opening second (single mode)', () => {
        const { container } = render(_jsxs(Accordion, { children: [_jsx(Accordion.Item, { title: "Section 1", children: "Content 1" }), _jsx(Accordion.Item, { title: "Section 2", children: "Content 2" })] }));
        const items = container.querySelectorAll('.cn-accordion-item');
        fireEvent.click(screen.getByText('Section 1'));
        expect(items[0]).toHaveClass('cn-accordion-open');
        fireEvent.click(screen.getByText('Section 2'));
        expect(items[0]).not.toHaveClass('cn-accordion-open');
        expect(items[1]).toHaveClass('cn-accordion-open');
    });
    it('applies className', () => {
        const { container } = render(_jsx(Accordion, { className: "custom", children: _jsx(Accordion.Item, { title: "Test", children: "Content" }) }));
        expect(container.firstChild).toHaveClass('custom');
    });
});
//# sourceMappingURL=Accordion.test.js.map