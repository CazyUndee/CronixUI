"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Stepper = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const Stepper = ({ steps, currentStep, onStepClick, className = '', ...props }) => {
    return ((0, jsx_runtime_1.jsx)("div", { className: `cn-stepper ${className}`.trim(), role: "list", "aria-label": "Progress", ...props, children: steps.map((step, index) => ((0, jsx_runtime_1.jsxs)("div", { className: `cn-stepper-step ${index < currentStep ? 'completed' :
                index === currentStep ? 'active' : 'pending'}`, role: "listitem", "aria-current": index === currentStep ? 'step' : undefined, onClick: () => onStepClick?.(index), onKeyDown: (e) => {
                if (onStepClick && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onStepClick(index);
                }
            }, tabIndex: onStepClick ? 0 : undefined, children: [(0, jsx_runtime_1.jsx)("div", { className: "cn-stepper-indicator", children: (0, jsx_runtime_1.jsx)("span", { className: "cn-stepper-number", children: index < currentStep ? '✓' : index + 1 }) }), (0, jsx_runtime_1.jsxs)("div", { className: "cn-stepper-content", children: [(0, jsx_runtime_1.jsx)("div", { className: "cn-stepper-label", children: step.label }), step.description && ((0, jsx_runtime_1.jsx)("div", { className: "cn-stepper-description", children: step.description }))] }), index < steps.length - 1 && ((0, jsx_runtime_1.jsx)("div", { className: `cn-stepper-connector ${index < currentStep ? 'completed' : ''}`, "aria-hidden": "true" }))] }, index))) }));
};
exports.Stepper = Stepper;
exports.Stepper.displayName = 'Stepper';
exports.default = exports.Stepper;
//# sourceMappingURL=Stepper.js.map