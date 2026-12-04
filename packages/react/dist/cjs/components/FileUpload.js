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
exports.FileUpload = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const FileUpload = ({ accept, multiple = false, onFiles, className = '', ...props }) => {
    const [isDragging, setIsDragging] = React.useState(false);
    const inputRef = React.useRef(null);
    const handleFiles = (files) => {
        if (files)
            onFiles?.(Array.from(files));
    };
    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFiles(e.dataTransfer.files);
    };
    return ((0, jsx_runtime_1.jsxs)("div", { className: `cn-fileupload ${isDragging ? 'cn-fileupload-dragging' : ''} ${className}`.trim(), onDragOver: (e) => { e.preventDefault(); setIsDragging(true); }, onDragLeave: () => setIsDragging(false), onDrop: handleDrop, onClick: () => inputRef.current?.click(), onKeyDown: (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                inputRef.current?.click();
            }
        }, role: "button", tabIndex: 0, "aria-label": "File upload area", ...props, children: [(0, jsx_runtime_1.jsxs)("div", { className: "cn-fileupload-content", children: [(0, jsx_runtime_1.jsx)("div", { className: "cn-fileupload-icon", children: "\uD83D\uDCC1" }), (0, jsx_runtime_1.jsx)("div", { className: "cn-fileupload-text", children: "Drag & drop files here or click to browse" })] }), (0, jsx_runtime_1.jsx)("input", { ref: inputRef, type: "file", accept: accept, multiple: multiple, className: "cn-fileupload-input", onChange: (e) => handleFiles(e.target.files), tabIndex: -1, "aria-hidden": "true" })] }));
};
exports.FileUpload = FileUpload;
exports.FileUpload.displayName = 'FileUpload';
exports.default = exports.FileUpload;
//# sourceMappingURL=FileUpload.js.map