import { jsx as _jsx } from "react/jsx-runtime";
import { render } from '@testing-library/react';
import '@testing-library/jest-dom';
import Spinner from '../components/Spinner.js';
describe('Spinner', () => {
    it('renders', () => {
        const { container } = render(_jsx(Spinner, {}));
        expect(container.querySelector('.cn-spinner')).toBeInTheDocument();
    });
    it('applies size', () => {
        const { container } = render(_jsx(Spinner, { size: "lg" }));
        expect(container.querySelector('.cn-spinner-lg')).toBeInTheDocument();
    });
    it('applies className', () => {
        const { container } = render(_jsx(Spinner, { className: "custom" }));
        expect(container.firstChild).toHaveClass('custom');
    });
});
//# sourceMappingURL=Spinner.test.js.map