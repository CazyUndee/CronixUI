"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Tabs = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
exports.Tabs = Object.assign(({ defaultIndex = 0, index: controlledIndex, onChange, children, className = '', ...props }) => {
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
    return ((0, jsx_runtime_1.jsxs)("div", { className: className, ...props, children: [(0, jsx_runtime_1.jsx)("div", { className: "cn-tabs", role: "tablist", children: tabs.map((tab, idx) => ((0, jsx_runtime_1.jsx)("div", { ref: (el) => { tabRefs.current[idx] = el; }, className: `cn-tab ${activeIndex === idx ? 'cn-tab-active' : ''}`.trim(), onClick: () => handleTabClick(idx), onKeyDown: (e) => handleTabKeyDown(e, idx), role: "tab", "aria-selected": activeIndex === idx, tabIndex: activeIndex === idx ? 0 : -1, id: `cn-tab-${idx}`, "aria-controls": `cn-tabpanel-${idx}`, children: tab.props.children }, idx))) }), panels.map((panel, idx) => ((0, jsx_runtime_1.jsx)("div", { className: `cn-tab-panel ${activeIndex === idx ? 'cn-tab-panel-active' : ''}`.trim(), role: "tabpanel", id: `cn-tabpanel-${idx}`, "aria-labelledby": `cn-tab-${idx}`, hidden: activeIndex !== idx, tabIndex: activeIndex === idx ? 0 : -1, children: panel.props.children }, idx)))] }));
}, {
    Tab: ({ children }) => (0, jsx_runtime_1.jsx)(jsx_runtime_1.Fragment, { children: children }),
    Panel: ({ children }) => (0, jsx_runtime_1.jsx)(jsx_runtime_1.Fragment, { children: children }),
});
exports.Tabs.displayName = 'Tabs';
exports.Tabs.Tab.displayName = 'Tab';
exports.Tabs.Panel.displayName = 'TabPanel';
exports.default = exports.Tabs;
//# sourceMappingURL=Tabs.js.map