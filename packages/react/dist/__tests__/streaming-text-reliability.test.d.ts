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
export {};
//# sourceMappingURL=streaming-text-reliability.test.d.ts.map