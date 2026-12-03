import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import * as React from 'react';
export const Accordion = Object.assign(({ allowMultiple = false, defaultOpen = [], children, className = '', ...props }) => {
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
    return (_jsx("div", { className: `cn-accordion ${className}`.trim(), ...props, children: items.map((child, idx) => {
            if (React.isValidElement(child)) {
                return (_jsxs("div", { className: `cn-accordion-item ${openItems.has(idx) ? 'cn-accordion-open' : ''}`.trim(), children: [_jsxs("div", { className: "cn-accordion-header", onClick: () => toggleItem(idx), role: "button", tabIndex: 0, id: `accordion-header-${idx}`, "aria-expanded": openItems.has(idx), "aria-controls": `accordion-panel-${idx}`, onKeyDown: (e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    toggleItem(idx);
                                }
                            }, children: [_jsx("span", { className: "cn-accordion-title", children: child.props.title }), _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", width: "20", height: "20", className: "cn-accordion-icon", children: _jsx("polyline", { points: "6 9 12 15 18 9" }) })] }), _jsx("div", { className: "cn-accordion-content", id: `accordion-panel-${idx}`, role: "region", "aria-labelledby": `accordion-header-${idx}`, children: child.props.children })] }, idx));
            }
            return child;
        }) }));
}, {
    Item: ({ children }) => _jsx(_Fragment, { children: children }),
});
Accordion.displayName = 'Accordion';
Accordion.Item.displayName = 'AccordionItem';
export default Accordion;
//# sourceMappingURL=Accordion.js.map