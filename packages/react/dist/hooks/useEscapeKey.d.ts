/**
 * React hook that fires a callback when Escape is pressed.
 * Commonly used to close modals, dropdowns, and popovers.
 *
 * @param handler - Callback fired on Escape press
 * @param enabled - Whether the listener is active. Defaults to true.
 *
 * @example
 * ```tsx
 * function Modal({ onClose }) {
 *   useEscapeKey(onClose);
 *   return <div>Modal content</div>;
 * }
 * ```
 */
export declare function useEscapeKey(handler: () => void, enabled?: boolean): void;
//# sourceMappingURL=useEscapeKey.d.ts.map