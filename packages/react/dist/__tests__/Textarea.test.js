import { jsx as _jsx } from "react/jsx-runtime";
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import Textarea from '../components/Textarea.js';
describe('Textarea', () => {
    it('renders with placeholder', () => {
        render(_jsx(Textarea, { placeholder: "Enter text" }));
        expect(screen.getByPlaceholderText('Enter text')).toBeInTheDocument();
    });
    it('handles value change', () => {
        const onChange = jest.fn();
        render(_jsx(Textarea, { onChange: onChange }));
        fireEvent.change(screen.getByRole('textbox'), { target: { value: 'hello' } });
        expect(onChange).toHaveBeenCalled();
    });
    it('applies className', () => {
        const { container } = render(_jsx(Textarea, { className: "custom" }));
        expect(container.firstChild).toHaveClass('custom');
    });
    it('supports disabled state', () => {
        render(_jsx(Textarea, { disabled: true, placeholder: "Disabled" }));
        expect(screen.getByPlaceholderText('Disabled')).toBeDisabled();
    });
});
//# sourceMappingURL=Textarea.test.js.map