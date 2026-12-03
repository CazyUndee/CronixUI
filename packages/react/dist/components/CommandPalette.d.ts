import * as React from 'react';
export interface CommandPaletteItem {
    title: string;
    subtitle?: string;
    icon?: React.ReactNode;
    kbd?: string;
    action?: () => void;
}
export interface CommandPaletteProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'> {
    items?: CommandPaletteItem[];
    isOpen?: boolean;
    onClose?: () => void;
    onSelect?: (item: CommandPaletteItem) => void;
    placeholder?: string;
}
export declare const CommandPalette: React.FC<CommandPaletteProps>;
export default CommandPalette;
//# sourceMappingURL=CommandPalette.d.ts.map