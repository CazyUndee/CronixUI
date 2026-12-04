import React from 'react';
export type ThemeMode = 'light' | 'dark' | 'system';
export interface ThemeContextValue {
    /** Current resolved theme ('light' or 'dark') */
    resolvedTheme: 'light' | 'dark';
    /** Current mode setting ('light', 'dark', or 'system') */
    mode: ThemeMode;
    /** Set the theme mode */
    setMode: (mode: ThemeMode) => void;
    /** Toggle between light and dark */
    toggle: () => void;
}
declare const ThemeContext: React.Context<ThemeContextValue | undefined>;
export interface ThemeProviderProps {
    children: React.ReactNode;
    /** Initial theme mode. Defaults to 'dark' */
    defaultMode?: ThemeMode;
    /** localStorage key for persistence */
    storageKey?: string;
    /** Whether to respect prefers-color-scheme when mode is 'system'. Defaults to true */
    respectSystemPreference?: boolean;
}
/**
 * ThemeProvider enables programmatic theme switching across CronixUI.
 *
 * Sets `data-theme` attribute on `document.documentElement` and syncs
 * with CSS custom properties defined in variables.css.
 *
 * @example
 * ```tsx
 * import { ThemeProvider, useTheme } from '@cronixui/react';
 *
 * function App() {
 *   return (
 *     <ThemeProvider defaultMode="dark">
 *       <MyApp />
 *     </ThemeProvider>
 *   );
 * }
 *
 * function ThemeToggle() {
 *   const { mode, setMode, toggle, resolvedTheme } = useTheme();
 *   return <button onClick={toggle}>Current: {resolvedTheme}</button>;
 * }
 * ```
 */
export declare function ThemeProvider({ children, defaultMode, storageKey, respectSystemPreference, }: ThemeProviderProps): import("react/jsx-runtime").JSX.Element;
/**
 * Access the current theme context. Must be used inside a ThemeProvider.
 * @throws Error if used outside a ThemeProvider.
 */
export declare function useTheme(): ThemeContextValue;
export { ThemeContext };
//# sourceMappingURL=ThemeProvider.d.ts.map