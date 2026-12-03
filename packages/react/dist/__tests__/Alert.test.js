import { jsx as _jsx } from "react/jsx-runtime";
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import Alert from '../components/Alert.js';
describe('Alert', () => {
    it('renders message', () => {
        render(_jsx(Alert, { children: "Something happened" }));
        expect(screen.getByText('Something happened')).toBeInTheDocument();
    });
    it('renders with info variant by default', () => {
        const { container } = render(_jsx(Alert, { children: "Info" }));
        expect(container.firstChild).toHaveClass('cn-alert');
    });
    it('renders with success variant', () => {
        const { container } = render(_jsx(Alert, { variant: "success", children: "Done" }));
        expect(container.firstChild).toHaveClass('cn-alert-success');
    });
    it('renders with warning variant', () => {
        const { container } = render(_jsx(Alert, { variant: "warning", children: "Caution" }));
        expect(container.firstChild).toHaveClass('cn-alert-warning');
    });
    it('renders with error variant', () => {
        const { container } = render(_jsx(Alert, { variant: "error", children: "Oops" }));
        expect(container.firstChild).toHaveClass('cn-alert-error');
    });
    it('applies className', () => {
        const { container } = render(_jsx(Alert, { className: "custom", children: "Test" }));
        expect(container.firstChild).toHaveClass('custom');
    });
});
//# sourceMappingURL=Alert.test.js.map