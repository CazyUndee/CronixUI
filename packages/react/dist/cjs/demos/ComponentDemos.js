"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIStatusDemo = exports.RAGReferenceDemo = exports.ConversationHistoryDemo = exports.MarkdownRendererDemo = exports.StreamingTextDemo = exports.PromptInputDemo = exports.FeedbackButtonsDemo = exports.CopyButtonDemo = exports.CodeBlockDemo = exports.TokenCounterDemo = exports.ModelSelectorDemo = exports.TypingIndicatorDemo = exports.MessageBubbleDemo = exports.ChatInterfaceDemo = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const ai_1 = require("../components/ai");
// Shared demo styles
const styles = {
    section: {
        padding: '2rem',
        backgroundColor: '#1a1a2e',
        borderRadius: '12px',
        border: '1px solid #333',
        marginBottom: '2rem',
    },
    title: {
        color: '#fff',
        fontSize: '1.5rem',
        marginBottom: '0.5rem',
    },
    subtitle: {
        color: '#888',
        marginBottom: '1.5rem',
    },
    demoArea: {
        backgroundColor: '#111',
        padding: '1.5rem',
        borderRadius: '8px',
        marginTop: '1rem',
    },
    button: {
        padding: '0.5rem 1rem',
        backgroundColor: '#6366f1',
        color: '#fff',
        border: 'none',
        borderRadius: '6px',
        cursor: 'pointer',
    },
    buttonGroup: {
        display: 'flex',
        gap: '0.5rem',
        flexWrap: 'wrap',
        marginBottom: '1rem',
    },
};
// Demo data
const MODELS = [
    { id: 'gpt-4', name: 'GPT-4', provider: 'OpenAI', contextLength: 128000 },
    { id: 'gpt-3.5', name: 'GPT-3.5 Turbo', provider: 'OpenAI', contextLength: 16384 },
    { id: 'claude-3', name: 'Claude 3', provider: 'Anthropic', contextLength: 200000 },
];
const SAMPLE_MESSAGES = [
    { id: '1', role: 'user', content: 'Hello! How are you?', timestamp: new Date(Date.now() - 120000) },
    { id: '2', role: 'assistant', content: "I'm doing well! Thanks for asking. How can I help you today?", timestamp: new Date(Date.now() - 60000), model: 'gpt-4' },
    { id: '3', role: 'system', content: 'Session started', timestamp: new Date(Date.now() - 180000) },
];
const SAMPLE_CONVERSATIONS = [
    { id: '1', title: 'React hooks', lastMessage: 'useEffect cleanup...', timestamp: new Date(), messageCount: 5 },
    { id: '2', title: 'TypeScript tips', lastMessage: 'Generics are useful...', timestamp: new Date(Date.now() - 86400000), messageCount: 3 },
];
const SAMPLE_REFERENCES = [
    { id: '1', title: 'React Docs', source: 'react.dev', snippet: 'Hooks let you use state...', score: 0.95 },
    { id: '2', title: 'MDN', source: 'developer.mozilla.org', snippet: 'The useState hook...', score: 0.88 },
];
// Individual Demo Components
const ChatInterfaceDemo = () => {
    const [messages, setMessages] = (0, react_1.useState)(SAMPLE_MESSAGES);
    const [model, setModel] = (0, react_1.useState)('gpt-4');
    const [status, setStatus] = (0, react_1.useState)('idle');
    const handleSend = (0, react_1.useCallback)((message) => {
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', content: message, timestamp: new Date() }]);
        setStatus('generating');
        setTimeout(() => {
            setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: 'assistant', content: `Response to: "${message}"`, timestamp: new Date(), model, tokens: { prompt: 10, completion: 20 } }]);
            setStatus('idle');
        }, 1500);
    }, [model]);
    return ((0, jsx_runtime_1.jsxs)("div", { style: styles.section, children: [(0, jsx_runtime_1.jsx)("h2", { style: styles.title, children: "\uD83D\uDCAC ChatInterface" }), (0, jsx_runtime_1.jsx)("p", { style: styles.subtitle, children: "Full-featured chat with messages, model selection, and status" }), (0, jsx_runtime_1.jsx)("div", { style: { height: '400px' }, children: (0, jsx_runtime_1.jsx)(ai_1.ChatInterface, { messages: messages, models: MODELS, selectedModel: model, onModelChange: setModel, onSend: handleSend, status: status, showTokenCounts: true }) })] }));
};
exports.ChatInterfaceDemo = ChatInterfaceDemo;
const MessageBubbleDemo = () => ((0, jsx_runtime_1.jsxs)("div", { style: styles.section, children: [(0, jsx_runtime_1.jsx)("h2", { style: styles.title, children: "\uD83D\uDCAD MessageBubble" }), (0, jsx_runtime_1.jsx)("p", { style: styles.subtitle, children: "Individual message with role-based styling" }), (0, jsx_runtime_1.jsx)("div", { style: styles.demoArea, children: (0, jsx_runtime_1.jsxs)("div", { style: { display: 'flex', flexDirection: 'column', gap: '1rem' }, children: [(0, jsx_runtime_1.jsx)(ai_1.MessageBubble, { role: "user", content: "What's the weather today?", timestamp: new Date() }), (0, jsx_runtime_1.jsx)(ai_1.MessageBubble, { role: "assistant", content: "I don't have access to real-time data, but I can help with other questions!", timestamp: new Date() }), (0, jsx_runtime_1.jsx)(ai_1.MessageBubble, { role: "system", content: "System: Session initialized", timestamp: new Date() })] }) })] }));
exports.MessageBubbleDemo = MessageBubbleDemo;
const TypingIndicatorDemo = () => {
    const [show, setShow] = (0, react_1.useState)(true);
    return ((0, jsx_runtime_1.jsxs)("div", { style: styles.section, children: [(0, jsx_runtime_1.jsx)("h2", { style: styles.title, children: "\u23F3 TypingIndicator" }), (0, jsx_runtime_1.jsx)("p", { style: styles.subtitle, children: "Animated indicator for AI processing" }), (0, jsx_runtime_1.jsxs)("div", { style: styles.demoArea, children: [(0, jsx_runtime_1.jsx)("div", { style: styles.buttonGroup, children: (0, jsx_runtime_1.jsxs)("button", { style: styles.button, onClick: () => setShow(!show), children: [show ? 'Hide' : 'Show', " Indicator"] }) }), (0, jsx_runtime_1.jsx)(ai_1.TypingIndicator, { show: show, label: "Thinking..." })] })] }));
};
exports.TypingIndicatorDemo = TypingIndicatorDemo;
const ModelSelectorDemo = () => {
    const [model, setModel] = (0, react_1.useState)('gpt-4');
    return ((0, jsx_runtime_1.jsxs)("div", { style: styles.section, children: [(0, jsx_runtime_1.jsx)("h2", { style: styles.title, children: "\uD83C\uDFAF ModelSelector" }), (0, jsx_runtime_1.jsx)("p", { style: styles.subtitle, children: "Searchable model selection dropdown" }), (0, jsx_runtime_1.jsxs)("div", { style: styles.demoArea, children: [(0, jsx_runtime_1.jsx)(ai_1.ModelSelector, { models: MODELS, value: model, onChange: setModel, placeholder: "Select model" }), (0, jsx_runtime_1.jsxs)("p", { style: { color: '#888', marginTop: '1rem' }, children: ["Selected: ", model] })] })] }));
};
exports.ModelSelectorDemo = ModelSelectorDemo;
const TokenCounterDemo = () => {
    const [tokens, setTokens] = (0, react_1.useState)({ prompt: 500, completion: 200, max: 4096 });
    return ((0, jsx_runtime_1.jsxs)("div", { style: styles.section, children: [(0, jsx_runtime_1.jsx)("h2", { style: styles.title, children: "\uD83D\uDD22 TokenCounter" }), (0, jsx_runtime_1.jsx)("p", { style: styles.subtitle, children: "Track token usage with progress" }), (0, jsx_runtime_1.jsxs)("div", { style: styles.demoArea, children: [(0, jsx_runtime_1.jsx)(ai_1.TokenCounter, { promptTokens: tokens.prompt, completionTokens: tokens.completion, maxTokens: tokens.max, showBreakdown: true }), (0, jsx_runtime_1.jsxs)("div", { style: styles.buttonGroup, children: [(0, jsx_runtime_1.jsx)("button", { style: styles.button, onClick: () => setTokens(prev => ({ ...prev, prompt: prev.prompt + 100 })), children: "+100 tokens" }), (0, jsx_runtime_1.jsx)("button", { style: styles.button, onClick: () => setTokens({ prompt: 0, completion: 0, max: 4096 }), children: "Reset" })] })] })] }));
};
exports.TokenCounterDemo = TokenCounterDemo;
const CodeBlockDemo = () => ((0, jsx_runtime_1.jsxs)("div", { style: styles.section, children: [(0, jsx_runtime_1.jsx)("h2", { style: styles.title, children: "\uD83D\uDCBB CodeBlock" }), (0, jsx_runtime_1.jsx)("p", { style: styles.subtitle, children: "Syntax-highlighted code with copy" }), (0, jsx_runtime_1.jsx)("div", { style: styles.demoArea, children: (0, jsx_runtime_1.jsx)(ai_1.CodeBlock, { code: `const greeting = "Hello, CronixUI!";\nconsole.log(greeting);`, language: "typescript", showLineNumbers: true, filename: "demo.ts" }) })] }));
exports.CodeBlockDemo = CodeBlockDemo;
const CopyButtonDemo = () => ((0, jsx_runtime_1.jsxs)("div", { style: styles.section, children: [(0, jsx_runtime_1.jsx)("h2", { style: styles.title, children: "\uD83D\uDCCB CopyButton" }), (0, jsx_runtime_1.jsx)("p", { style: styles.subtitle, children: "One-click clipboard copy" }), (0, jsx_runtime_1.jsx)("div", { style: styles.demoArea, children: (0, jsx_runtime_1.jsxs)("div", { style: styles.buttonGroup, children: [(0, jsx_runtime_1.jsx)(ai_1.CopyButton, { text: "Hello, World!", label: "Copy greeting", copiedLabel: "Copied!" }), (0, jsx_runtime_1.jsx)(ai_1.CopyButton, { text: "npm install @cronixui/react", label: "Copy command", copiedLabel: "Copied!", timeout: 3000 })] }) })] }));
exports.CopyButtonDemo = CopyButtonDemo;
const FeedbackButtonsDemo = () => {
    const [feedback, setFeedback] = (0, react_1.useState)(null);
    return ((0, jsx_runtime_1.jsxs)("div", { style: styles.section, children: [(0, jsx_runtime_1.jsx)("h2", { style: styles.title, children: "\uD83D\uDC4D FeedbackButtons" }), (0, jsx_runtime_1.jsx)("p", { style: styles.subtitle, children: "Collect response feedback" }), (0, jsx_runtime_1.jsxs)("div", { style: styles.demoArea, children: [(0, jsx_runtime_1.jsx)(ai_1.FeedbackButtons, { onFeedback: (f) => setFeedback(f), showComment: true }), feedback && (0, jsx_runtime_1.jsxs)("p", { style: { color: '#888', marginTop: '1rem' }, children: ["Last: ", feedback] })] })] }));
};
exports.FeedbackButtonsDemo = FeedbackButtonsDemo;
const PromptInputDemo = () => {
    const [model, setModel] = (0, react_1.useState)('gpt-4');
    return ((0, jsx_runtime_1.jsxs)("div", { style: styles.section, children: [(0, jsx_runtime_1.jsx)("h2", { style: styles.title, children: "\u270F\uFE0F PromptInput" }), (0, jsx_runtime_1.jsx)("p", { style: styles.subtitle, children: "Auto-resizing prompt textarea" }), (0, jsx_runtime_1.jsx)("div", { style: styles.demoArea, children: (0, jsx_runtime_1.jsx)(ai_1.PromptInput, { models: MODELS, selectedModel: model, onModelChange: setModel, placeholder: "Ask anything...", showTokenCount: true, onSubmit: (m) => alert(m) }) })] }));
};
exports.PromptInputDemo = PromptInputDemo;
const StreamingTextDemo = () => {
    const [text, setText] = (0, react_1.useState)('');
    const [streaming, setStreaming] = (0, react_1.useState)(false);
    const fullText = 'Streaming text appears character by character.';
    const start = () => {
        setText('');
        setStreaming(true);
        let i = 0;
        const interval = setInterval(() => {
            if (i < fullText.length) {
                setText(fullText.slice(0, i + 1));
                i++;
            }
            else {
                clearInterval(interval);
                setStreaming(false);
            }
        }, 30);
    };
    return ((0, jsx_runtime_1.jsxs)("div", { style: styles.section, children: [(0, jsx_runtime_1.jsx)("h2", { style: styles.title, children: "\uD83D\uDCFA StreamingText" }), (0, jsx_runtime_1.jsx)("p", { style: styles.subtitle, children: "Character-by-character reveal" }), (0, jsx_runtime_1.jsxs)("div", { style: styles.demoArea, children: [(0, jsx_runtime_1.jsx)("button", { style: styles.button, onClick: start, disabled: streaming, children: streaming ? 'Streaming...' : 'Start' }), (0, jsx_runtime_1.jsx)("div", { style: { marginTop: '1rem' }, children: (0, jsx_runtime_1.jsx)(ai_1.StreamingText, { text: text, showCursor: streaming }) })] })] }));
};
exports.StreamingTextDemo = StreamingTextDemo;
const MarkdownRendererDemo = () => ((0, jsx_runtime_1.jsxs)("div", { style: styles.section, children: [(0, jsx_runtime_1.jsx)("h2", { style: styles.title, children: "\uD83D\uDCDD MarkdownRenderer" }), (0, jsx_runtime_1.jsx)("p", { style: styles.subtitle, children: "Render markdown content" }), (0, jsx_runtime_1.jsx)("div", { style: styles.demoArea, children: (0, jsx_runtime_1.jsx)(ai_1.MarkdownRenderer, { content: "# Hello\\n\\n**Bold** and *italic*.\\n\\n```js\\nconsole.log('code');\\n```" }) })] }));
exports.MarkdownRendererDemo = MarkdownRendererDemo;
const ConversationHistoryDemo = () => {
    const [active, setActive] = (0, react_1.useState)('1');
    return ((0, jsx_runtime_1.jsxs)("div", { style: styles.section, children: [(0, jsx_runtime_1.jsx)("h2", { style: styles.title, children: "\uD83D\uDCDA ConversationHistory" }), (0, jsx_runtime_1.jsx)("p", { style: styles.subtitle, children: "Browse past conversations" }), (0, jsx_runtime_1.jsx)("div", { style: styles.demoArea, children: (0, jsx_runtime_1.jsx)(ai_1.ConversationHistory, { conversations: SAMPLE_CONVERSATIONS, activeId: active, onSelect: setActive, onNewChat: () => alert('New chat') }) })] }));
};
exports.ConversationHistoryDemo = ConversationHistoryDemo;
const RAGReferenceDemo = () => ((0, jsx_runtime_1.jsxs)("div", { style: styles.section, children: [(0, jsx_runtime_1.jsx)("h2", { style: styles.title, children: "\uD83D\uDD17 RAGReference" }), (0, jsx_runtime_1.jsx)("p", { style: styles.subtitle, children: "Source references with relevance scores" }), (0, jsx_runtime_1.jsx)("div", { style: styles.demoArea, children: (0, jsx_runtime_1.jsx)(ai_1.RAGReference, { references: SAMPLE_REFERENCES, expandable: true }) })] }));
exports.RAGReferenceDemo = RAGReferenceDemo;
const AIStatusDemo = () => {
    const [status, setStatus] = (0, react_1.useState)('idle');
    return ((0, jsx_runtime_1.jsxs)("div", { style: styles.section, children: [(0, jsx_runtime_1.jsx)("h2", { style: styles.title, children: "\u26A1 AIStatus" }), (0, jsx_runtime_1.jsx)("p", { style: styles.subtitle, children: "Current processing status" }), (0, jsx_runtime_1.jsxs)("div", { style: styles.demoArea, children: [(0, jsx_runtime_1.jsx)("div", { style: styles.buttonGroup, children: ['idle', 'generating', 'streaming', 'error', 'rate-limited'].map(s => ((0, jsx_runtime_1.jsx)("button", { style: { ...styles.button, backgroundColor: status === s ? '#6366f1' : '#333' }, onClick: () => setStatus(s), children: s }, s))) }), (0, jsx_runtime_1.jsx)(ai_1.AIStatus, { status: status, model: "GPT-4", errorMessage: status === 'error' ? 'Error occurred' : undefined, retryAfter: status === 'rate-limited' ? 30 : undefined })] })] }));
};
exports.AIStatusDemo = AIStatusDemo;
//# sourceMappingURL=ComponentDemos.js.map