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
exports.Accordion = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
exports.Accordion = Object.assign(({ allowMultiple = false, defaultOpen = [], children, className = '', ...props }) => {
    const [openItems, setOpenItems] = React.useState(new Set(defaultOpen));
    const toggleItem = (index) => {
        setOpenItems((prev) => {
            const next = new Set(prev);
            if (next.has(index)) {
                next.delete(index);
            }
            else {
                if (!allowMultiple) {
                    next.clear();
                }
                next.add(index);
            }
            return next;
        });
    };
    const items = React.Children.toArray(children);
    return ((0, jsx_runtime_1.jsx)("div", { className: `cn-accordion ${className}`.trim(), ...props, children: items.map((child, idx) => {
            if (React.isValidElement(child)) {
                return ((0, jsx_runtime_1.jsxs)("div", { className: `cn-accordion-item ${openItems.has(idx) ? 'cn-accordion-open' : ''}`.trim(), children: [(0, jsx_runtime_1.jsxs)("div", { className: "cn-accordion-header", onClick: () => toggleItem(idx), role: "button", tabIndex: 0, id: `accordion-header-${idx}`, "aria-expanded": openItems.has(idx), "aria-controls": `accordion-panel-${idx}`, onKeyDown: (e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    toggleItem(idx);
                                }
                            }, children: [(0, jsx_runtime_1.jsx)("span", { className: "cn-accordion-title", children: child.props.title }), (0, jsx_runtime_1.jsx)("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", width: "20", height: "20", className: "cn-accordion-icon", children: (0, jsx_runtime_1.jsx)("polyline", { points: "6 9 12 15 18 9" }) })] }), (0, jsx_runtime_1.jsx)("div", { className: "cn-accordion-content", id: `accordion-panel-${idx}`, role: "region", "aria-labelledby": `accordion-header-${idx}`, children: child.props.children })] }, idx));
            }
            return child;
        }) }));
}, {
    Item: ({ children }) => (0, jsx_runtime_1.jsx)(jsx_runtime_1.Fragment, { children: children }),
});
exports.Accordion.displayName = 'Accordion';
exports.Accordion.Item.displayName = 'AccordionItem';
exports.default = exports.Accordion;
//# sourceMappingURL=Accordion.js.map