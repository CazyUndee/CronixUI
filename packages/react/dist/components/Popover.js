import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from 'react';
export const Popover = ({ trigger, children, placement = 'bottom', isOpen: controlledOpen, onToggle, }) => {
    const [internalOpen, setInternalOpen] = React.useState(false);
    const open = controlledOpen ?? internalOpen;
    const setOpen = onToggle ?? setInternalOpen;
    const popoverRef = React.useRef(null);
    const triggerId = React.useId();
    React.useEffect(() => {
        if (!open)
            return;
        const handleClickOutside = (e) => {
            if (popoverRef.current && !popoverRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        const handleEscape = (e) => {
            if (e.key === 'Escape')
                setOpen(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [open, setOpen]);
    return (_jsxs("div", { className: `cn-popover-wrapper cn-popover-${placement}`, ref: popoverRef, children: [_jsx("div", { className: "cn-popover-trigger", onClick: () => setOpen(!open), onKeyDown: (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setOpen(!open);
                    }
                }, role: "button", tabIndex: 0, "aria-expanded": open, "aria-haspopup": "dialog", "aria-controls": open ? `popover-${triggerId}` : undefined, children: trigger }), open && (_jsx("div", { className: "cn-popover-content", id: `popover-${triggerId}`, role: "dialog", children: children }))] }));
};
Popover.displayName = 'Popover';
export default Popover;
//# sourceMappingURL=Popover.js.map