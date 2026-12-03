import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import Dropdown from '../components/Dropdown.js';
describe('Dropdown', () => {
    it('renders trigger button', () => {
        render(_jsxs(Dropdown, { trigger: _jsx("button", { children: "Menu" }), children: [_jsx(Dropdown.Item, { children: "Edit" }), _jsx(Dropdown.Item, { children: "Delete" })] }));
        expect(screen.getByText('Menu')).toBeInTheDocument();
    });
    it('shows items on trigger click', () => {
        render(_jsxs(Dropdown, { trigger: _jsx("button", { children: "Menu" }), children: [_jsx(Dropdown.Item, { children: "Edit" }), _jsx(Dropdown.Item, { children: "Delete" })] }));
        fireEvent.click(screen.getByText('Menu'));
        expect(screen.getByText('Edit')).toBeInTheDocument();
        expect(screen.getByText('Delete')).toBeInTheDocument();
    });
    it('calls item onClick', () => {
        const onClick = jest.fn();
        render(_jsx(Dropdown, { trigger: _jsx("button", { children: "Menu" }), children: _jsx(Dropdown.Item, { onClick: onClick, children: "Edit" }) }));
        fireEvent.click(screen.getByText('Menu'));
        fireEvent.click(screen.getByText('Edit'));
        expect(onClick).toHaveBeenCalled();
    });
    it('applies className', () => {
        const { container } = render(_jsx(Dropdown, { trigger: _jsx("button", { children: "Menu" }), className: "custom", children: _jsx(Dropdown.Item, { children: "Item" }) }));
        expect(container.firstChild).toHaveClass('custom');
    });
    it('renders divider', () => {
        render(_jsxs(Dropdown, { trigger: _jsx("button", { children: "Menu" }), children: [_jsx(Dropdown.Item, { children: "Edit" }), _jsx(Dropdown.Divider, {}), _jsx(Dropdown.Item, { children: "Delete" })] }));
        fireEvent.click(screen.getByText('Menu'));
        expect(screen.getByText('Edit')).toBeInTheDocument();
    });
    it('has menu role and aria-haspopup', () => {
        render(_jsx(Dropdown, { trigger: _jsx("button", { children: "Menu" }), children: _jsx(Dropdown.Item, { children: "Edit" }) }));
        const trigger = screen.getByText('Menu').closest('[role="button"]');
        expect(trigger).toHaveAttribute('aria-haspopup', 'true');
        fireEvent.click(screen.getByText('Menu'));
        expect(trigger).toHaveAttribute('aria-expanded', 'true');
        expect(screen.getByRole('menu')).toBeInTheDocument();
        expect(screen.getByRole('menuitem')).toBeInTheDocument();
    });
    it('divider has separator role', () => {
        render(_jsxs(Dropdown, { trigger: _jsx("button", { children: "Menu" }), children: [_jsx(Dropdown.Item, { children: "Edit" }), _jsx(Dropdown.Divider, {}), _jsx(Dropdown.Item, { children: "Delete" })] }));
        fireEvent.click(screen.getByText('Menu'));
        expect(screen.getByRole('separator')).toBeInTheDocument();
    });
});
//# sourceMappingURL=Dropdown.test.js.map