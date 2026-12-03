import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import * as React from 'react';
export const Tabs = Object.assign(({ defaultIndex = 0, index: controlledIndex, onChange, children, className = '', ...props }) => {
    const [internalIndex, setInternalIndex] = React.useState(defaultIndex);
    const activeIndex = controlledIndex !== undefined ? controlledIndex : internalIndex;
    const handleTabClick = (idx) => {
        if (onChange) {
            onChange(idx);
        }
        else {
            setInternalIndex(idx);
        }
    };
    const tabs = [];
    const panels = [];
    React.Children.forEach(children, (child) => {
        if (React.isValidElement(child)) {
            if (child.type.displayName === 'Tab') {
                tabs.push(child);
            }
            else if (child.type.displayName === 'TabPanel') {
                panels.push(child);
            }
        }
    });
    const tabRefs = React.useRef([]);
    const handleTabKeyDown = (e, idx) => {
        let nextIndex = idx;
        switch (e.key) {
            case 'ArrowRight':
            case 'ArrowDown':
                e.preventDefault();
                nextIndex = (idx + 1) % tabs.length;
                break;
            case 'ArrowLeft':
            case 'ArrowUp':
                e.preventDefault();
                nextIndex = (idx - 1 + tabs.length) % tabs.length;
                break;
            case 'Home':
                e.preventDefault();
                nextIndex = 0;
                break;
            case 'End':
                e.preventDefault();
                nextIndex = tabs.length - 1;
                break;
            default:
                return;
        }
        handleTabClick(nextIndex);
        tabRefs.current[nextIndex]?.focus();
    };
    return (_jsxs("div", { className: className, ...props, children: [_jsx("div", { className: "cn-tabs", role: "tablist", children: tabs.map((tab, idx) => (_jsx("div", { ref: (el) => { tabRefs.current[idx] = el; }, className: `cn-tab ${activeIndex === idx ? 'cn-tab-active' : ''}`.trim(), onClick: () => handleTabClick(idx), onKeyDown: (e) => handleTabKeyDown(e, idx), role: "tab", "aria-selected": activeIndex === idx, tabIndex: activeIndex === idx ? 0 : -1, id: `cn-tab-${idx}`, "aria-controls": `cn-tabpanel-${idx}`, children: tab.props.children }, idx))) }), panels.map((panel, idx) => (_jsx("div", { className: `cn-tab-panel ${activeIndex === idx ? 'cn-tab-panel-active' : ''}`.trim(), role: "tabpanel", id: `cn-tabpanel-${idx}`, "aria-labelledby": `cn-tab-${idx}`, hidden: activeIndex !== idx, tabIndex: activeIndex === idx ? 0 : -1, children: panel.props.children }, idx)))] }));
}, {
    Tab: ({ children }) => _jsx(_Fragment, { children: children }),
    Panel: ({ children }) => _jsx(_Fragment, { children: children }),
});
Tabs.displayName = 'Tabs';
Tabs.Tab.displayName = 'Tab';
Tabs.Panel.displayName = 'TabPanel';
export default Tabs;
//# sourceMappingURL=Tabs.js.map