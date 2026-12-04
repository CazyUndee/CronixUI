import { jsx as _jsx } from "react/jsx-runtime";
export const Card = Object.assign(({ children, clickable = false, className = '', ...props }) => {
    return (_jsx("div", { className: `cn-card ${clickable ? 'cn-card-clickable' : ''} ${className}`.trim(), ...props, children: children }));
}, {
    Header: ({ children, className = '', ...props }) => (_jsx("div", { className: `cn-card-header ${className}`.trim(), ...props, children: children })),
    Body: ({ children, className = '', ...props }) => (_jsx("div", { className: `cn-card-body ${className}`.trim(), ...props, children: children })),
    Footer: ({ children, className = '', ...props }) => (_jsx("div", { className: `cn-card-footer ${className}`.trim(), ...props, children: children })),
    Icon: ({ children, className = '', ...props }) => (_jsx("div", { className: `cn-card-icon ${className}`.trim(), ...props, children: children })),
    Title: ({ children, className = '', ...props }) => (_jsx("div", { className: `cn-card-title ${className}`.trim(), ...props, children: children })),
    Subtitle: ({ children, className = '', ...props }) => (_jsx("div", { className: `cn-card-subtitle ${className}`.trim(), ...props, children: children })),
});
Card.displayName = 'Card';
Card.Header.displayName = 'Card.Header';
Card.Body.displayName = 'Card.Body';
Card.Footer.displayName = 'Card.Footer';
Card.Icon.displayName = 'Card.Icon';
Card.Title.displayName = 'Card.Title';
Card.Subtitle.displayName = 'Card.Subtitle';
export default Card;
//# sourceMappingURL=Card.js.map