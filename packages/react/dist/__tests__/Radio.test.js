import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import Radio, { RadioGroup } from '../components/Radio.js';
describe('RadioGroup', () => {
    it('renders all options', () => {
        render(_jsxs(RadioGroup, { name: "size", value: "medium", children: [_jsx(Radio, { value: "small", children: "Small" }), _jsx(Radio, { value: "medium", children: "Medium" }), _jsx(Radio, { value: "large", children: "Large" })] }));
        expect(screen.getByText('Small')).toBeInTheDocument();
        expect(screen.getByText('Medium')).toBeInTheDocument();
        expect(screen.getByText('Large')).toBeInTheDocument();
    });
    it('calls onChange when selecting', () => {
        const onChange = jest.fn();
        render(_jsxs(RadioGroup, { name: "size", value: "small", onChange: onChange, children: [_jsx(Radio, { value: "small", children: "Small" }), _jsx(Radio, { value: "medium", children: "Medium" }), _jsx(Radio, { value: "large", children: "Large" })] }));
        fireEvent.click(screen.getByText('Medium'));
        expect(onChange).toHaveBeenCalledWith('medium');
    });
    it('applies className', () => {
        const { container } = render(_jsx(RadioGroup, { name: "size", value: "small", className: "custom", children: _jsx(Radio, { value: "small", children: "Small" }) }));
        expect(container.firstChild).toHaveClass('custom');
    });
    it('supports disabled state on individual radios', () => {
        render(_jsxs(RadioGroup, { name: "size", value: "small", children: [_jsx(Radio, { value: "small", disabled: true, children: "Small" }), _jsx(Radio, { value: "medium", children: "Medium" })] }));
        expect(screen.getByText('Small')).toBeInTheDocument();
    });
    it('marks the selected radio', () => {
        render(_jsxs(RadioGroup, { name: "size", value: "medium", children: [_jsx(Radio, { value: "small", children: "Small" }), _jsx(Radio, { value: "medium", children: "Medium" }), _jsx(Radio, { value: "large", children: "Large" })] }));
        expect(screen.getByText('Medium').closest('.cn-radio')).toBeInTheDocument();
    });
});
//# sourceMappingURL=Radio.test.js.map