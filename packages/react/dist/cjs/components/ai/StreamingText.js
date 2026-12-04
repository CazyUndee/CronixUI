"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StreamingText = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const cn_1 = require("../../utils/cn");
const StreamingText = ({ text = '', speed = 20, showCursor = true, onComplete, className, }) => {
    // JS consumers bypass TS types; never trust a required-looking prop.
    const safeText = typeof text === 'string' ? text : '';
    const safeSpeed = Number.isFinite(speed) && speed >= 1 ? speed : 20;
    const [displayedText, setDisplayedText] = (0, react_1.useState)('');
    const [isComplete, setIsComplete] = (0, react_1.useState)(false);
    const indexRef = (0, react_1.useRef)(0);
    const prevTextRef = (0, react_1.useRef)('');
    // Reliability fix (cycle 170): the callback used to live in the effect
    // dependency array, so EVERY parent re-render that passed a new function
    // identity (an inline lambda — the common ChatInterface pattern) tore
    // down and re-created the interval. A parent re-rendering faster than
    // the stream tick starved the animation to a permanent standstill
    // (probed: 5ms parent renders vs a 20ms tick = the text NEVER advanced
    // past 0). The latest callback is read through a ref instead: identity
    // churn can no longer restart the animation.
    const onCompleteRef = (0, react_1.useRef)(onComplete);
    onCompleteRef.current = onComplete;
    // Completion is declared ONLY from inside the timer (the single source
    // of streaming truth). isComplete used to also be a dependency: the
    // completion callback ran during the effect body (synchronously during
    // the render commit), so marking complete re-ran the effect which
    // re-invoked the callback — an identity-stable infinite loop guard only
    // because setState dedupes. Completion now happens exactly once per
    // finished stream, from the tick that reaches the end.
    (0, react_1.useEffect)(() => {
        // Reset if text changes significantly (new prompt)
        if (safeText.length < prevTextRef.current.length) {
            indexRef.current = 0;
            setDisplayedText('');
            setIsComplete(false);
        }
        prevTextRef.current = safeText;
        if (indexRef.current >= safeText.length) {
            return; // nothing left to stream (completion handled by the timer)
        }
        setIsComplete(false);
        const timer = setInterval(() => {
            if (indexRef.current < safeText.length) {
                // Add a chunk at a time for faster streaming
                const chunkSize = Math.max(1, Math.floor(safeSpeed / 10));
                const newIndex = Math.min(indexRef.current + chunkSize, safeText.length);
                setDisplayedText(safeText.slice(0, newIndex));
                indexRef.current = newIndex;
            }
            else {
                clearInterval(timer);
                setIsComplete(true);
                onCompleteRef.current?.();
            }
        }, safeSpeed);
        return () => clearInterval(timer);
    }, [safeText, safeSpeed]);
    return ((0, jsx_runtime_1.jsxs)("div", { className: (0, cn_1.cn)('cn-streaming-text', className), role: "status", "aria-live": "polite", "aria-label": "Streaming response", children: [(0, jsx_runtime_1.jsx)("span", { className: "cn-streaming-content", children: displayedText }), showCursor && !isComplete && (0, jsx_runtime_1.jsx)("span", { className: "cn-cursor-blink", "aria-hidden": "true", children: "|" })] }));
};
exports.StreamingText = StreamingText;
//# sourceMappingURL=StreamingText.js.map