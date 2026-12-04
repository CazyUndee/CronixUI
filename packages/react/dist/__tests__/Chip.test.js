import { jsx as _jsx } from "react/jsx-runtime";
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Chip } from '../components/Chip.js';
describe('Chip Component', () => {
    test('renders with text', () => {
        render(_jsx(Chip, { children: "Label" }));
        expect(screen.getByText('Label')).toBeInTheDocument();
    });
    test('applies variant class', () => {
        const { container } = render(_jsx(Chip, { variant: "success", children: "Active" }));
        expect(container.firstChild).toHaveClass('cn-chip-success');
    });
    test('applies size class', () => {
        const { container } = render(_jsx(Chip, { size: "sm", children: "Small" }));
        expect(container.firstChild).toHaveClass('cn-chip-sm');
    });
    test('shows selected state', () => {
        const { container } = render(_jsx(Chip, { selected: true, children: "Selected" }));
        expect(container.firstChild).toHaveClass('cn-chip-selected');
    });
});
//# sourceMappingURL=Chip.test.js.map