import { jsx as _jsx } from "react/jsx-runtime";
import { render, screen, fireEvent } from '@testing-library/react';
import { Popover } from '../components/Popover.js';
describe('Popover Component', () => {
    test('renders trigger and hides content by default', () => {
        render(_jsx(Popover, { trigger: _jsx("button", { children: "Open" }), children: _jsx("p", { children: "Popover content" }) }));
        expect(screen.getByText('Open')).toBeInTheDocument();
        expect(screen.queryByText('Popover content')).not.toBeInTheDocument();
    });
    test('shows content when trigger clicked', () => {
        render(_jsx(Popover, { trigger: _jsx("button", { children: "Open" }), children: _jsx("p", { children: "Popover content" }) }));
        fireEvent.click(screen.getByText('Open'));
        expect(screen.getByText('Popover content')).toBeInTheDocument();
    });
    test('trigger has correct ARIA attributes', () => {
        render(_jsx(Popover, { trigger: _jsx("button", { children: "Open" }), children: _jsx("p", { children: "Content" }) }));
        const trigger = screen.getByText('Open').closest('[role="button"]');
        expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
        expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });
    test('trigger aria-expanded updates when open', () => {
        render(_jsx(Popover, { trigger: _jsx("button", { children: "Open" }), children: _jsx("p", { children: "Content" }) }));
        const trigger = screen.getByText('Open').closest('[role="button"]');
        fireEvent.click(trigger);
        expect(trigger).toHaveAttribute('aria-expanded', 'true');
    });
    test('content has role dialog', () => {
        render(_jsx(Popover, { trigger: _jsx("button", { children: "Open" }), children: _jsx("p", { children: "Content" }) }));
        fireEvent.click(screen.getByText('Open'));
        expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
    test('closes on Escape key', () => {
        render(_jsx(Popover, { trigger: _jsx("button", { children: "Open" }), children: _jsx("p", { children: "Content" }) }));
        fireEvent.click(screen.getByText('Open'));
        fireEvent.keyDown(document, { key: 'Escape' });
        expect(screen.queryByText('Content')).not.toBeInTheDocument();
    });
    test('applies placement class', () => {
        const { rerender } = render(_jsx(Popover, { trigger: _jsx("button", { children: "Open" }), placement: "top", children: _jsx("p", { children: "Content" }) }));
        expect(screen.getByText('Open').closest('.cn-popover-wrapper')).toHaveClass('cn-popover-top');
        rerender(_jsx(Popover, { trigger: _jsx("button", { children: "Open" }), placement: "left", children: _jsx("p", { children: "Content" }) }));
        expect(screen.getByText('Open').closest('.cn-popover-wrapper')).toHaveClass('cn-popover-left');
    });
    test('controlled mode works', () => {
        const onToggle = jest.fn();
        render(_jsx(Popover, { trigger: _jsx("button", { children: "Open" }), isOpen: true, onToggle: onToggle, children: _jsx("p", { children: "Content" }) }));
        expect(screen.getByText('Content')).toBeInTheDocument();
    });
});
//# sourceMappingURL=Popover.test.js.map