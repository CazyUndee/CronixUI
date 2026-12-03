export interface ColorToken {
    hex: string;
    r: number;
    g: number;
    b: number;
    a?: number;
}
export interface RgbaToken {
    r: number;
    g: number;
    b: number;
    a: number;
}
export declare const COLORS: {
    readonly bg: ColorToken;
    readonly surface: ColorToken;
    readonly surface2: ColorToken;
    readonly surface3: ColorToken;
    readonly surface4: ColorToken;
    readonly text: ColorToken;
    readonly textMuted: RgbaToken;
    readonly textDim: RgbaToken;
    readonly accent: ColorToken;
    readonly accentHover: ColorToken;
    readonly accentLight: ColorToken;
    readonly accentGlow: RgbaToken;
    readonly accentText: ColorToken;
    readonly success: ColorToken;
    readonly successBorder: RgbaToken;
    readonly successText: ColorToken;
    readonly warning: ColorToken;
    readonly warningBorder: RgbaToken;
    readonly warningText: ColorToken;
    readonly error: ColorToken;
    readonly errorBorder: RgbaToken;
    readonly errorText: ColorToken;
    readonly info: ColorToken;
    readonly infoBorder: RgbaToken;
    readonly infoText: ColorToken;
    readonly border: RgbaToken;
    readonly borderHover: RgbaToken;
    readonly borderFocus: RgbaToken;
};
export declare const TYPOGRAPHY: {
    readonly fontFamily: "'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
    readonly fontMono: "'JetBrains Mono', 'Fira Code', 'Consolas', monospace";
    readonly fontSize: {
        readonly xs: 11;
        readonly sm: 12;
        readonly base: 13;
        readonly md: 14;
        readonly lg: 16;
        readonly xl: 20;
        readonly '2xl': 28;
        readonly '3xl': 36;
    };
};
export declare const SPACING: {
    readonly 1: 4;
    readonly 2: 8;
    readonly 3: 12;
    readonly 4: 16;
    readonly 5: 20;
    readonly 6: 24;
    readonly 8: 32;
    readonly 10: 40;
    readonly 12: 48;
};
export declare const RADIUS: {
    readonly sm: 6;
    readonly default: 10;
    readonly lg: 14;
    readonly xl: 20;
    readonly full: 9999;
};
export declare const SHADOWS: {
    readonly sm: "0 1px 2px rgba(0, 0, 0, 0.3)";
    readonly default: "0 4px 12px rgba(0, 0, 0, 0.4)";
    readonly lg: "0 8px 24px rgba(0, 0, 0, 0.5)";
    readonly glow: "0 0 20px rgba(107, 35, 35, 0.3)";
};
export declare const TRANSITIONS: {
    readonly fast: "0.1s ease";
    readonly default: "0.15s ease";
    readonly slow: "0.25s ease";
};
export declare const Z_INDEX: {
    readonly dropdown: 100;
    readonly sticky: 200;
    readonly fixed: 300;
    readonly modalBackdrop: 400;
    readonly modal: 500;
    readonly popover: 600;
    readonly tooltip: 700;
    readonly toast: 800;
};
export declare const LAYOUT: {
    readonly containerMax: 1200;
    readonly sidebarWidth: 260;
    readonly headerHeight: 56;
};
export declare const VERSION = "1.0.6";
//# sourceMappingURL=tokens.d.ts.map