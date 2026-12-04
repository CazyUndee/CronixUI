import { jsx as _jsx } from "react/jsx-runtime";
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import Tag from '../components/Tag.js';
describe('Tag', () => {
    it('renders text', () => {
        render(_jsx(Tag, { children: "Design" }));
        expect(screen.getByText('Design')).toBeInTheDocument();
    });
    it('applies className', () => {
        const { container } = render(_jsx(Tag, { className: "custom", children: "Test" }));
        expect(container.firstChild).toHaveClass('custom');
    });
    it('renders remove button when onRemove is provided', () => {
        const onRemove = jest.fn();
        render(_jsx(Tag, { onRemove: onRemove, children: "Dismissable" }));
        expect(screen.getByLabelText('Remove')).toBeInTheDocument();
    });
    it('calls onRemove when remove button is clicked', () => {
        const onRemove = jest.fn();
        render(_jsx(Tag, { onRemove: onRemove, children: "Dismissable" }));
        fireEvent.click(screen.getByLabelText('Remove'));
        expect(onRemove).toHaveBeenCalled();
    });
});
//# sourceMappingURL=Tag.test.js.map