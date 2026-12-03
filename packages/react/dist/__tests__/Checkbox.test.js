import { jsx as _jsx } from "react/jsx-runtime";
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import Checkbox from '../components/Checkbox.js';
describe('Checkbox', () => {
    it('renders with label', () => {
        render(_jsx(Checkbox, { label: "Accept terms" }));
        expect(screen.getByText('Accept terms')).toBeInTheDocument();
    });
    it('toggles on click', () => {
        const onChange = jest.fn();
        render(_jsx(Checkbox, { label: "Accept", onChange: onChange }));
        fireEvent.click(screen.getByText('Accept'));
        expect(onChange).toHaveBeenCalledWith(true);
    });
    it('applies className', () => {
        const { container } = render(_jsx(Checkbox, { label: "Test", className: "custom" }));
        expect(container.firstChild).toHaveClass('custom');
    });
    it('can be rendered checked', () => {
        render(_jsx(Checkbox, { label: "Checked", checked: true }));
        expect(screen.getByText('Checked')).toBeInTheDocument();
    });
    it('supports disabled state', () => {
        render(_jsx(Checkbox, { label: "Disabled", disabled: true }));
        expect(screen.getByText('Disabled')).toBeInTheDocument();
    });
});
//# sourceMappingURL=Checkbox.test.js.map