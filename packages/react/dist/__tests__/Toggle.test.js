import { jsx as _jsx } from "react/jsx-runtime";
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import Toggle from '../components/Toggle.js';
describe('Toggle', () => {
    it('renders with label', () => {
        render(_jsx(Toggle, { label: "Dark mode" }));
        expect(screen.getByText('Dark mode')).toBeInTheDocument();
    });
    it('toggles on click', () => {
        const onChange = jest.fn();
        render(_jsx(Toggle, { label: "Toggle", onChange: onChange }));
        fireEvent.click(screen.getByRole('switch'));
        expect(onChange).toHaveBeenCalledWith(true);
    });
    it('applies className', () => {
        const { container } = render(_jsx(Toggle, { label: "Test", className: "custom" }));
        expect(container.firstChild).toHaveClass('custom');
    });
    it('supports disabled state', () => {
        render(_jsx(Toggle, { label: "Disabled", disabled: true }));
        expect(screen.getByRole('switch')).toHaveAttribute('aria-disabled', 'true');
    });
    it('renders checked state', () => {
        render(_jsx(Toggle, { label: "On", on: true }));
        expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true');
    });
    it('renders unchecked state', () => {
        render(_jsx(Toggle, { label: "Off", on: false }));
        expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'false');
    });
});
//# sourceMappingURL=Toggle.test.js.map