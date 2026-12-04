import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { render } from '@testing-library/react';
import '@testing-library/jest-dom';
import Stack, { HStack, Divider } from '../components/Stack.js';
describe('Stack', () => {
    it('renders children', () => {
        const { container } = render(_jsxs(Stack, { children: [_jsx("div", { children: "Child 1" }), _jsx("div", { children: "Child 2" })] }));
        expect(container.querySelector('.cn-stack')).toBeInTheDocument();
    });
    it('applies spacing class', () => {
        const { container } = render(_jsx(Stack, { spacing: "2", children: _jsx("div", { children: "Child" }) }));
        expect(container.querySelector('.cn-stack-2')).toBeInTheDocument();
    });
    it('applies className', () => {
        const { container } = render(_jsx(Stack, { className: "custom", children: _jsx("div", { children: "Test" }) }));
        expect(container.firstChild).toHaveClass('custom');
    });
});
describe('HStack', () => {
    it('renders horizontal layout', () => {
        const { container } = render(_jsxs(HStack, { children: [_jsx("div", { children: "A" }), _jsx("div", { children: "B" })] }));
        expect(container.querySelector('.cn-hstack')).toBeInTheDocument();
    });
});
describe('Divider', () => {
    it('renders a separator', () => {
        const { container } = render(_jsx(Divider, {}));
        expect(container.querySelector('.cn-divider')).toBeInTheDocument();
    });
    it('applies className', () => {
        const { container } = render(_jsx(Divider, { className: "custom" }));
        expect(container.firstChild).toHaveClass('custom');
    });
});
//# sourceMappingURL=Stack.test.js.map