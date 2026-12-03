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
exports.Breadcrumb = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const safeHref_1 = require("../utils/safeHref");
exports.Breadcrumb = Object.assign(({ children, className = '', ...props }) => {
    const items = React.Children.toArray(children);
    return ((0, jsx_runtime_1.jsx)("nav", { className: `cn-breadcrumb ${className}`.trim(), "aria-label": "Breadcrumb", ...props, children: items.map((child, idx) => ((0, jsx_runtime_1.jsxs)("span", { children: [child, idx < items.length - 1 && ((0, jsx_runtime_1.jsx)("span", { className: "cn-breadcrumb-separator", "aria-hidden": "true", children: "/" }))] }, idx))) }));
}, {
    Item: ({ children, href, active = false, className = '', ...props }) => {
        if (active) {
            return ((0, jsx_runtime_1.jsx)("span", { className: `cn-breadcrumb-current ${className}`.trim(), "aria-current": "page", ...props, children: children }));
        }
        return ((0, jsx_runtime_1.jsx)("a", { href: (0, safeHref_1.safeHref)(href), className: `cn-breadcrumb-item ${className}`.trim(), ...props, children: children }));
    },
});
exports.Breadcrumb.displayName = 'Breadcrumb';
exports.Breadcrumb.Item.displayName = 'BreadcrumbItem';
exports.default = exports.Breadcrumb;
//# sourceMappingURL=Breadcrumb.js.map