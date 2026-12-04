import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import List, { ListItem } from '../components/List.js';
describe('List', () => {
    it('renders list items', () => {
        render(_jsxs(List, { children: [_jsx(ListItem, { title: "First item", subtitle: "Description 1" }), _jsx(ListItem, { title: "Second item", subtitle: "Description 2" }), _jsx(ListItem, { title: "Third item" })] }));
        expect(screen.getByText('First item')).toBeInTheDocument();
        expect(screen.getByText('Second item')).toBeInTheDocument();
        expect(screen.getByText('Third item')).toBeInTheDocument();
    });
    it('renders subtitles', () => {
        render(_jsx(List, { children: _jsx(ListItem, { title: "Item", subtitle: "Description" }) }));
        expect(screen.getByText('Description')).toBeInTheDocument();
    });
    it('calls onClick when a clickable item is clicked', () => {
        const onClick = jest.fn();
        render(_jsx(List, { children: _jsx(ListItem, { title: "Clickable", clickable: true, onClick: onClick }) }));
        fireEvent.click(screen.getByText('Clickable'));
        expect(onClick).toHaveBeenCalled();
    });
    it('applies className', () => {
        const { container } = render(_jsx(List, { className: "custom", children: _jsx(ListItem, { title: "Item" }) }));
        expect(container.firstChild).toHaveClass('custom');
    });
});
//# sourceMappingURL=List.test.js.map