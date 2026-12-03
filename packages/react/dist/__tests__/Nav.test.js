import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import Nav from '../components/Nav.js';
describe('Nav', () => {
    it('renders all items', () => {
        render(_jsxs(Nav, { children: [_jsx(Nav.Item, { id: "home", children: "Home" }), _jsx(Nav.Item, { id: "about", children: "About" }), _jsx(Nav.Item, { id: "contact", children: "Contact" })] }));
        expect(screen.getByText('Home')).toBeInTheDocument();
        expect(screen.getByText('About')).toBeInTheDocument();
        expect(screen.getByText('Contact')).toBeInTheDocument();
    });
    it('applies className', () => {
        const { container } = render(_jsx(Nav, { className: "custom", children: _jsx(Nav.Item, { id: "home", children: "Home" }) }));
        expect(container.firstChild).toHaveClass('custom');
    });
    it('highlights active item', () => {
        render(_jsxs(Nav, { defaultActive: "about", children: [_jsx(Nav.Item, { id: "home", children: "Home" }), _jsx(Nav.Item, { id: "about", children: "About" })] }));
        expect(screen.getByText('About').closest('.cn-nav-item')).toHaveClass('cn-nav-active');
    });
    it('calls onChange when clicking an item', () => {
        const onChange = jest.fn();
        render(_jsxs(Nav, { onChange: onChange, children: [_jsx(Nav.Item, { id: "home", children: "Home" }), _jsx(Nav.Item, { id: "about", children: "About" })] }));
        fireEvent.click(screen.getByText('About'));
        expect(onChange).toHaveBeenCalledWith('about');
    });
});
//# sourceMappingURL=Nav.test.js.map