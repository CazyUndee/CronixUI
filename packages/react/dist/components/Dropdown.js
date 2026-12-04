import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from 'react';
export const Dropdown = Object.assign(({ trigger, children, className = '', ...props }) => {
    const [isOpen, setIsOpen] = React.useState(false);
    const dropdownRef = React.useRef(null);
    const toggle = () => setIsOpen((prev) => !prev);
    const close = () => setIsOpen(false);
    React.useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                close();
            }
        };
        const handleEscape = (e) => {
            if (e.key === 'Escape')
                close();
        };
        if (isOpen) {
            document.addEventListener('click', handleClickOutside);
            document.addEventListener('keydown', handleEscape);
        }
        return () => {
            document.removeEventListener('click', handleClickOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [isOpen]);
    return (_jsxs("div", { ref: dropdownRef, className: `cn-dropdown ${isOpen ? 'cn-dropdown-open' : ''} ${className}`.trim(), ...props, children: [_jsx("div", { className: "cn-dropdown-trigger", onClick: toggle, role: "button", "aria-haspopup": "true", "aria-expanded": isOpen, tabIndex: 0, onKeyDown: (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggle();
                    }
                }, children: trigger }), _jsx("div", { className: "cn-dropdown-menu", role: "menu", onClick: close, onKeyDown: (e) => {
                    const items = Array.from(dropdownRef.current?.querySelectorAll('[role=menuitem]') || []);
                    const currentIdx = items.indexOf(document.activeElement);
                    let nextIdx = currentIdx;
                    switch (e.key) {
                        case 'ArrowDown':
                            e.preventDefault();
                            nextIdx = (currentIdx + 1) % items.length;
                            break;
                        case 'ArrowUp':
                            e.preventDefault();
                            nextIdx = (currentIdx - 1 + items.length) % items.length;
                            break;
                        case 'Home':
                            e.preventDefault();
                            nextIdx = 0;
                            break;
                        case 'End':
                            e.preventDefault();
                            nextIdx = items.length - 1;
                            break;
                        default:
                            return;
                    }
                    items[nextIdx]?.focus();
                }, children: children })] }));
}, {
    Item: ({ children, icon, onClick, className = '', ...props }) => (_jsxs("div", { className: `cn-dropdown-item ${className}`.trim(), onClick: onClick, role: "menuitem", tabIndex: 0, ...props, children: [icon && _jsx("span", { className: "cn-dropdown-item-icon", children: icon }), children] })),
    Divider: () => _jsx("div", { className: "cn-dropdown-divider", role: "separator" }),
});
Dropdown.displayName = 'Dropdown';
Dropdown.Item.displayName = 'Dropdown.Item';
Dropdown.Divider.displayName = 'Dropdown.Divider';
export default Dropdown;
//# sourceMappingURL=Dropdown.js.map