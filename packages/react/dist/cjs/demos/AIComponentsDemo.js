"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIComponentsDemo = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const ai_1 = require("../components/ai");
// Demo data
const DEMO_MODELS = [
    { id: 'gpt-4', name: 'GPT-4', provider: 'OpenAI', description: 'Most capable model', contextLength: 128000, costPer1k: 0.03 },
    { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', provider: 'OpenAI', description: 'Fast and efficient', contextLength: 16384, costPer1k: 0.002 },
    { id: 'claude-3', name: 'Claude 3 Opus', provider: 'Anthropic', description: 'Advanced reasoning', contextLength: 200000, costPer1k: 0.015 },
    { id: 'llama-3', name: 'Llama 3 70B', provider: 'Meta', description: 'Open source', contextLength: 8192, costPer1k: 0.001 },
];
const DEMO_CONVERSATIONS = [
    { id: '1', title: 'React hooks explained', lastMessage: 'Hooks let you use state in functions...', timestamp: new Date(Date.now() - 3600000), model: 'gpt-4', messageCount: 12 },
    { id: '2', title: 'TypeScript generics', lastMessage: 'Generics provide type safety...', timestamp: new Date(Date.now() - 86400000), model: 'claude-3', messageCount: 8 },
    { id: '3', title: 'API design patterns', lastMessage: 'REST vs GraphQL trade-offs...', timestamp: new Date(Date.now() - 172800000), model: 'gpt-3.5-turbo', messageCount: 15 },
];
const DEMO_REFERENCES = [
    { id: '1', title: 'React Documentation', source: 'react.dev', snippet: 'Hooks let you use state and other React features without writing a class.', score: 0.95, url: 'https://react.dev' },
    { id: '2', title: 'MDN Web Docs', source: 'developer.mozilla.org', snippet: 'The useState hook lets you add state to functional components.', score: 0.88, url: 'https://developer.mozilla.org' },
    { id: '3', title: 'GitHub Repository', source: 'github.com', snippet: 'Custom hooks for reusable stateful logic.', score: 0.72 },
];
const DEMO_MARKDOWN = `# AI Component Demo

This is a **Markdown** renderer example.

## Features
- Supports *italics* and **bold**
- Code blocks with syntax highlighting
- Lists and tables
- Links and images

### Code Example
\`\`\`typescript
const greeting = "Hello, CronixUI!";
console.log(greeting);
\`\`\`

> This is a blockquote for important information.

---

| Feature | Status |
|---------|--------|
| Markdown | ✅ |
| Code | ✅ |
| Tables | ✅ |`;
// Section wrapper component
const DemoSection = ({ title, description, children }) => ((0, jsx_runtime_1.jsxs)("div", { style: { marginBottom: '3rem', padding: '2rem', backgroundColor: '#1a1a2e', borderRadius: '12px', border: '1px solid #333' }, children: [(0, jsx_runtime_1.jsx)("h2", { style: { color: '#fff', marginBottom: '0.5rem', fontSize: '1.5rem' }, children: title }), (0, jsx_runtime_1.jsx)("p", { style: { color: '#aaa', marginBottom: '1.5rem', fontSize: '0.9rem' }, children: description }), children] }));
// Interactive Chat Demo
const ChatDemo = () => {
    const [messages, setMessages] = (0, react_1.useState)([
        { id: '1', role: 'user', content: 'What are the benefits of using CronixUI?', timestamp: new Date(Date.now() - 60000) },
        { id: '2', role: 'assistant', content: 'CronixUI provides **cross-framework components** with consistent APIs across React, Vue, Svelte, and more. Key benefits:\n\n- 🎯 **Type safety** with TypeScript\n- 🎨 **Theme support** with CSS custom properties\n- ♿ **Accessibility** built-in\n- 📦 **Tree-shakable** imports', timestamp: new Date(Date.now() - 30000), model: 'gpt-4', tokens: { prompt: 24, completion: 89 } },
    ]);
    const [selectedModel, setSelectedModel] = (0, react_1.useState)('gpt-4');
    const [status, setStatus] = (0, react_1.useState)('idle');
    const handleSend = (0, react_1.useCallback)((message) => {
        const userMsg = {
            id: Date.now().toString(),
            role: 'user',
            content: message,
            timestamp: new Date(),
        };
        setMessages(prev => [...prev, userMsg]);
        setStatus('generating');
        // Simulate AI response
        setTimeout(() => {
            const aiMsg = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: `Great question! Here's a detailed response about "${message}".\n\nThis is a simulated response that demonstrates the **ChatInterface** component with streaming capabilities.`,
                timestamp: new Date(),
                model: selectedModel,
                tokens: { prompt: Math.floor(Math.random() * 100), completion: Math.floor(Math.random() * 200) },
            };
            setMessages(prev => [...prev, aiMsg]);
            setStatus('idle');
        }, 2000);
    }, [selectedModel]);
    return ((0, jsx_runtime_1.jsx)("div", { style: { height: '500px', display: 'flex', flexDirection: 'column' }, children: (0, jsx_runtime_1.jsx)(ai_1.ChatInterface, { messages: messages, models: DEMO_MODELS, selectedModel: selectedModel, onModelChange: setSelectedModel, onSend: handleSend, status: status, showTokenCounts: true, showModelSelector: true }) }));
};
// Streaming Text Demo
const StreamingDemo = () => {
    const [text, setText] = (0, react_1.useState)('');
    const [isStreaming, setIsStreaming] = (0, react_1.useState)(false);
    const fullText = 'CronixUI is a modern component library that provides native implementations across React, Vue, Svelte, Solid, Flutter, Go, Rust, and Python. It features consistent theming, accessibility, and developer experience.';
    const startStreaming = () => {
        setText('');
        setIsStreaming(true);
        let index = 0;
        const interval = setInterval(() => {
            if (index < fullText.length) {
                setText(fullText.slice(0, index + 1));
                index++;
            }
            else {
                clearInterval(interval);
                setIsStreaming(false);
            }
        }, 30);
    };
    return ((0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("button", { onClick: startStreaming, disabled: isStreaming, style: {
                    padding: '0.5rem 1rem',
                    backgroundColor: isStreaming ? '#666' : '#6366f1',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: isStreaming ? 'not-allowed' : 'pointer',
                    marginBottom: '1rem',
                }, children: isStreaming ? 'Streaming...' : 'Start Streaming' }), (0, jsx_runtime_1.jsx)("div", { style: { backgroundColor: '#111', padding: '1rem', borderRadius: '8px', minHeight: '100px' }, children: (0, jsx_runtime_1.jsx)(ai_1.StreamingText, { text: text, showCursor: isStreaming, speed: 10 }) })] }));
};
// Main Demo Component
const AIComponentsDemo = () => {
    const [activeModel, setActiveModel] = (0, react_1.useState)('gpt-4');
    const [tokenUsage, setTokenUsage] = (0, react_1.useState)({ prompt: 1250, completion: 890, max: 4096 });
    const [activeConversation, setActiveConversation] = (0, react_1.useState)('1');
    const [aiStatus, setAiStatus] = (0, react_1.useState)('idle');
    const [feedbackGiven, setFeedbackGiven] = (0, react_1.useState)(null);
    return ((0, jsx_runtime_1.jsxs)("div", { style: { padding: '2rem', backgroundColor: '#0a0a1a', minHeight: '100vh', color: '#fff' }, children: [(0, jsx_runtime_1.jsxs)("header", { style: { textAlign: 'center', marginBottom: '3rem' }, children: [(0, jsx_runtime_1.jsx)("h1", { style: { fontSize: '2.5rem', marginBottom: '0.5rem' }, children: "\uD83E\uDD16 CronixUI AI Components" }), (0, jsx_runtime_1.jsx)("p", { style: { color: '#888', fontSize: '1.1rem' }, children: "Interactive demos for all 14 AI-focused components" })] }), (0, jsx_runtime_1.jsxs)("div", { style: { maxWidth: '1200px', margin: '0 auto' }, children: [(0, jsx_runtime_1.jsx)(DemoSection, { title: "\uD83D\uDCAC ChatInterface", description: "Full-featured chat interface with message history, model selection, and token counting", children: (0, jsx_runtime_1.jsx)(ChatDemo, {}) }), (0, jsx_runtime_1.jsx)(DemoSection, { title: "\uD83D\uDCAD MessageBubble", description: "Individual message display with role-based styling and actions", children: (0, jsx_runtime_1.jsxs)("div", { style: { display: 'flex', flexDirection: 'column', gap: '1rem' }, children: [(0, jsx_runtime_1.jsx)(ai_1.MessageBubble, { role: "user", content: "What's the best way to learn CronixUI?", timestamp: new Date() }), (0, jsx_runtime_1.jsx)(ai_1.MessageBubble, { role: "assistant", content: "Start with the basic components and work your way up. The **ChatInterface** is a great starting point!", timestamp: new Date() }), (0, jsx_runtime_1.jsx)(ai_1.MessageBubble, { role: "system", content: "System message: Session started", timestamp: new Date() })] }) }), (0, jsx_runtime_1.jsx)(DemoSection, { title: "\u23F3 TypingIndicator", description: "Animated indicator showing AI is processing", children: (0, jsx_runtime_1.jsxs)("div", { style: { display: 'flex', gap: '2rem', alignItems: 'center' }, children: [(0, jsx_runtime_1.jsx)(ai_1.TypingIndicator, { show: true, label: "Thinking..." }), (0, jsx_runtime_1.jsx)(ai_1.TypingIndicator, { show: true, label: "Generating response" }), (0, jsx_runtime_1.jsx)(ai_1.TypingIndicator, { show: true, label: "Analyzing..." })] }) }), (0, jsx_runtime_1.jsx)(DemoSection, { title: "\uD83C\uDFAF ModelSelector", description: "Searchable dropdown for selecting AI models", children: (0, jsx_runtime_1.jsxs)("div", { style: { display: 'flex', gap: '2rem', alignItems: 'center', flexWrap: 'wrap' }, children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("p", { style: { color: '#888', marginBottom: '0.5rem' }, children: "Select a model:" }), (0, jsx_runtime_1.jsx)(ai_1.ModelSelector, { models: DEMO_MODELS, value: activeModel, onChange: setActiveModel, placeholder: "Choose model..." })] }), (0, jsx_runtime_1.jsx)("div", { style: { color: '#aaa' }, children: (0, jsx_runtime_1.jsxs)("p", { children: ["Current: ", (0, jsx_runtime_1.jsx)("strong", { style: { color: '#fff' }, children: DEMO_MODELS.find(m => m.id === activeModel)?.name })] }) })] }) }), (0, jsx_runtime_1.jsx)(DemoSection, { title: "\uD83D\uDD22 TokenCounter", description: "Track token usage with progress bar", children: (0, jsx_runtime_1.jsxs)("div", { style: { display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '400px' }, children: [(0, jsx_runtime_1.jsx)(ai_1.TokenCounter, { promptTokens: tokenUsage.prompt, completionTokens: tokenUsage.completion, maxTokens: tokenUsage.max, showBreakdown: true }), (0, jsx_runtime_1.jsxs)("div", { style: { display: 'flex', gap: '0.5rem' }, children: [(0, jsx_runtime_1.jsx)("button", { onClick: () => setTokenUsage(prev => ({ ...prev, prompt: Math.min(prev.prompt + 100, prev.max) })), style: { padding: '0.25rem 0.5rem', backgroundColor: '#333', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }, children: "+100 tokens" }), (0, jsx_runtime_1.jsx)("button", { onClick: () => setTokenUsage({ prompt: 100, completion: 50, max: 4096 }), style: { padding: '0.25rem 0.5rem', backgroundColor: '#333', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }, children: "Reset" })] })] }) }), (0, jsx_runtime_1.jsx)(DemoSection, { title: "\uD83D\uDCBB CodeBlock", description: "Syntax-highlighted code display with line numbers and copy", children: (0, jsx_runtime_1.jsx)(ai_1.CodeBlock, { code: `import { ChatInterface } from '@cronixui/react';

function App() {
  const [messages, setMessages] = useState([]);
  
  const handleSend = (message) => {
    setMessages(prev => [...prev, {
      id: Date.now(),
      role: 'user',
      content: message,
      timestamp: new Date()
    }]);
  };

  return (
    <ChatInterface
      messages={messages}
      onSend={handleSend}
      models={models}
    />
  );
}`, language: "typescript", showLineNumbers: true, filename: "App.tsx" }) }), (0, jsx_runtime_1.jsx)(DemoSection, { title: "\uD83D\uDCCB CopyButton", description: "One-click copy to clipboard with feedback", children: (0, jsx_runtime_1.jsxs)("div", { style: { display: 'flex', gap: '1rem' }, children: [(0, jsx_runtime_1.jsx)(ai_1.CopyButton, { text: "Hello from CronixUI!", label: "Copy greeting", copiedLabel: "Copied!" }), (0, jsx_runtime_1.jsx)(ai_1.CopyButton, { text: "import { ThemeProvider } from '@cronixui/react';", label: "Copy import", copiedLabel: "Copied to clipboard!", timeout: 3000 })] }) }), (0, jsx_runtime_1.jsxs)(DemoSection, { title: "\uD83D\uDC4D FeedbackButtons", description: "Collect user feedback on AI responses", children: [(0, jsx_runtime_1.jsx)(ai_1.FeedbackButtons, { onFeedback: (feedback, comment) => {
                                    setFeedbackGiven(feedback);
                                    console.log('Feedback:', { feedback, comment });
                                }, showComment: true }), feedbackGiven && ((0, jsx_runtime_1.jsxs)("p", { style: { color: '#888', marginTop: '0.5rem' }, children: ["Last feedback: ", feedbackGiven] }))] }), (0, jsx_runtime_1.jsx)(DemoSection, { title: "\u270F\uFE0F PromptInput", description: "Auto-resizing textarea with model selection", children: (0, jsx_runtime_1.jsx)(ai_1.PromptInput, { onSubmit: (message, model) => {
                                console.log('Submitted:', { message, model });
                                alert(`Message sent: "${message}" with model: ${model}`);
                            }, models: DEMO_MODELS, selectedModel: activeModel, onModelChange: setActiveModel, placeholder: "Ask AI anything...", showTokenCount: true }) }), (0, jsx_runtime_1.jsx)(DemoSection, { title: "\uD83D\uDCFA StreamingText", description: "Character-by-character text reveal with cursor", children: (0, jsx_runtime_1.jsx)(StreamingDemo, {}) }), (0, jsx_runtime_1.jsx)(DemoSection, { title: "\uD83D\uDCDD MarkdownRenderer", description: "Render markdown content with formatting", children: (0, jsx_runtime_1.jsx)("div", { style: { backgroundColor: '#111', padding: '1.5rem', borderRadius: '8px' }, children: (0, jsx_runtime_1.jsx)(ai_1.MarkdownRenderer, { content: DEMO_MARKDOWN }) }) }), (0, jsx_runtime_1.jsx)(DemoSection, { title: "\uD83D\uDCDA ConversationHistory", description: "Browse and manage past conversations", children: (0, jsx_runtime_1.jsxs)("div", { style: { display: 'flex', gap: '1rem' }, children: [(0, jsx_runtime_1.jsx)("div", { style: { width: '300px', height: '300px' }, children: (0, jsx_runtime_1.jsx)(ai_1.ConversationHistory, { conversations: DEMO_CONVERSATIONS, activeId: activeConversation, onSelect: setActiveConversation, onDelete: (id) => console.log('Delete:', id), onRename: (id, title) => console.log('Rename:', id, title), onNewChat: () => console.log('New chat') }) }), (0, jsx_runtime_1.jsx)("div", { style: { color: '#888', flex: 1 }, children: (0, jsx_runtime_1.jsxs)("p", { children: ["Selected conversation: ", (0, jsx_runtime_1.jsx)("strong", { style: { color: '#fff' }, children: DEMO_CONVERSATIONS.find(c => c.id === activeConversation)?.title })] }) })] }) }), (0, jsx_runtime_1.jsx)(DemoSection, { title: "\uD83D\uDD17 RAGReference", description: "Display source references with relevance scores", children: (0, jsx_runtime_1.jsx)(ai_1.RAGReference, { references: DEMO_REFERENCES, expandable: true }) }), (0, jsx_runtime_1.jsx)(DemoSection, { title: "\u26A1 AIStatus", description: "Show current AI processing status", children: (0, jsx_runtime_1.jsxs)("div", { style: { display: 'flex', flexDirection: 'column', gap: '1rem' }, children: [(0, jsx_runtime_1.jsxs)("div", { style: { display: 'flex', gap: '1rem', flexWrap: 'wrap' }, children: [(0, jsx_runtime_1.jsx)(ai_1.AIStatus, { status: "idle" }), (0, jsx_runtime_1.jsx)(ai_1.AIStatus, { status: "generating", model: "GPT-4" }), (0, jsx_runtime_1.jsx)(ai_1.AIStatus, { status: "streaming", model: "Claude 3" }), (0, jsx_runtime_1.jsx)(ai_1.AIStatus, { status: "error", errorMessage: "Rate limit exceeded" }), (0, jsx_runtime_1.jsx)(ai_1.AIStatus, { status: "rate-limited", retryAfter: 30 })] }), (0, jsx_runtime_1.jsx)("div", { style: { display: 'flex', gap: '0.5rem', marginTop: '1rem' }, children: ['idle', 'generating', 'streaming', 'error', 'rate-limited'].map(status => ((0, jsx_runtime_1.jsx)("button", { onClick: () => setAiStatus(status), style: {
                                            padding: '0.25rem 0.5rem',
                                            backgroundColor: aiStatus === status ? '#6366f1' : '#333',
                                            color: '#fff',
                                            border: 'none',
                                            borderRadius: '4px',
                                            cursor: 'pointer',
                                            fontSize: '0.8rem',
                                        }, children: status }, status))) }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("p", { style: { color: '#888' }, children: "Current status:" }), (0, jsx_runtime_1.jsx)(ai_1.AIStatus, { status: aiStatus, model: "GPT-4", errorMessage: aiStatus === 'error' ? 'Test error message' : undefined, retryAfter: aiStatus === 'rate-limited' ? 45 : undefined })] })] }) }), (0, jsx_runtime_1.jsxs)("footer", { style: { textAlign: 'center', padding: '2rem 0', color: '#666', borderTop: '1px solid #333', marginTop: '3rem' }, children: [(0, jsx_runtime_1.jsx)("p", { children: "CronixUI AI Components \u2022 14 components \u2022 Cross-framework support" }), (0, jsx_runtime_1.jsx)("p", { style: { fontSize: '0.8rem', marginTop: '0.5rem' }, children: "React \u2022 Vue \u2022 Svelte \u2022 Solid \u2022 Flutter \u2022 Go \u2022 Rust \u2022 Python" })] })] })] }));
};
exports.AIComponentsDemo = AIComponentsDemo;
exports.default = exports.AIComponentsDemo;
//# sourceMappingURL=AIComponentsDemo.js.map