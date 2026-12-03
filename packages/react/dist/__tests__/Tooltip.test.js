import { jsx as _jsx } from "react/jsx-runtime";
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import Tooltip from '../components/Tooltip.js';
describe('Tooltip', () => {
    it('renders children', () => {
        render(_jsx(Tooltip, { content: "Help text", children: _jsx("button", { children: "Hover me" }) }));
        expect(screen.getByText('Hover me')).toBeInTheDocument();
    });
    it('applies className', () => {
        const { container } = render(_jsx(Tooltip, { content: "Help", className: "custom", children: _jsx("button", { children: "Test" }) }));
        expect(container.firstChild).toHaveClass('custom');
    });
    it('renders tooltip content', () => {
        render(_jsx(Tooltip, { content: "Tooltip text", children: _jsx("button", { children: "Hover" }) }));
        expect(screen.getByText('Tooltip text')).toBeInTheDocument();
    });
    it('has tooltip role', () => {
        render(_jsx(Tooltip, { content: "Tip", children: _jsx("button", { children: "Test" }) }));
        expect(screen.getByRole('tooltip')).toHaveTextContent('Tip');
    });
    it('applies position class', () => {
        const { container } = render(_jsx(Tooltip, { content: "Tip", position: "bottom", children: _jsx("button", { children: "Test" }) }));
        expect(container.querySelector('.cn-tooltip-bottom')).toBeInTheDocument();
    });
    it('links trigger to tooltip via aria-describedby', () => {
        const { container } = render(_jsx(Tooltip, { content: "Help", children: _jsx("button", { children: "Hover" }) }));
        const tooltip = screen.getByRole('tooltip');
        const tooltipId = tooltip.getAttribute('id');
        expect(tooltipId).toBeTruthy();
        const triggerWrapper = container.querySelector(`[aria-describedby="${tooltipId}"]`);
        expect(triggerWrapper).toBeInTheDocument();
    });
});
//# sourceMappingURL=Tooltip.test.js.map