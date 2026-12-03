/**
 * Overlay scroll-lock regression tests.
 *
 * The body scroll lock is shared global state managed by Modal and Drawer.
 * The original implementation set `document.body.style.overflow` directly,
 * which broke in two production-shaped scenarios (both are probed here as
 * they originally failed):
 *
 *  1. Stacked overlays: open Modal A, then Modal B; close B -> A's lock was
 *     released too and the page scrolled behind a still-open modal. Same for
 *     a Drawer + Modal combination.
 *  2. Handler identity churn: the Modal effect depended on `onClose`, so any
 *     render with a fresh inline onClose tore down and re-ran the effect,
 *     briefly releasing the lock and restoring focus mid-interaction.
 *
 * The lock is now reference-counted (components/scrollLock.ts) and the
 * Escape handler reads the latest onClose from a ref instead of the effect
 * dependency list.
 */
import { render } from '@testing-library/react';
import { Modal } from '../components/Modal';
import { Drawer } from '../components/Drawer';
import { _scrollLockForTests } from '../components/scrollLock';

beforeEach(() => {
  _scrollLockForTests.reset();
});

describe('Overlay scroll lock (Modal + Drawer share it)', () => {
  it('locks the body while an overlay is open and releases when closed', () => {
    expect(document.body.style.overflow).toBe('');
    const { unmount } = render(<Modal isOpen><Modal.Body>A</Modal.Body></Modal>);
    expect(document.body.style.overflow).toBe('hidden');
    unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('keeps the lock while ANY overlay remains open (stacked closes)', () => {
    const first = render(<Modal isOpen><Modal.Body>A</Modal.Body></Modal>);
    const second = render(<Modal isOpen><Modal.Body>B</Modal.Body></Modal>);
    expect(document.body.style.overflow).toBe('hidden');
    // Closing the TOP modal must NOT release the lock held by the bottom one.
    second.unmount();
    expect(document.body.style.overflow).toBe('hidden');
    first.unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('shares the lock across Modal and Drawer', () => {
    const drawer = render(<Drawer isOpen onClose={() => {}}>dq</Drawer>);
    const modal = render(<Modal isOpen>mm</Modal>);
    expect(document.body.style.overflow).toBe('hidden');
    modal.unmount();
    expect(document.body.style.overflow).toBe('hidden'); // drawer still open
    drawer.unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('unmounting an open overlay releases the lock (route change mid-modal)', () => {
    const { unmount } = render(<Drawer isOpen onClose={() => {}}>x</Drawer>);
    expect(document.body.style.overflow).toBe('hidden');
    unmount(); // e.g. user navigates away while the drawer is open
    expect(document.body.style.overflow).toBe('');
  });

  it('fresh inline onClose handlers do not disturb the open overlay', () => {
    // Every render here creates a NEW onClose identity. The original effect
    // had onClose in its dependency array, so each re-run released and
    // re-acquired the lock and re-stole focus from the user.
    const { rerender, unmount } = render(
      <Modal isOpen onClose={() => {}}><Modal.Body>x</Modal.Body></Modal>
    );
    rerender(<Modal isOpen onClose={() => {}}><Modal.Body>x</Modal.Body></Modal>);
    rerender(<Modal isOpen onClose={() => {}}><Modal.Body>x</Modal.Body></Modal>);
    expect(document.body.style.overflow).toBe('hidden');
    expect(_scrollLockForTests.count).toBe(1);
    unmount();
    expect(_scrollLockForTests.count).toBe(0);
  });

  it('restores the pre-lock overflow value, not always empty string', () => {
    // A page that already set overflow (e.g. 'auto') must get it back.
    document.body.style.overflow = 'auto';
    const { unmount } = render(<Modal isOpen><Modal.Body>A</Modal.Body></Modal>);
    expect(document.body.style.overflow).toBe('hidden');
    unmount();
    expect(document.body.style.overflow).toBe('auto');
    _scrollLockForTests.reset();
  });
});
