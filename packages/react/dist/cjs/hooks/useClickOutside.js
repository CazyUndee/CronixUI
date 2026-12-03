"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useClickOutside = useClickOutside;
const react_1 = require("react");
/**
 * React hook that detects clicks outside a referenced element.
 * Useful for Dropdowns, Popovers, Modals, and other overlay components.
 *
 * @param ref - React ref attached to the target element
 * @param handler - Callback fired when a click occurs outside the element
 * @param options - Optional configuration
 *
 * @example
 * ```tsx
 * function Dropdown() {
 *   const [open, setOpen] = useState(false);
 *   const ref = useRef<HTMLDivElement>(null);
 *
 *   useClickOutside(ref, () => setOpen(false));
 *
 *   return (
 *     <div ref={ref}>
 *       {open && <DropdownMenu />}
 *     </div>
 *   );
 * }
 * ```
 */
function useClickOutside(ref, handler, options) {
    const events = options?.events ?? ['mousedown', 'touchstart'];
    const ignoreRefs = options?.ignoreRefs ?? [];
    (0, react_1.useEffect)(() => {
        const listener = (event) => {
            const target = event.target;
            // Skip if clicking inside the target element
            if (ref.current?.contains(target))
                return;
            // Skip if clicking inside any ignored element
            for (const ignoreRef of ignoreRefs) {
                if (ignoreRef.current?.contains(target))
                    return;
            }
            handler(event);
        };
        for (const eventType of events) {
            document.addEventListener(eventType, listener, true);
        }
        return () => {
            for (const eventType of events) {
                document.removeEventListener(eventType, listener, true);
            }
        };
    }, [ref, handler, events, ignoreRefs]);
}
//# sourceMappingURL=useClickOutside.js.map