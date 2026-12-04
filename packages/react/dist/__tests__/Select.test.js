import { jsx as _jsx } from "react/jsx-runtime";
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import Select from '../components/Select.js';
const options = [
    { value: 'apple', label: 'Apple' },
    { value: 'banana', label: 'Banana' },
    { value: 'cherry', label: 'Cherry' },
];
describe('Select', () => {
    it('renders with options', () => {
        render(_jsx(Select, { options: options, placeholder: "Choose fruit" }));
        expect(screen.getByText('Choose fruit')).toBeInTheDocument();
    });
    it('opens dropdown on click', () => {
        render(_jsx(Select, { options: options }));
        fireEvent.click(screen.getByRole('combobox'));
        expect(screen.getByText('Apple')).toBeInTheDocument();
    });
    it('applies className', () => {
        const { container } = render(_jsx(Select, { options: options, className: "custom" }));
        expect(container.firstChild).toHaveClass('custom');
    });
    it('can be disabled', () => {
        render(_jsx(Select, { options: options, disabled: true }));
        expect(screen.getByRole('combobox')).toBeDisabled();
    });
});
//# sourceMappingURL=Select.test.js.map