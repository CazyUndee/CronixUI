import { jsx as _jsx } from "react/jsx-runtime";
/**
 * StreamingText reliability regression suite (cycle 170).
 *
 * The effect used to depend on [text, speed, onComplete, isComplete]:
 * every parent re-render that passed a NEW onComplete identity (an inline
 * lambda — the common ChatInterface pattern) tore down and re-created the
 * streaming interval. A parent re-rendering faster than the stream tick
 * STARVED the animation permanently (probed: 5ms parent re-renders vs a
 * 20ms tick — the text never advanced past 0). isComplete in the deps
 * additionally let the completion callback fire from the effect body
 * during re-render commit.
 *
 * The fixed contract, pinned here:
 *   1. animation advances under faster-than-tick parent re-renders
 *   2. completion fires exactly ONCE per finished stream (stable or
 *      unstable callback identity)
 *   3. mid-stream text GROWTH (live append) completes once, seamlessly
 *   4. mid-stream text SHRINKAGE (new prompt) restarts and completes
 *   5. late-arriving text streams normally
 *   6. unmount mid-stream never throws on later ticks
 *
 * Run: part of the jest suite (packages/react `npm test`).
 */
import { render, act } from '@testing-library/react';
import { useState, useEffect } from 'react';
import { StreamingText } from '../components/ai/StreamingText.js';
const adv = (ms, ticks) => {
    for (let i = 0; i < ticks; i++)
        act(() => jest.advanceTimersByTime(ms));
};
describe('StreamingText reliability (cycle 170)', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());
    it('advances under parent re-renders faster than the stream tick (starvation regression)', () => {
        // A host that re-renders every 5ms while the stream ticks at 20ms.
        // Old behavior: the effect re-ran on every render (new onComplete
        // identity), tearing the interval down before its first fire — the
        // animation froze at 0 characters forever.
        const Host = () => {
            const [, setX] = useState(0);
            useEffect(() => {
                const t = setInterval(() => setX((v) => v + 1), 5);
                return () => clearInterval(t);
            }, []);
            return (_jsx(StreamingText, { text: "Starvation test text", speed: 20, onComplete: () => { } }));
        };
        render(_jsx(Host, {}));
        adv(5, 200); // 1000ms of virtual time
        expect(document.querySelector('.cn-streaming-content')?.textContent).toBe('Starvation test text');
    });
    it('fires onComplete exactly once with a stable callback', () => {
        let n = 0;
        const cb = () => { n += 1; };
        render(_jsx(StreamingText, { text: "Hello", speed: 20, onComplete: cb }));
        adv(20, 40);
        expect(n).toBe(1);
    });
    it('fires onComplete exactly once with an UNSTABLE inline callback', () => {
        let n = 0;
        const Host = () => (_jsx(StreamingText, { text: "Hi", speed: 20, onComplete: () => { n += 1; } }));
        const { unmount } = render(_jsx(Host, {}));
        adv(20, 30);
        expect(n).toBe(1);
        unmount();
    });
    it('completes once when text grows mid-stream (live append)', () => {
        let n = 0;
        const cb = () => { n += 1; };
        const { rerender } = render(_jsx(StreamingText, { text: "Hello", speed: 20, onComplete: cb }));
        adv(20, 2); // partially streamed
        rerender(_jsx(StreamingText, { text: "Hello world", speed: 20, onComplete: cb }));
        adv(20, 40);
        expect(n).toBe(1);
        expect(document.querySelector('.cn-streaming-content')?.textContent).toBe('Hello world');
    });
    it('restarts and completes when text shrinks mid-stream (new prompt)', () => {
        let n = 0;
        const cb = () => { n += 1; };
        const { rerender } = render(_jsx(StreamingText, { text: "Longer text", speed: 20, onComplete: cb }));
        adv(20, 3); // partially streamed
        rerender(_jsx(StreamingText, { text: "New", speed: 20, onComplete: cb }));
        adv(20, 40);
        // The superseded partial first stream never completed — cancelled by
        // the new-prompt reset; the new text streams and completes once.
        expect(n).toBe(1);
        expect(document.querySelector('.cn-streaming-content')?.textContent).toBe('New');
    });
    it('streams late-arriving text (starts empty, then set)', () => {
        let n = 0;
        const cb = () => { n += 1; };
        const { rerender } = render(_jsx(StreamingText, { text: "", speed: 20, onComplete: cb }));
        adv(20, 5);
        expect(n).toBe(0); // empty text: nothing to stream, no completion
        rerender(_jsx(StreamingText, { text: "Late", speed: 20, onComplete: cb }));
        adv(20, 30);
        expect(n).toBe(1);
        expect(document.querySelector('.cn-streaming-content')?.textContent).toBe('Late');
    });
    it('survives unmount mid-stream (no orphan tick errors)', () => {
        const { unmount } = render(_jsx(StreamingText, { text: "Never finishes", speed: 20 }));
        adv(20, 2);
        unmount();
        expect(() => adv(20, 5)).not.toThrow();
    });
    it('terminates under rapid speed churn mid-stream', () => {
        let n = 0;
        const cb = () => { n += 1; };
        const { rerender } = render(_jsx(StreamingText, { text: "abcdefgh", speed: 10, onComplete: cb }));
        for (const s of [50, 5, 100, 20]) {
            rerender(_jsx(StreamingText, { text: "abcdefgh", speed: s, onComplete: cb }));
            adv(s, 3);
        }
        adv(20, 80);
        expect(n).toBe(1);
    });
});
//# sourceMappingURL=streaming-text-reliability.test.js.map