import { jsx as _jsx } from "react/jsx-runtime";
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import Input from '../components/Input.js';
describe('Input', () => {
    it('renders with placeholder', () => {
        render(_jsx(Input, { placeholder: "Enter text" }));
        expect(screen.getByPlaceholderText('Enter text')).toBeInTheDocument();
    });
    it('handles value change', () => {
        const onChange = jest.fn();
        render(_jsx(Input, { onChange: onChange }));
        fireEvent.change(screen.getByRole('textbox'), { target: { value: 'hello' } });
        expect(onChange).toHaveBeenCalled();
    });
    it('applies className', () => {
        const { container } = render(_jsx(Input, { className: "custom" }));
        expect(container.firstChild).toHaveClass('custom');
    });
    it('supports disabled state', () => {
        render(_jsx(Input, { disabled: true, placeholder: "Disabled" }));
        expect(screen.getByPlaceholderText('Disabled')).toBeDisabled();
    });
    it('renders with error state', () => {
        const { container } = render(_jsx(Input, { error: true }));
        expect(container.querySelector('.cn-input-error')).toBeInTheDocument();
    });
    it('renders different sizes', () => {
        const { container } = render(_jsx(Input, { size: "lg", placeholder: "Large" }));
        expect(container.firstChild).toHaveClass('cn-input-lg');
    });
});
//# sourceMappingURL=Input.test.js.map