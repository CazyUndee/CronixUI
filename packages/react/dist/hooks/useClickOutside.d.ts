import { type RefObject } from 'react';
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
export declare function useClickOutside<T extends HTMLElement = HTMLElement>(ref: RefObject<T>, handler: (event: MouseEvent | TouchEvent) => void, options?: {
    /** Event types to listen for. Defaults to ['mousedown', 'touchstart'] */
    events?: Array<'mousedown' | 'touchstart' | 'pointerdown'>;
    /** Elements to ignore (e.g., the trigger button) */
    ignoreRefs?: Array<RefObject<HTMLElement>>;
}): void;
//# sourceMappingURL=useClickOutside.d.ts.map