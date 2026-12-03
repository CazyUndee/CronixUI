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
exports.Nav = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
exports.Nav = Object.assign(({ defaultActive, active: controlledActive, onChange, children, className = '', ...props }) => {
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
    return ((0, jsx_runtime_1.jsx)("nav", { className: `cn-nav ${className}`.trim(), ...props, children: React.Children.map(children, (child) => {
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
    Item: ({ children, active = false, onClick, className = '', ...props }) => ((0, jsx_runtime_1.jsx)("div", { className: `cn-nav-item ${active ? 'cn-nav-active' : ''} ${className}`.trim(), onClick: onClick, role: "tab", "aria-selected": active, tabIndex: 0, ...props, children: children })),
});
exports.Nav.displayName = 'Nav';
exports.Nav.Item.displayName = 'NavItem';
exports.default = exports.Nav;
//# sourceMappingURL=Nav.js.map