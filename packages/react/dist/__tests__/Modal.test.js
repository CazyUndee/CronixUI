import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { render, screen, fireEvent } from '@testing-library/react';
import { Modal } from '../components/Modal.js';
describe('Modal Component', () => {
    test('renders when isOpen is true', () => {
        render(_jsxs(Modal, { isOpen: true, children: [_jsx(Modal.Header, { children: "Title" }), _jsx(Modal.Body, { children: "Content" }), _jsx(Modal.Footer, { children: "Footer" })] }));
        expect(screen.getByRole('dialog')).toBeInTheDocument();
        expect(screen.getByText('Title')).toBeInTheDocument();
        expect(screen.getByText('Content')).toBeInTheDocument();
    });
    test('does not render when isOpen is false', () => {
        render(_jsx(Modal, { isOpen: false, children: _jsx(Modal.Body, { children: "Content" }) }));
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    test('has aria-modal attribute', () => {
        render(_jsx(Modal, { isOpen: true, children: _jsx(Modal.Body, { children: "Content" }) }));
        expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
    });
    test('closes on Escape key', () => {
        const onClose = jest.fn();
        render(_jsx(Modal, { isOpen: true, onClose: onClose, children: _jsx(Modal.Body, { children: "Content" }) }));
        fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
        expect(onClose).toHaveBeenCalledTimes(1);
    });
    test('closes on backdrop click', () => {
        const onClose = jest.fn();
        render(_jsx(Modal, { isOpen: true, onClose: onClose, children: _jsx(Modal.Body, { children: "Content" }) }));
        fireEvent.click(screen.getByRole('dialog'));
        expect(onClose).toHaveBeenCalledTimes(1);
    });
    test('close button has aria-label', () => {
        render(_jsx(Modal, { isOpen: true, children: _jsx(Modal.Header, { onClose: jest.fn(), children: "Title" }) }));
        expect(screen.getByLabelText('Close')).toBeInTheDocument();
    });
    test('applies size classes', () => {
        const { rerender } = render(_jsx(Modal, { isOpen: true, size: "lg", children: _jsx(Modal.Body, { children: "Content" }) }));
        expect(screen.getByText('Content').closest('.cn-modal')).toHaveClass('cn-modal-lg');
        rerender(_jsx(Modal, { isOpen: true, size: "xl", children: _jsx(Modal.Body, { children: "Content" }) }));
        expect(screen.getByText('Content').closest('.cn-modal')).toHaveClass('cn-modal-xl');
    });
});
//# sourceMappingURL=Modal.test.js.map