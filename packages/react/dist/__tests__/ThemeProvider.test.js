import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { render, act, screen } from '@testing-library/react';
import { ThemeProvider, useTheme } from '../components/ThemeProvider.js';
function TestConsumer() {
    const { resolvedTheme, mode, setMode, toggle } = useTheme();
    return (_jsxs("div", { children: [_jsx("span", { "data-testid": "resolved", children: resolvedTheme }), _jsx("span", { "data-testid": "mode", children: mode }), _jsx("button", { onClick: () => setMode('light'), children: "Light" }), _jsx("button", { onClick: () => setMode('dark'), children: "Dark" }), _jsx("button", { onClick: () => setMode('system'), children: "System" }), _jsx("button", { onClick: toggle, children: "Toggle" })] }));
}
describe('ThemeProvider', () => {
    beforeEach(() => {
        localStorage.clear();
        document.documentElement.removeAttribute('data-theme');
    });
    it('defaults to dark theme', () => {
        render(_jsx(ThemeProvider, { children: _jsx(TestConsumer, {}) }));
        expect(screen.getByTestId('resolved')).toHaveTextContent('dark');
        expect(screen.getByTestId('mode')).toHaveTextContent('dark');
    });
    it('sets data-theme on document element', () => {
        render(_jsx(ThemeProvider, { children: _jsx(TestConsumer, {}) }));
        expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    });
    it('switches to light theme', () => {
        render(_jsx(ThemeProvider, { children: _jsx(TestConsumer, {}) }));
        act(() => {
            screen.getByText('Light').click();
        });
        expect(screen.getByTestId('resolved')).toHaveTextContent('light');
        expect(screen.getByTestId('mode')).toHaveTextContent('light');
        expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    });
    it('toggles between themes', () => {
        render(_jsx(ThemeProvider, { defaultMode: "dark", children: _jsx(TestConsumer, {}) }));
        expect(screen.getByTestId('resolved')).toHaveTextContent('dark');
        act(() => {
            screen.getByText('Toggle').click();
        });
        expect(screen.getByTestId('resolved')).toHaveTextContent('light');
        act(() => {
            screen.getByText('Toggle').click();
        });
        expect(screen.getByTestId('resolved')).toHaveTextContent('dark');
    });
    it('persists mode to localStorage', () => {
        render(_jsx(ThemeProvider, { children: _jsx(TestConsumer, {}) }));
        act(() => {
            screen.getByText('Light').click();
        });
        expect(localStorage.getItem('cronixui-theme')).toBe('light');
    });
    it('reads persisted mode from localStorage', () => {
        localStorage.setItem('cronixui-theme', 'light');
        render(_jsx(ThemeProvider, { children: _jsx(TestConsumer, {}) }));
        expect(screen.getByTestId('mode')).toHaveTextContent('light');
        expect(screen.getByTestId('resolved')).toHaveTextContent('light');
    });
    it('accepts custom storage key', () => {
        render(_jsx(ThemeProvider, { storageKey: "my-app-theme", children: _jsx(TestConsumer, {}) }));
        act(() => {
            screen.getByText('Light').click();
        });
        expect(localStorage.getItem('my-app-theme')).toBe('light');
    });
    it('throws when useTheme is used outside provider', () => {
        const spy = jest.spyOn(console, 'error').mockImplementation(() => { });
        expect(() => render(_jsx(TestConsumer, {}))).toThrow('useTheme must be used within a <ThemeProvider>');
        spy.mockRestore();
    });
});
//# sourceMappingURL=ThemeProvider.test.js.map