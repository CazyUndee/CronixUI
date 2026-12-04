"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useEscapeKey = useEscapeKey;
const react_1 = require("react");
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
function useEscapeKey(handler, enabled = true) {
    const stableHandler = (0, react_1.useCallback)(handler, [handler]);
    (0, react_1.useEffect)(() => {
        if (!enabled)
            return;
        const listener = (event) => {
            if (event.key === 'Escape' || event.key === 'Esc') {
                event.preventDefault();
                stableHandler();
            }
        };
        document.addEventListener('keydown', listener);
        return () => document.removeEventListener('keydown', listener);
    }, [stableHandler, enabled]);
}
//# sourceMappingURL=useEscapeKey.js.map