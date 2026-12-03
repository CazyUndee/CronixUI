import { jsx as _jsx } from "react/jsx-runtime";
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Avatar } from '../components/Avatar.js';
describe('Avatar', () => {
    it('renders initials', () => {
        render(_jsx(Avatar, { initials: "JD" }));
        expect(screen.getByText('JD')).toBeInTheDocument();
    });
    it('applies size class', () => {
        const { container } = render(_jsx(Avatar, { initials: "AB", size: "lg" }));
        expect(container.firstChild).toHaveClass('cn-avatar');
    });
    it('applies className', () => {
        const { container } = render(_jsx(Avatar, { initials: "AB", className: "custom" }));
        expect(container.firstChild).toHaveClass('custom');
    });
    it('renders with default size', () => {
        const { container } = render(_jsx(Avatar, { initials: "X" }));
        expect(container.firstChild).toHaveClass('cn-avatar');
    });
});
//# sourceMappingURL=Avatar.test.js.map