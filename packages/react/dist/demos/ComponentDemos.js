import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useCallback } from 'react';
import { ChatInterface, MessageBubble, TypingIndicator, ModelSelector, TokenCounter, CodeBlock, CopyButton, FeedbackButtons, PromptInput, StreamingText, MarkdownRenderer, ConversationHistory, RAGReference, AIStatus, } from '../components/ai/index.js';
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
export const ChatInterfaceDemo = () => {
    const [messages, setMessages] = useState(SAMPLE_MESSAGES);
    const [model, setModel] = useState('gpt-4');
    const [status, setStatus] = useState('idle');
    const handleSend = useCallback((message) => {
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', content: message, timestamp: new Date() }]);
        setStatus('generating');
        setTimeout(() => {
            setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: 'assistant', content: `Response to: "${message}"`, timestamp: new Date(), model, tokens: { prompt: 10, completion: 20 } }]);
            setStatus('idle');
        }, 1500);
    }, [model]);
    return (_jsxs("div", { style: styles.section, children: [_jsx("h2", { style: styles.title, children: "\uD83D\uDCAC ChatInterface" }), _jsx("p", { style: styles.subtitle, children: "Full-featured chat with messages, model selection, and status" }), _jsx("div", { style: { height: '400px' }, children: _jsx(ChatInterface, { messages: messages, models: MODELS, selectedModel: model, onModelChange: setModel, onSend: handleSend, status: status, showTokenCounts: true }) })] }));
};
export const MessageBubbleDemo = () => (_jsxs("div", { style: styles.section, children: [_jsx("h2", { style: styles.title, children: "\uD83D\uDCAD MessageBubble" }), _jsx("p", { style: styles.subtitle, children: "Individual message with role-based styling" }), _jsx("div", { style: styles.demoArea, children: _jsxs("div", { style: { display: 'flex', flexDirection: 'column', gap: '1rem' }, children: [_jsx(MessageBubble, { role: "user", content: "What's the weather today?", timestamp: new Date() }), _jsx(MessageBubble, { role: "assistant", content: "I don't have access to real-time data, but I can help with other questions!", timestamp: new Date() }), _jsx(MessageBubble, { role: "system", content: "System: Session initialized", timestamp: new Date() })] }) })] }));
export const TypingIndicatorDemo = () => {
    const [show, setShow] = useState(true);
    return (_jsxs("div", { style: styles.section, children: [_jsx("h2", { style: styles.title, children: "\u23F3 TypingIndicator" }), _jsx("p", { style: styles.subtitle, children: "Animated indicator for AI processing" }), _jsxs("div", { style: styles.demoArea, children: [_jsx("div", { style: styles.buttonGroup, children: _jsxs("button", { style: styles.button, onClick: () => setShow(!show), children: [show ? 'Hide' : 'Show', " Indicator"] }) }), _jsx(TypingIndicator, { show: show, label: "Thinking..." })] })] }));
};
export const ModelSelectorDemo = () => {
    const [model, setModel] = useState('gpt-4');
    return (_jsxs("div", { style: styles.section, children: [_jsx("h2", { style: styles.title, children: "\uD83C\uDFAF ModelSelector" }), _jsx("p", { style: styles.subtitle, children: "Searchable model selection dropdown" }), _jsxs("div", { style: styles.demoArea, children: [_jsx(ModelSelector, { models: MODELS, value: model, onChange: setModel, placeholder: "Select model" }), _jsxs("p", { style: { color: '#888', marginTop: '1rem' }, children: ["Selected: ", model] })] })] }));
};
export const TokenCounterDemo = () => {
    const [tokens, setTokens] = useState({ prompt: 500, completion: 200, max: 4096 });
    return (_jsxs("div", { style: styles.section, children: [_jsx("h2", { style: styles.title, children: "\uD83D\uDD22 TokenCounter" }), _jsx("p", { style: styles.subtitle, children: "Track token usage with progress" }), _jsxs("div", { style: styles.demoArea, children: [_jsx(TokenCounter, { promptTokens: tokens.prompt, completionTokens: tokens.completion, maxTokens: tokens.max, showBreakdown: true }), _jsxs("div", { style: styles.buttonGroup, children: [_jsx("button", { style: styles.button, onClick: () => setTokens(prev => ({ ...prev, prompt: prev.prompt + 100 })), children: "+100 tokens" }), _jsx("button", { style: styles.button, onClick: () => setTokens({ prompt: 0, completion: 0, max: 4096 }), children: "Reset" })] })] })] }));
};
export const CodeBlockDemo = () => (_jsxs("div", { style: styles.section, children: [_jsx("h2", { style: styles.title, children: "\uD83D\uDCBB CodeBlock" }), _jsx("p", { style: styles.subtitle, children: "Syntax-highlighted code with copy" }), _jsx("div", { style: styles.demoArea, children: _jsx(CodeBlock, { code: `const greeting = "Hello, CronixUI!";\nconsole.log(greeting);`, language: "typescript", showLineNumbers: true, filename: "demo.ts" }) })] }));
export const CopyButtonDemo = () => (_jsxs("div", { style: styles.section, children: [_jsx("h2", { style: styles.title, children: "\uD83D\uDCCB CopyButton" }), _jsx("p", { style: styles.subtitle, children: "One-click clipboard copy" }), _jsx("div", { style: styles.demoArea, children: _jsxs("div", { style: styles.buttonGroup, children: [_jsx(CopyButton, { text: "Hello, World!", label: "Copy greeting", copiedLabel: "Copied!" }), _jsx(CopyButton, { text: "npm install @cronixui/react", label: "Copy command", copiedLabel: "Copied!", timeout: 3000 })] }) })] }));
export const FeedbackButtonsDemo = () => {
    const [feedback, setFeedback] = useState(null);
    return (_jsxs("div", { style: styles.section, children: [_jsx("h2", { style: styles.title, children: "\uD83D\uDC4D FeedbackButtons" }), _jsx("p", { style: styles.subtitle, children: "Collect response feedback" }), _jsxs("div", { style: styles.demoArea, children: [_jsx(FeedbackButtons, { onFeedback: (f) => setFeedback(f), showComment: true }), feedback && _jsxs("p", { style: { color: '#888', marginTop: '1rem' }, children: ["Last: ", feedback] })] })] }));
};
export const PromptInputDemo = () => {
    const [model, setModel] = useState('gpt-4');
    return (_jsxs("div", { style: styles.section, children: [_jsx("h2", { style: styles.title, children: "\u270F\uFE0F PromptInput" }), _jsx("p", { style: styles.subtitle, children: "Auto-resizing prompt textarea" }), _jsx("div", { style: styles.demoArea, children: _jsx(PromptInput, { models: MODELS, selectedModel: model, onModelChange: setModel, placeholder: "Ask anything...", showTokenCount: true, onSubmit: (m) => alert(m) }) })] }));
};
export const StreamingTextDemo = () => {
    const [text, setText] = useState('');
    const [streaming, setStreaming] = useState(false);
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
    return (_jsxs("div", { style: styles.section, children: [_jsx("h2", { style: styles.title, children: "\uD83D\uDCFA StreamingText" }), _jsx("p", { style: styles.subtitle, children: "Character-by-character reveal" }), _jsxs("div", { style: styles.demoArea, children: [_jsx("button", { style: styles.button, onClick: start, disabled: streaming, children: streaming ? 'Streaming...' : 'Start' }), _jsx("div", { style: { marginTop: '1rem' }, children: _jsx(StreamingText, { text: text, showCursor: streaming }) })] })] }));
};
export const MarkdownRendererDemo = () => (_jsxs("div", { style: styles.section, children: [_jsx("h2", { style: styles.title, children: "\uD83D\uDCDD MarkdownRenderer" }), _jsx("p", { style: styles.subtitle, children: "Render markdown content" }), _jsx("div", { style: styles.demoArea, children: _jsx(MarkdownRenderer, { content: "# Hello\\n\\n**Bold** and *italic*.\\n\\n```js\\nconsole.log('code');\\n```" }) })] }));
export const ConversationHistoryDemo = () => {
    const [active, setActive] = useState('1');
    return (_jsxs("div", { style: styles.section, children: [_jsx("h2", { style: styles.title, children: "\uD83D\uDCDA ConversationHistory" }), _jsx("p", { style: styles.subtitle, children: "Browse past conversations" }), _jsx("div", { style: styles.demoArea, children: _jsx(ConversationHistory, { conversations: SAMPLE_CONVERSATIONS, activeId: active, onSelect: setActive, onNewChat: () => alert('New chat') }) })] }));
};
export const RAGReferenceDemo = () => (_jsxs("div", { style: styles.section, children: [_jsx("h2", { style: styles.title, children: "\uD83D\uDD17 RAGReference" }), _jsx("p", { style: styles.subtitle, children: "Source references with relevance scores" }), _jsx("div", { style: styles.demoArea, children: _jsx(RAGReference, { references: SAMPLE_REFERENCES, expandable: true }) })] }));
export const AIStatusDemo = () => {
    const [status, setStatus] = useState('idle');
    return (_jsxs("div", { style: styles.section, children: [_jsx("h2", { style: styles.title, children: "\u26A1 AIStatus" }), _jsx("p", { style: styles.subtitle, children: "Current processing status" }), _jsxs("div", { style: styles.demoArea, children: [_jsx("div", { style: styles.buttonGroup, children: ['idle', 'generating', 'streaming', 'error', 'rate-limited'].map(s => (_jsx("button", { style: { ...styles.button, backgroundColor: status === s ? '#6366f1' : '#333' }, onClick: () => setStatus(s), children: s }, s))) }), _jsx(AIStatus, { status: status, model: "GPT-4", errorMessage: status === 'error' ? 'Error occurred' : undefined, retryAfter: status === 'rate-limited' ? 30 : undefined })] })] }));
};
//# sourceMappingURL=ComponentDemos.js.map