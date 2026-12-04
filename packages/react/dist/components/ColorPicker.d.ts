import * as React from 'react';
export interface ColorPickerProps {
    value?: string;
    onChange?: (color: string) => void;
    presets?: string[];
    showInput?: boolean;
}
export declare const ColorPicker: React.FC<ColorPickerProps>;
export default ColorPicker;
//# sourceMappingURL=ColorPicker.d.ts.map