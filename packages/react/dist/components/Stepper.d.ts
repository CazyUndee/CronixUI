import * as React from 'react';
export interface StepperStep {
    label: string;
    description?: string;
}
export interface StepperProps extends React.HTMLAttributes<HTMLDivElement> {
    steps: StepperStep[];
    currentStep: number;
    onStepClick?: (step: number) => void;
}
export declare const Stepper: React.FC<StepperProps>;
export default Stepper;
//# sourceMappingURL=Stepper.d.ts.map