import { jsx as _jsx } from "react/jsx-runtime";
import { render, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import Slider from '../components/Slider.js';
describe('Slider', () => {
    it('renders', () => {
        const { container } = render(_jsx(Slider, { min: 0, max: 100, value: 50 }));
        expect(container.querySelector('.cn-slider')).toBeInTheDocument();
    });
    it('applies className', () => {
        const { container } = render(_jsx(Slider, { min: 0, max: 100, value: 50, className: "custom" }));
        expect(container.firstChild).toHaveClass('custom');
    });
    it('calls onChange with value', () => {
        const onChange = jest.fn();
        const { container } = render(_jsx(Slider, { min: 0, max: 100, value: 50, onChange: onChange }));
        const input = container.querySelector('input');
        if (input) {
            fireEvent.change(input, { target: { value: 75 } });
            expect(onChange).toHaveBeenCalled();
        }
    });
    it('supports disabled state', () => {
        const { container } = render(_jsx(Slider, { min: 0, max: 100, value: 50, disabled: true }));
        const input = container.querySelector('input');
        expect(input).toBeDisabled();
    });
});
//# sourceMappingURL=Slider.test.js.map