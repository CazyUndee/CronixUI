import { jsx as _jsx } from "react/jsx-runtime";
import { render, screen } from '@testing-library/react';
import { Button } from '../components/Button.js';
describe('Button Component', () => {
    test('renders with default props', () => {
        render(_jsx(Button, { children: "Click me" }));
        const button = screen.getByRole('button');
        expect(button).toBeInTheDocument();
        expect(button).toHaveTextContent('Click me');
    });
    test('renders with primary variant', () => {
        render(_jsx(Button, { variant: "primary", children: "Primary Button" }));
        const button = screen.getByRole('button');
        expect(button).toBeInTheDocument();
        expect(button).toHaveClass('cn-btn-primary');
    });
    test('renders with different sizes', () => {
        render(_jsx(Button, { size: "sm", children: "Small" }));
        const button = screen.getByRole('button');
        expect(button).toHaveClass('cn-btn-sm');
    });
    test('loading state disables button and sets aria-busy', () => {
        render(_jsx(Button, { loading: true, children: "Loading" }));
        const button = screen.getByRole('button');
        expect(button).toBeDisabled();
        expect(button).toHaveAttribute('aria-busy', 'true');
        expect(screen.getByText('⏳')).toHaveAttribute('aria-hidden', 'true');
    });
    test('disabled button is disabled', () => {
        render(_jsx(Button, { disabled: true, children: "Disabled" }));
        const button = screen.getByRole('button');
        expect(button).toBeDisabled();
    });
});
//# sourceMappingURL=Button.test.js.map