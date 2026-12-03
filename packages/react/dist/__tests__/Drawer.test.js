import { jsx as _jsx } from "react/jsx-runtime";
import { render, screen, fireEvent } from '@testing-library/react';
import { Drawer } from '../components/Drawer.js';
describe('Drawer Component', () => {
    test('renders when isOpen is true', () => {
        render(_jsx(Drawer, { isOpen: true, onClose: jest.fn(), title: "Test Drawer", children: _jsx("p", { children: "Drawer content" }) }));
        expect(screen.getByRole('dialog')).toBeInTheDocument();
        expect(screen.getByText('Test Drawer')).toBeInTheDocument();
        expect(screen.getByText('Drawer content')).toBeInTheDocument();
    });
    test('does not render when isOpen is false', () => {
        render(_jsx(Drawer, { isOpen: false, onClose: jest.fn(), children: _jsx("p", { children: "Content" }) }));
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    test('has aria-modal and aria-label', () => {
        render(_jsx(Drawer, { isOpen: true, onClose: jest.fn(), title: "Settings", children: _jsx("p", { children: "Content" }) }));
        const dialog = screen.getByRole('dialog');
        expect(dialog).toHaveAttribute('aria-modal', 'true');
        expect(dialog).toHaveAttribute('aria-label', 'Settings');
    });
    test('closes on Escape key', () => {
        const onClose = jest.fn();
        render(_jsx(Drawer, { isOpen: true, onClose: onClose, title: "Drawer", children: _jsx("p", { children: "Content" }) }));
        fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
        expect(onClose).toHaveBeenCalledTimes(1);
    });
    test('close button has aria-label', () => {
        render(_jsx(Drawer, { isOpen: true, onClose: jest.fn(), title: "Drawer", children: _jsx("p", { children: "Content" }) }));
        expect(screen.getByLabelText('Close')).toBeInTheDocument();
    });
    test('applies side and size classes', () => {
        render(_jsx(Drawer, { isOpen: true, onClose: jest.fn(), side: "left", size: "lg", children: _jsx("p", { children: "Content" }) }));
        const dialog = screen.getByRole('dialog');
        expect(dialog).toHaveClass('cn-drawer-left');
        expect(dialog).toHaveClass('cn-drawer-lg');
    });
    test('falls back to default aria-label when no title', () => {
        render(_jsx(Drawer, { isOpen: true, onClose: jest.fn(), children: _jsx("p", { children: "Content" }) }));
        expect(screen.getByRole('dialog')).toHaveAttribute('aria-label', 'Drawer');
    });
});
//# sourceMappingURL=Drawer.test.js.map