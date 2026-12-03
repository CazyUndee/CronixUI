import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import Card from '../components/Card.js';
describe('Card', () => {
    it('renders content', () => {
        render(_jsx(Card, { children: "Card body" }));
        expect(screen.getByText('Card body')).toBeInTheDocument();
    });
    it('renders with compound pattern', () => {
        render(_jsxs(Card, { children: [_jsxs(Card.Header, { children: [_jsx(Card.Title, { children: "My Title" }), _jsx(Card.Subtitle, { children: "Subtitle" })] }), _jsx(Card.Body, { children: "Content" })] }));
        expect(screen.getByText('My Title')).toBeInTheDocument();
        expect(screen.getByText('Subtitle')).toBeInTheDocument();
        expect(screen.getByText('Content')).toBeInTheDocument();
    });
    it('applies className', () => {
        const { container } = render(_jsx(Card, { className: "custom", children: "Test" }));
        expect(container.firstChild).toHaveClass('custom');
    });
    it('renders card structure', () => {
        const { container } = render(_jsx(Card, { children: "Content" }));
        expect(container.querySelector('.cn-card')).toBeInTheDocument();
    });
    it('renders clickable card', () => {
        const { container } = render(_jsx(Card, { clickable: true, children: "Content" }));
        expect(container.querySelector('.cn-card-clickable')).toBeInTheDocument();
    });
    it('renders with footer', () => {
        render(_jsxs(Card, { children: [_jsx(Card.Body, { children: "Content" }), _jsx(Card.Footer, { children: "Footer" })] }));
        expect(screen.getByText('Footer')).toBeInTheDocument();
    });
});
//# sourceMappingURL=Card.test.js.map