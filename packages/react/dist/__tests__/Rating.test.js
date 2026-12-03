import { jsx as _jsx } from "react/jsx-runtime";
import { render, screen, fireEvent } from '@testing-library/react';
import { Rating } from '../components/Rating.js';
describe('Rating Component', () => {
    test('renders 5 stars by default', () => {
        render(_jsx(Rating, {}));
        const stars = screen.getAllByRole('radio');
        expect(stars).toHaveLength(5);
    });
    test('renders with custom max', () => {
        render(_jsx(Rating, { max: 10 }));
        expect(screen.getAllByRole('radio')).toHaveLength(10);
    });
    test('marks stars up to value as active', () => {
        render(_jsx(Rating, { value: 3 }));
        const stars = screen.getAllByRole('radio');
        expect(stars[0]).toHaveClass('cn-rating-star-active');
        expect(stars[2]).toHaveClass('cn-rating-star-active');
        expect(stars[3]).not.toHaveClass('cn-rating-star-active');
    });
    test('calls onChange with star value on click', () => {
        const onChange = jest.fn();
        render(_jsx(Rating, { onChange: onChange }));
        const stars = screen.getAllByRole('radio');
        fireEvent.click(stars[3]);
        expect(onChange).toHaveBeenCalledWith(4);
    });
    test('does not fire onChange when disabled', () => {
        const onChange = jest.fn();
        render(_jsx(Rating, { disabled: true, onChange: onChange }));
        const stars = screen.getAllByRole('radio');
        fireEvent.click(stars[2]);
        expect(onChange).not.toHaveBeenCalled();
    });
    test('supports arrow key navigation', () => {
        const onChange = jest.fn();
        render(_jsx(Rating, { value: 2, onChange: onChange }));
        const stars = screen.getAllByRole('radio');
        fireEvent.keyDown(stars[1], { key: 'ArrowRight' });
        expect(onChange).toHaveBeenCalledWith(3);
    });
    test('supports Home and End keys', () => {
        const onChange = jest.fn();
        render(_jsx(Rating, { value: 3, onChange: onChange }));
        const stars = screen.getAllByRole('radio');
        fireEvent.keyDown(stars[2], { key: 'End' });
        expect(onChange).toHaveBeenCalledWith(5);
        fireEvent.keyDown(stars[4], { key: 'Home' });
        expect(onChange).toHaveBeenCalledWith(1);
    });
    test('has radiogroup role with label', () => {
        render(_jsx(Rating, {}));
        expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-label', 'Rating');
    });
});
//# sourceMappingURL=Rating.test.js.map