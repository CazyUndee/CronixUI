import { jsx as _jsx } from "react/jsx-runtime";
import * as React from 'react';
export const Nav = Object.assign(({ defaultActive, active: controlledActive, onChange, children, className = '', ...props }) => {
    const [internalActive, setInternalActive] = React.useState(defaultActive);
    const activeItem = controlledActive !== undefined ? controlledActive : internalActive;
    const handleClick = (id) => {
        if (onChange) {
            onChange(id);
        }
        else {
            setInternalActive(id);
        }
    };
    return (_jsx("nav", { className: `cn-nav ${className}`.trim(), ...props, children: React.Children.map(children, (child) => {
            if (React.isValidElement(child)) {
                const isActive = child.props.active !== undefined ? child.props.active : child.props.id === activeItem;
                return React.cloneElement(child, {
                    active: isActive,
                    onClick: () => handleClick(child.props.id),
                });
            }
            return child;
        }) }));
}, {
    Item: ({ children, active = false, onClick, className = '', ...props }) => (_jsx("div", { className: `cn-nav-item ${active ? 'cn-nav-active' : ''} ${className}`.trim(), onClick: onClick, role: "tab", "aria-selected": active, tabIndex: 0, ...props, children: children })),
});
Nav.displayName = 'Nav';
Nav.Item.displayName = 'NavItem';
export default Nav;
//# sourceMappingURL=Nav.js.map