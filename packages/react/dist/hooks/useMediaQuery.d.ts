/**
 * React hook that tracks a CSS media query.
 *
 * @param query - CSS media query string, e.g. `(min-width: 768px)`
 * @returns `true` when the query matches, `false` otherwise
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const isMobile = useMediaQuery('(max-width: 640px)');
 *   const isDesktop = useMediaQuery('(min-width: 1024px)');
 *
 *   return (
 *     <div>
 *       {isMobile ? <MobileNav /> : <DesktopNav />}
 *       <p>Screen is {isDesktop ? 'wide' : 'narrow'}</p>
 *     </div>
 *   );
 * }
 * ```
 */
export declare function useMediaQuery(query: string): boolean;
/**
 * Predefined breakpoint queries matching CronixUI's responsive design tokens.
 *
 * @example
 * ```tsx
 * const isMobile = useBreakpoint('sm');  // max-width: 640px
 * const isTablet = useBreakpoint('md');  // max-width: 768px
 * ```
 */
export declare const breakpoints: {
    /** max-width: 640px */
    readonly sm: "(max-width: 640px)";
    /** max-width: 768px */
    readonly md: "(max-width: 768px)";
    /** max-width: 1024px */
    readonly lg: "(max-width: 1024px)";
    /** min-width: 641px */
    readonly smUp: "(min-width: 641px)";
    /** min-width: 769px */
    readonly mdUp: "(min-width: 769px)";
    /** min-width: 1025px */
    readonly lgUp: "(min-width: 1025px)";
    /** min-width: 1280px */
    readonly xlUp: "(min-width: 1280px)";
    /** prefers-color-scheme: dark */
    readonly dark: "(prefers-color-scheme: dark)";
    /** prefers-reduced-motion: reduce */
    readonly reducedMotion: "(prefers-reduced-motion: reduce)";
    /** hover: hover (pointer device) */
    readonly hover: "(hover: hover)";
};
export type Breakpoint = keyof typeof breakpoints;
/**
 * Simplified hook using predefined breakpoint tokens.
 *
 * @example
 * ```tsx
 * const isMobile = useBreakpoint('sm');
 * const prefersDark = useBreakpoint('dark');
 * ```
 */
export declare function useBreakpoint(bp: Breakpoint): boolean;
//# sourceMappingURL=useMediaQuery.d.ts.map