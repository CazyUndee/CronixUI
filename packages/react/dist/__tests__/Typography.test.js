import { jsx as _jsx } from "react/jsx-runtime";
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { H1, H2, H3, H4, H5, H6, Text, Label } from '../components/Typography.js';
describe('Typography', () => {
    it('renders H1', () => {
        render(_jsx(H1, { children: "Heading 1" }));
        expect(screen.getByText('Heading 1')).toBeInTheDocument();
    });
    it('renders H2', () => {
        render(_jsx(H2, { children: "Heading 2" }));
        expect(screen.getByText('Heading 2')).toBeInTheDocument();
    });
    it('renders H3', () => {
        render(_jsx(H3, { children: "Heading 3" }));
        expect(screen.getByText('Heading 3')).toBeInTheDocument();
    });
    it('renders H4', () => {
        render(_jsx(H4, { children: "Heading 4" }));
        expect(screen.getByText('Heading 4')).toBeInTheDocument();
    });
    it('renders H5', () => {
        render(_jsx(H5, { children: "Heading 5" }));
        expect(screen.getByText('Heading 5')).toBeInTheDocument();
    });
    it('renders H6', () => {
        render(_jsx(H6, { children: "Heading 6" }));
        expect(screen.getByText('Heading 6')).toBeInTheDocument();
    });
    it('renders Text', () => {
        render(_jsx(Text, { children: "Body text" }));
        expect(screen.getByText('Body text')).toBeInTheDocument();
    });
    it('renders Label', () => {
        render(_jsx(Label, { children: "Form label" }));
        expect(screen.getByText('Form label')).toBeInTheDocument();
    });
    it('applies className to H1', () => {
        const { container } = render(_jsx(H1, { className: "custom", children: "Test" }));
        expect(container.firstChild).toHaveClass('custom');
    });
    it('applies className to Text', () => {
        const { container } = render(_jsx(Text, { className: "custom", children: "Test" }));
        expect(container.firstChild).toHaveClass('custom');
    });
});
//# sourceMappingURL=Typography.test.js.map