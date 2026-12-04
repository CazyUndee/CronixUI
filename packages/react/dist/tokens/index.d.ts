export declare const tokens: {
    readonly colors: {
        readonly bg: "#0a0a0a";
        readonly surface: "#111111";
        readonly surface2: "#1a1a1a";
        readonly surface3: "#222222";
        readonly surface4: "#2a2a2a";
        readonly border: "rgba(255, 255, 255, 0.08)";
        readonly borderHover: "rgba(255, 255, 255, 0.15)";
        readonly borderFocus: "rgba(255, 255, 255, 0.25)";
        readonly text: "#f0ede8";
        readonly textMuted: "rgba(240, 237, 232, 0.5)";
        readonly textDim: "rgba(240, 237, 232, 0.25)";
        readonly accent: "#6b2323";
        readonly accentHover: "#7d2a2a";
        readonly accentLight: "#8a3535";
        readonly accentGlow: "rgba(107, 35, 35, 0.3)";
        readonly accentText: "#c97a7a";
        readonly success: "#1e5028";
        readonly successBorder: "rgba(60, 140, 70, 0.4)";
        readonly successText: "#6bc47a";
        readonly warning: "#503c14";
        readonly warningBorder: "rgba(150, 110, 30, 0.4)";
        readonly warningText: "#c4a43a";
        readonly error: "#501414";
        readonly errorBorder: "rgba(180, 60, 60, 0.4)";
        readonly errorText: "#c46b6b";
        readonly info: "#143550";
        readonly infoBorder: "rgba(60, 140, 200, 0.4)";
        readonly infoText: "#6ba8c4";
    };
    readonly typography: {
        readonly fontFamily: "'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
        readonly fontFamilyMono: "'JetBrains Mono', 'Fira Code', 'Consolas', monospace";
        readonly fontSize: {
            readonly xs: "11px";
            readonly sm: "12px";
            readonly base: "13px";
            readonly md: "14px";
            readonly lg: "16px";
            readonly xl: "20px";
            readonly '2xl': "28px";
            readonly '3xl': "36px";
        };
    };
    readonly spacing: {
        readonly 1: "4px";
        readonly 2: "8px";
        readonly 3: "12px";
        readonly 4: "16px";
        readonly 5: "20px";
        readonly 6: "24px";
        readonly 8: "32px";
        readonly 10: "40px";
        readonly 12: "48px";
    };
    readonly borderRadius: {
        readonly sm: "6px";
        readonly base: "10px";
        readonly lg: "14px";
        readonly xl: "20px";
        readonly full: "9999px";
    };
    readonly shadows: {
        readonly sm: "0 1px 2px rgba(0, 0, 0, 0.3)";
        readonly base: "0 4px 12px rgba(0, 0, 0, 0.4)";
        readonly lg: "0 8px 24px rgba(0, 0, 0, 0.5)";
        readonly glow: "0 0 20px rgba(107, 35, 35, 0.3)";
    };
    readonly transitions: {
        readonly fast: "0.1s ease";
        readonly base: "0.15s ease";
        readonly slow: "0.25s ease";
    };
    readonly zIndex: {
        readonly dropdown: 100;
        readonly sticky: 200;
        readonly fixed: 300;
        readonly modalBackdrop: 400;
        readonly modal: 500;
        readonly popover: 600;
        readonly tooltip: 700;
        readonly toast: 800;
    };
    readonly layout: {
        readonly containerMax: "1200px";
        readonly sidebarWidth: "260px";
        readonly headerHeight: "56px";
    };
};
export type Tokens = typeof tokens;
export default tokens;
//# sourceMappingURL=index.d.ts.map