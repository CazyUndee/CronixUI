import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { render, screen, act } from '@testing-library/react';
import { CronixUIToastProvider, useAppToast, useToast, } from '../components/Toast.js';
describe('CronixUIToastProvider', () => {
    beforeEach(() => {
        jest.useFakeTimers();
    });
    afterEach(() => {
        jest.useRealTimers();
    });
    it('exposes a working toast surface to nested children', () => {
        const Child = () => {
            const { toast } = useAppToast();
            return (_jsx("button", { onClick: () => toast.success('Saved'), children: "fire" }));
        };
        const { container } = render(_jsx(CronixUIToastProvider, { children: _jsx(Child, {}) }));
        act(() => {
            screen.getByText('fire').click();
        });
        expect(screen.getByText('Saved')).toBeInTheDocument();
        expect(container.querySelectorAll('.cn-toast').length).toBe(1);
    });
    it('SIBLING components share ONE surface (the gap being closed)', () => {
        const A = () => {
            const { toast } = useAppToast();
            return _jsx("button", { onClick: () => toast.info('from A'), children: "a" });
        };
        const B = () => {
            const { toast } = useAppToast();
            return _jsx("button", { onClick: () => toast.error('from B'), children: "b" });
        };
        const { container } = render(_jsxs(CronixUIToastProvider, { children: [_jsx(A, {}), _jsx(B, {})] }));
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
        const Burst = () => {
            const { toast } = useAppToast();
            return (_jsx("button", { onClick: () => {
                    for (let i = 0; i < 8; i++)
                        toast.info('t' + i);
                }, children: "burst" }));
        };
        const { container } = render(_jsx(CronixUIToastProvider, { children: _jsx(Burst, {}) }));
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
        const Burst = () => {
            const { toast, maxVisible } = useAppToast();
            return (_jsxs("div", { children: [_jsx("span", { "data-testid": "max", children: String(maxVisible) }), _jsx("button", { onClick: () => {
                            for (let i = 0; i < 5; i++)
                                toast.info('x' + i);
                        }, children: "burst" })] }));
        };
        const { container } = render(_jsx(CronixUIToastProvider, { maxVisible: 2, children: _jsx(Burst, {}) }));
        expect(screen.getByTestId('max')).toHaveTextContent('2');
        act(() => {
            screen.getByText('burst').click();
        });
        expect(container.querySelectorAll('.cn-toast').length).toBe(2);
        render(_jsx(CronixUIToastProvider, { maxVisible: -3, children: _jsx(Burst, {}) }));
        expect(screen.getAllByTestId('max')[1]).toHaveTextContent('4');
    });
    it('removes a toast via removeToast (close button path)', () => {
        const Child = () => {
            const { toast } = useAppToast();
            return _jsx("button", { onClick: () => toast.show({ message: 'short', closable: true }), children: "fire" });
        };
        const { container } = render(_jsx(CronixUIToastProvider, { children: _jsx(Child, {}) }));
        act(() => {
            screen.getByText('fire').click();
        });
        expect(screen.getByText('short')).toBeInTheDocument();
        act(() => {
            container.querySelector('.cn-alert-close').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
        });
        // The item enters its 200ms leave fade, THEN is removed.
        act(() => {
            jest.advanceTimersByTime(250);
        });
        expect(container.querySelectorAll('.cn-toast-leaving, .cn-toast').length).toBe(0);
    });
    it('useAppToast outside a provider returns a non-crashing no-op surface', () => {
        const Child = () => {
            const ctx = useAppToast();
            return (_jsx("button", { onClick: () => { ctx.toast.success('nobody sees this'); ctx.removeToast(ctx.toast.show({ message: 'x' })); }, children: "fire" }));
        };
        expect(() => render(_jsx(Child, {}))).not.toThrow();
        act(() => {
            screen.getByText('fire').click();
        });
        // No crash, no surface rendered.
    });
    it('show(non-object) throws actionable TypeError, not an empty bubble (vanilla parity)', () => {
        const Child = () => {
            const { toast } = useAppToast();
            return (_jsx("button", { onClick: () => {
                    expect(() => toast.show('just a string')).toThrow(TypeError);
                }, children: "go" }));
        };
        render(_jsx(CronixUIToastProvider, { children: _jsx(Child, {}) }));
        act(() => {
            screen.getByText('go').click();
        });
    });
    it('legacy standalone useToast still works unchanged', () => {
        let toasts = [];
        const Child = () => {
            const t = useToast();
            toasts = t.toasts;
            return _jsx("button", { onClick: () => t.toast.info('local'), children: "fire" });
        };
        render(_jsx(Child, {}));
        act(() => {
            screen.getByText('fire').click();
        });
        expect(toasts.length).toBe(1);
    });
});
//# sourceMappingURL=toast-provider.test.js.map