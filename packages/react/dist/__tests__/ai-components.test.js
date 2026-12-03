import { jsx as _jsx } from "react/jsx-runtime";
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MessageBubble, TypingIndicator, ModelSelector, TokenCounter, CopyButton, FeedbackButtons, StreamingText, MarkdownRenderer, CodeBlock, ConversationHistory, RAGReference, AIStatus, ChatInterface, } from '../components/ai/index.js';
describe('AI Components', () => {
    describe('JS-consumer omissions (props are not trustworthy at runtime)', () => {
        it('renders every AI component with missing/typed-wrong props without crashing', () => {
            // These casts simulate JS consumers that bypass TS types — the whole
            // point of this suite. Required props are deliberately omitted.
            expect(() => render(_jsx(StreamingText, { ...{} }))).not.toThrow();
            expect(() => render(_jsx(MarkdownRenderer, { ...{} }))).not.toThrow();
            expect(() => render(_jsx(ChatInterface, { ...{} }))).not.toThrow();
            expect(() => render(_jsx(MessageBubble, { role: "user", content: _jsx("b", { children: "x" }) }))).not.toThrow();
        });
        it('tolerates wrong-typed text/speed in StreamingText', () => {
            const noText = { speed: -5 };
            expect(() => render(_jsx(StreamingText, { ...noText }))).not.toThrow();
            const nanSpeed = { speed: NaN };
            expect(() => render(_jsx(StreamingText, { ...nanSpeed }))).not.toThrow();
            expect(() => render(_jsx(StreamingText, { text: [1, 2, 3] }))).not.toThrow();
        });
        it('ChatInterface skips malformed messages instead of crashing the interface', () => {
            const bad = [null, undefined, { bad: true }, { role: 'wizard', content: 'x' },
                { role: 'user', content: 'valid', id: '1' }];
            expect(() => {
                render(_jsx(ChatInterface, { messages: bad }));
            }).not.toThrow();
            // the one valid message still renders
            expect(screen.getByText('valid')).toBeInTheDocument();
        });
    });
    describe('MessageBubble', () => {
        it('renders user message', () => {
            render(_jsx(MessageBubble, { role: "user", content: "Hello AI" }));
            expect(screen.getByText('Hello AI')).toBeInTheDocument();
        });
        it('renders assistant message', () => {
            render(_jsx(MessageBubble, { role: "assistant", content: "Hello human" }));
            expect(screen.getByText('Hello human')).toBeInTheDocument();
        });
        it('shows timestamp when provided', () => {
            render(_jsx(MessageBubble, { role: "user", content: "Test", timestamp: new Date('2024-01-01T12:00:00') }));
            expect(screen.getByText(/12:00/)).toBeInTheDocument();
        });
        it('shows copy button when onCopy provided', () => {
            const onCopy = jest.fn();
            render(_jsx(MessageBubble, { role: "user", content: "Copy me", onCopy: onCopy }));
            fireEvent.click(screen.getByLabelText('Copy message'));
            expect(onCopy).toHaveBeenCalledWith('Copy me');
        });
    });
    describe('TypingIndicator', () => {
        it('renders when show is true', () => {
            render(_jsx(TypingIndicator, { show: true, label: "Thinking" }));
            expect(screen.getByText('Thinking')).toBeInTheDocument();
        });
        it('does not render when show is false', () => {
            render(_jsx(TypingIndicator, { show: false }));
            expect(screen.queryByRole('status')).not.toBeInTheDocument();
        });
    });
    describe('ModelSelector', () => {
        const models = [
            { id: 'gpt-4', name: 'GPT-4', provider: 'OpenAI' },
            { id: 'claude-3', name: 'Claude 3', provider: 'Anthropic' },
        ];
        it('renders selected model', () => {
            render(_jsx(ModelSelector, { models: models, value: "gpt-4", onChange: () => { } }));
            expect(screen.getByText('GPT-4')).toBeInTheDocument();
        });
        it('shows dropdown on click', () => {
            render(_jsx(ModelSelector, { models: models, value: "gpt-4", onChange: () => { } }));
            fireEvent.click(screen.getByText('GPT-4'));
            expect(screen.getByText('Claude 3')).toBeInTheDocument();
        });
    });
    describe('TokenCounter', () => {
        it('displays token counts', () => {
            render(_jsx(TokenCounter, { promptTokens: 100, completionTokens: 50, showBreakdown: true }));
            expect(screen.getByText(/150 tokens/)).toBeInTheDocument();
            expect(screen.getByText(/100 prompt/)).toBeInTheDocument();
            expect(screen.getByText(/50 completion/)).toBeInTheDocument();
        });
    });
    describe('CopyButton', () => {
        it('copies text on click', async () => {
            const mockClipboard = {
                writeText: jest.fn(),
            };
            Object.assign(navigator, { clipboard: mockClipboard });
            render(_jsx(CopyButton, { text: "Copy this" }));
            fireEvent.click(screen.getByText('Copy'));
            expect(mockClipboard.writeText).toHaveBeenCalledWith('Copy this');
        });
        it('never rejects when clipboard is unavailable (no crash, no success lie)', async () => {
            // Simulate a browser without the async Clipboard API (insecure context).
            const original = navigator.clipboard;
            Object.defineProperty(navigator, 'clipboard', {
                configurable: true,
                get() { throw new Error('denied'); },
            });
            try {
                render(_jsx(CopyButton, { text: "Copy this" }));
                fireEvent.click(screen.getByText('Copy'));
                // Give the async handler a tick to settle.
                await act(async () => { await Promise.resolve(); });
                expect(screen.getByText('Copy')).toBeInTheDocument(); // unchanged label, no throw
            }
            finally {
                Object.defineProperty(navigator, 'clipboard', {
                    configurable: true,
                    value: original,
                });
            }
        });
    });
    describe('Code clipboard boundary (CodeBlock)', () => {
        it('renders empty/undefined code without crashing', () => {
            // @ts-expect-error JS consumers can pass nothing.
            render(_jsx(CodeBlock, {}));
            expect(document.querySelector('.cn-code-content')).toBeInTheDocument();
            expect(document.querySelector('.cn-code-content')?.textContent).toBe('');
        });
        it('copy click with dead clipboard resolves without unhandled rejection', async () => {
            const original = navigator.clipboard;
            Object.defineProperty(navigator, 'clipboard', {
                configurable: true,
                get() { throw new Error('denied'); },
            });
            const errors = [];
            const onUnhandled = (e) => errors.push(e);
            process.on('unhandledRejection', onUnhandled);
            try {
                render(_jsx(CodeBlock, { code: "const x = 1;" }));
                fireEvent.click(screen.getByRole('button', { name: /copy code/i }));
                await act(async () => { await new Promise(r => setTimeout(r, 0)); });
                expect(errors).toEqual([]);
                // Fallback path ran; label should not claim a copy that failed.
                expect(screen.queryByText('✓ Copied')).not.toBeInTheDocument();
            }
            finally {
                process.off('unhandledRejection', onUnhandled);
                Object.defineProperty(navigator, 'clipboard', {
                    configurable: true,
                    value: original,
                });
            }
        });
    });
    describe('FeedbackButtons', () => {
        it('shows positive and negative buttons', () => {
            render(_jsx(FeedbackButtons, {}));
            expect(screen.getByLabelText('Good response')).toBeInTheDocument();
            expect(screen.getByLabelText('Bad response')).toBeInTheDocument();
        });
        it('calls onFeedback when clicked', () => {
            const onFeedback = jest.fn();
            render(_jsx(FeedbackButtons, { onFeedback: onFeedback }));
            fireEvent.click(screen.getByLabelText('Good response'));
            expect(onFeedback).toHaveBeenCalledWith('positive');
        });
    });
    describe('MarkdownRenderer', () => {
        it('renders headings', () => {
            render(_jsx(MarkdownRenderer, { content: "# Heading 1" }));
            expect(screen.getByText('Heading 1')).toBeInTheDocument();
        });
        it('renders bold text', () => {
            render(_jsx(MarkdownRenderer, { content: "**bold text**" }));
            expect(screen.getByText('bold text')).toBeInTheDocument();
        });
        it('renders code blocks', () => {
            const { container } = render(_jsx(MarkdownRenderer, { content: '```js\nconst x = 1;\n```' }));
            expect(container.querySelector('.cn-md-code-block')).toBeInTheDocument();
        });
        // ---- XSS regression tests (attack payloads must render inert) ----
        it('renders raw HTML in content as inert text, never as live elements', () => {
            const { container } = render(_jsx(MarkdownRenderer, { content: '<img src=x onerror="window.__xss=1"><script>alert(1)</script>' }));
            expect(container.querySelectorAll('img, script, iframe').length).toBe(0);
            // payload visible as escaped text, not parsed markup
            expect(container.innerHTML).toContain('&lt;img');
        });
        it('escapes event-handler payloads inside markdown syntax', () => {
            const payloads = [
                '# <b onmouseover=alert(1)>heading</b>',
                '**<img src=x onerror=alert(1)>**',
                '> <a onclick=alert(1)>quoted</a>',
                '- <iframe src=javascript:alert(1)>',
                '`<script>in code</script>`',
            ];
            for (const p of payloads) {
                const { container } = render(_jsx(MarkdownRenderer, { content: p }));
                expect(container.querySelectorAll('script, iframe, b[onmouseover], a[onclick], img[onerror]').length).toBe(0);
            }
        });
        it('does not emit javascript: URLs from markdown links', () => {
            const { container } = render(_jsx(MarkdownRenderer, { content: '[click](javascript:alert(1))' }));
            const anchor = container.querySelector('a');
            expect(anchor).toBeNull(); // unsafe link degrades to plain text
            expect(container.textContent).toContain('click');
        });
        it('does not emit javascript: URLs from markdown images', () => {
            const { container } = render(_jsx(MarkdownRenderer, { content: '![icon](javascript:alert(1))' }));
            expect(container.querySelector('img')).toBeNull();
        });
        it('blocks attribute-breakout via quotes in href', () => {
            const { container } = render(_jsx(MarkdownRenderer, { content: '[link](https://example.com/" onclick="alert(1)" t=")' }));
            // No anchor may exist with an injected handler; if an anchor was
            // produced at all, its href must be a single whitespace-free token.
            expect(container.querySelector('a[onclick]')).toBeNull();
            const anchor = container.querySelector('a');
            if (anchor) {
                expect(anchor.getAttribute('href')).not.toMatch(/\s/);
            }
        });
        it('allows http, https, mailto and relative links', () => {
            const { container } = render(_jsx(MarkdownRenderer, { content: '[a](https://ok.com) [b](http://ok.com) [c](mailto:x@y.com) [d](/relative/path)' }));
            expect(container.querySelectorAll('a').length).toBe(4);
            expect(container.querySelectorAll('a[href^="javascript"]').length).toBe(0);
        });
        it('renders markdown images with safe URLs', () => {
            const { container } = render(_jsx(MarkdownRenderer, { content: '![alt text](https://example.com/cat.png)' }));
            const img = container.querySelector('img');
            expect(img).toBeInTheDocument();
            expect(img?.getAttribute('src')).toBe('https://example.com/cat.png');
            expect(img?.getAttribute('alt')).toBe('alt text');
        });
    });
    describe('AIStatus', () => {
        it('shows idle status', () => {
            render(_jsx(AIStatus, { status: "idle" }));
            expect(screen.getByText('Ready')).toBeInTheDocument();
        });
        it('shows generating status', () => {
            render(_jsx(AIStatus, { status: "generating" }));
            expect(screen.getByText('Generating')).toBeInTheDocument();
        });
        it('shows error message', () => {
            render(_jsx(AIStatus, { status: "error", errorMessage: "API error" }));
            expect(screen.getByText('API error')).toBeInTheDocument();
        });
    });
    describe('RAGReference', () => {
        it('shows source references when expanded', () => {
            const refs = [
                { id: '1', title: 'Doc 1', source: 'Source A', snippet: 'Snippet 1' },
                { id: '2', title: 'Doc 2', source: 'Source B', snippet: 'Snippet 2' },
            ];
            render(_jsx(RAGReference, { references: refs, expandable: false }));
            expect(screen.getByText('Doc 1')).toBeInTheDocument();
            expect(screen.getByText('Doc 2')).toBeInTheDocument();
        });
        it('toggles references on click', () => {
            const refs = [
                { id: '1', title: 'Doc 1', source: 'Source A', snippet: 'Snippet 1' },
            ];
            render(_jsx(RAGReference, { references: refs, expandable: true }));
            fireEvent.click(screen.getByText(/Sources/));
            expect(screen.getByText('Doc 1')).toBeInTheDocument();
        });
    });
    describe('ConversationHistory', () => {
        const conversations = [
            {
                id: '1',
                title: 'Chat 1',
                lastMessage: 'Hello',
                timestamp: new Date(),
                messageCount: 5,
            },
        ];
        it('renders conversation list', () => {
            render(_jsx(ConversationHistory, { conversations: conversations, onSelect: () => { } }));
            expect(screen.getByText('Chat 1')).toBeInTheDocument();
        });
        it('calls onSelect when clicked', () => {
            const onSelect = jest.fn();
            render(_jsx(ConversationHistory, { conversations: conversations, onSelect: onSelect }));
            fireEvent.click(screen.getByText('Chat 1'));
            expect(onSelect).toHaveBeenCalledWith('1');
        });
    });
    describe('StreamingText', () => {
        it('shows cursor while streaming', () => {
            jest.useFakeTimers();
            render(_jsx(StreamingText, { text: "Hello", speed: 100 }));
            expect(screen.getByText('|')).toBeInTheDocument();
            jest.useRealTimers();
        });
    });
    describe('ChatInterface', () => {
        const messages = [
            {
                id: '1',
                role: 'user',
                content: 'Hello',
                timestamp: new Date(),
            },
            {
                id: '2',
                role: 'assistant',
                content: 'Hi there!',
                timestamp: new Date(),
            },
        ];
        it('renders messages', () => {
            render(_jsx(ChatInterface, { messages: messages }));
            expect(screen.getByText('Hello')).toBeInTheDocument();
            expect(screen.getByText('Hi there!')).toBeInTheDocument();
        });
        it('shows model selector when models provided', () => {
            const models = [{ id: 'gpt-4', name: 'GPT-4' }];
            render(_jsx(ChatInterface, { messages: messages, models: models, selectedModel: "gpt-4" }));
            const modelNames = screen.getAllByText('GPT-4');
            expect(modelNames.length).toBeGreaterThanOrEqual(1);
        });
    });
});
//# sourceMappingURL=ai-components.test.js.map