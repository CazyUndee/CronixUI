import { jsx as _jsx } from "react/jsx-runtime";
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import EmptyState from '../components/EmptyState.js';
describe('EmptyState', () => {
    it('renders title', () => {
        render(_jsx(EmptyState, { title: "No data" }));
        expect(screen.getByText('No data')).toBeInTheDocument();
    });
    it('renders description', () => {
        render(_jsx(EmptyState, { title: "Empty", description: "Nothing to show" }));
        expect(screen.getByText('Nothing to show')).toBeInTheDocument();
    });
    it('applies className', () => {
        const { container } = render(_jsx(EmptyState, { title: "Test", className: "custom" }));
        expect(container.firstChild).toHaveClass('custom');
    });
});
//# sourceMappingURL=EmptyState.test.js.map