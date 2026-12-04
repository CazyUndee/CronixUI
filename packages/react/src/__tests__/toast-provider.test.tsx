/**
 * CronixUIToastProvider tests (cycle 71).
 *
 * useToast() was per-component: two siblings each rendered their own toast
 * list and could not see each other's toasts, and the React family lacked
 * the vanilla core's stack cap (cycle 59). CronixUIToastProvider owns one
 * app-global queue: any child raises toasts on one rendered surface, with
 * the same visible cap (default 4, oldest culled, maxVisible override).
 */

import React from 'react';
import { render, screen, act } from '@testing-library/react';
import {
  CronixUIToastProvider,
  useAppToast,
  useToast,
} from '../components/Toast';

describe('CronixUIToastProvider', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it('exposes a working toast surface to nested children', () => {
    const Child: React.FC = () => {
      const { toast } = useAppToast();
      return (
        <button onClick={() => toast.success('Saved')}>
          fire
        </button>
      );
    };
    const { container } = render(
      <CronixUIToastProvider>
        <Child />
      </CronixUIToastProvider>
    );
    act(() => {
      screen.getByText('fire').click();
    });
    expect(screen.getByText('Saved')).toBeInTheDocument();
    expect(container.querySelectorAll('.cn-toast').length).toBe(1);
  });

  it('SIBLING components share ONE surface (the gap being closed)', () => {
    const A: React.FC = () => {
      const { toast } = useAppToast();
      return <button onClick={() => toast.info('from A')}>a</button>;
    };
    const B: React.FC = () => {
      const { toast } = useAppToast();
      return <button onClick={() => toast.error('from B')}>b</button>;
    };
    const { container } = render(
      <CronixUIToastProvider>
        <A />
        <B />
      </CronixUIToastProvider>
    );
    act(() => {
      screen.getByText('a').click();
    });
    act(() => {
      screen.getByText('b').click();
    });
    // ONE container, both messages: previously each sibling would need
    // its own <Toast> and could not see the other's toast at all.
    expect(container.querySelectorAll('.cn-toast-container').length).toBe(1);
    expect(screen.getByText('from A')).toBeInTheDocument();
    expect(screen.getByText('from B')).toBeInTheDocument();
  });

  it('caps the stack at 4 visible by default (vanilla parity), newest kept', () => {
    const Burst: React.FC = () => {
      const { toast } = useAppToast();
      return (
        <button
          onClick={() => {
            for (let i = 0; i < 8; i++) toast.info('t' + i);
          }}
        >
          burst
        </button>
      );
    };
    const { container } = render(
      <CronixUIToastProvider>
        <Burst />
      </CronixUIToastProvider>
    );
    act(() => {
      screen.getByText('burst').click();
    });
    const items = container.querySelectorAll('.cn-toast');
    expect(items.length).toBe(4);
    // Newest four survive; oldest four culled.
    const texts = Array.from(items).map((el) => el.textContent);
    expect(texts.join(' ')).toContain('t7');
    expect(texts.join(' ')).not.toContain('t0');
  });

  it('maxVisible override is honored and invalid values fall back to 4', () => {
    const Burst: React.FC = () => {
      const { toast, maxVisible } = useAppToast();
      return (
        <div>
          <span data-testid="max">{String(maxVisible)}</span>
          <button
            onClick={() => {
              for (let i = 0; i < 5; i++) toast.info('x' + i);
            }}
          >
            burst
          </button>
        </div>
      );
    };
    const { container } = render(
      <CronixUIToastProvider maxVisible={2}>
        <Burst />
      </CronixUIToastProvider>
    );
    expect(screen.getByTestId('max')).toHaveTextContent('2');
    act(() => {
      screen.getByText('burst').click();
    });
    expect(container.querySelectorAll('.cn-toast').length).toBe(2);

    render(
      <CronixUIToastProvider maxVisible={-3 as unknown as number}>
        <Burst />
      </CronixUIToastProvider>
    );
    expect(screen.getAllByTestId('max')[1]).toHaveTextContent('4');
  });

  it('removes a toast via removeToast (close button path)', () => {
    const Child: React.FC = () => {
      const { toast } = useAppToast();
      return <button onClick={() => toast.show({ message: 'short', closable: true })}>fire</button>;
    };
    const { container } = render(
      <CronixUIToastProvider>
        <Child />
      </CronixUIToastProvider>
    );
    act(() => {
      screen.getByText('fire').click();
    });
    expect(screen.getByText('short')).toBeInTheDocument();
    act(() => {
      container.querySelector('.cn-alert-close')!.dispatchEvent(
        new window.MouseEvent('click', { bubbles: true })
      );
    });
    // The item enters its 200ms leave fade, THEN is removed.
    act(() => {
      jest.advanceTimersByTime(250);
    });
    expect(container.querySelectorAll('.cn-toast-leaving, .cn-toast').length).toBe(0);
  });

  it('useAppToast outside a provider returns a non-crashing no-op surface', () => {
    const Child: React.FC = () => {
      const ctx = useAppToast();
      return (
        <button onClick={() => { ctx.toast.success('nobody sees this'); ctx.removeToast(ctx.toast.show({ message: 'x' })); }}>
          fire
        </button>
      );
    };
    expect(() =>
      render(<Child />)
    ).not.toThrow();
    act(() => {
      screen.getByText('fire').click();
    });
    // No crash, no surface rendered.
  });

  it('show(non-object) throws actionable TypeError, not an empty bubble (vanilla parity)', () => {
    const Child: React.FC = () => {
      const { toast } = useAppToast();
      return (
        <button
          onClick={() => {
            expect(() => (toast as unknown as { show: (o: unknown) => void }).show('just a string')).toThrow(TypeError);
          }}
        >
          go
        </button>
      );
    };
    render(
      <CronixUIToastProvider>
        <Child />
      </CronixUIToastProvider>
    );
    act(() => {
      screen.getByText('go').click();
    });
  });

  it('legacy standalone useToast still works unchanged', () => {
    let toasts: unknown[] = [];
    const Child: React.FC = () => {
      const t = useToast();
      toasts = t.toasts;
      return <button onClick={() => t.toast.info('local')}>fire</button>;
    };
    render(<Child />);
    act(() => {
      screen.getByText('fire').click();
    });
    expect(toasts.length).toBe(1);
  });
});
