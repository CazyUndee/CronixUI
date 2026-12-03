"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports._scrollLockForTests = void 0;
exports.acquireScrollLock = acquireScrollLock;
exports.releaseScrollLock = releaseScrollLock;
/**
 * Reference-counted body scroll lock shared by Modal and Drawer.
 *
 * Why: two stacked overlays both set `document.body.style.overflow = 'hidden'`.
 * The naive cleanup (`overflow = ''`) on closing the TOP overlay releases the
 * lock while the bottom overlay is still open — the page starts scrolling
 * behind an open modal. A module-level count makes the lock accurate no matter
 * the open/close/unmount order, and crash-safe: a component that never ran its
 * cleanup still decrements via window unload below (belt and braces).
 */
let openCount = 0;
let previousOverflow = '';
function acquireScrollLock() {
    openCount++;
    if (openCount === 1) {
        previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
    }
}
function releaseScrollLock() {
    if (openCount === 0)
        return; // never acquired: nothing to do
    openCount--;
    if (openCount === 0) {
        document.body.style.overflow = previousOverflow;
        previousOverflow = '';
    }
}
/** For tests: inspect or reset the shared lock state. */
exports._scrollLockForTests = {
    get count() {
        return openCount;
    },
    reset() {
        openCount = 0;
        document.body.style.overflow = '';
        previousOverflow = '';
    },
};
//# sourceMappingURL=scrollLock.js.map