import { jsx as _jsx } from "react/jsx-runtime";
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import Notification from '../components/Notification.js';
describe('Notification', () => {
    it('renders title and message when isOpen', () => {
        render(_jsx(Notification, { isOpen: true, onClose: jest.fn(), title: "Alert", message: "Something happened" }));
        expect(screen.getByText('Alert')).toBeInTheDocument();
        expect(screen.getByText('Something happened')).toBeInTheDocument();
    });
    it('does not render when isOpen is false', () => {
        render(_jsx(Notification, { isOpen: false, onClose: jest.fn(), title: "Alert", message: "Hidden" }));
        expect(screen.queryByText('Alert')).not.toBeInTheDocument();
    });
    it('renders close button', () => {
        render(_jsx(Notification, { isOpen: true, onClose: jest.fn(), message: "Test" }));
        expect(screen.getByText('×')).toBeInTheDocument();
    });
    it('calls onClose when close button clicked', () => {
        const onClose = jest.fn();
        render(_jsx(Notification, { isOpen: true, onClose: onClose, message: "Test" }));
        fireEvent.click(screen.getByText('×'));
        expect(onClose).toHaveBeenCalled();
    });
    it('applies variant class', () => {
        const { container } = render(_jsx(Notification, { isOpen: true, onClose: jest.fn(), variant: "success", message: "Done" }));
        expect(container.querySelector('.cn-notification-success')).toBeInTheDocument();
    });
    it('renders message without title', () => {
        render(_jsx(Notification, { isOpen: true, onClose: jest.fn(), message: "Just message" }));
        expect(screen.getByText('Just message')).toBeInTheDocument();
    });
});
//# sourceMappingURL=Notification.test.js.map