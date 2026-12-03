import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export const Stepper = ({ steps, currentStep, onStepClick, className = '', ...props }) => {
    return (_jsx("div", { className: `cn-stepper ${className}`.trim(), role: "list", "aria-label": "Progress", ...props, children: steps.map((step, index) => (_jsxs("div", { className: `cn-stepper-step ${index < currentStep ? 'completed' :
                index === currentStep ? 'active' : 'pending'}`, role: "listitem", "aria-current": index === currentStep ? 'step' : undefined, onClick: () => onStepClick?.(index), onKeyDown: (e) => {
                if (onStepClick && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onStepClick(index);
                }
            }, tabIndex: onStepClick ? 0 : undefined, children: [_jsx("div", { className: "cn-stepper-indicator", children: _jsx("span", { className: "cn-stepper-number", children: index < currentStep ? '✓' : index + 1 }) }), _jsxs("div", { className: "cn-stepper-content", children: [_jsx("div", { className: "cn-stepper-label", children: step.label }), step.description && (_jsx("div", { className: "cn-stepper-description", children: step.description }))] }), index < steps.length - 1 && (_jsx("div", { className: `cn-stepper-connector ${index < currentStep ? 'completed' : ''}`, "aria-hidden": "true" }))] }, index))) }));
};
Stepper.displayName = 'Stepper';
export default Stepper;
//# sourceMappingURL=Stepper.js.map