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
exports.FileInput = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const FileInput = ({ onFileSelect, accept, multiple = false, label = 'Drag and drop files here, or click to browse', className = '', }) => {
    const [fileName, setFileName] = React.useState('');
    const [isDragging, setIsDragging] = React.useState(false);
    const inputRef = React.useRef(null);
    const processFiles = React.useCallback((files) => {
        if (files.length > 0) {
            setFileName(files.map(f => f.name).join(', '));
            onFileSelect?.(multiple ? files : files[0]);
        }
    }, [multiple, onFileSelect]);
    const handleChange = (e) => {
        const files = Array.from(e.target.files || []);
        processFiles(files);
    };
    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };
    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };
    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        const files = Array.from(e.dataTransfer.files);
        processFiles(files);
    };
    return ((0, jsx_runtime_1.jsx)("div", { className: `cn-file-input ${fileName ? 'cn-file-input-has-file' : ''} ${isDragging ? 'cn-file-input-dragging' : ''} ${className}`.trim(), children: (0, jsx_runtime_1.jsxs)("label", { className: "cn-file-input-label", onDragOver: handleDragOver, onDragLeave: handleDragLeave, onDrop: handleDrop, children: [(0, jsx_runtime_1.jsx)("input", { ref: inputRef, type: "file", accept: accept, multiple: multiple, onChange: handleChange, "aria-label": label, tabIndex: -1 }), (0, jsx_runtime_1.jsx)("div", { className: "cn-file-input-icon", children: (0, jsx_runtime_1.jsxs)("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.5", children: [(0, jsx_runtime_1.jsx)("path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }), (0, jsx_runtime_1.jsx)("polyline", { points: "17 8 12 3 7 8" }), (0, jsx_runtime_1.jsx)("line", { x1: "12", y1: "3", x2: "12", y2: "15" })] }) }), (0, jsx_runtime_1.jsx)("div", { className: "cn-file-input-text", children: fileName ? (0, jsx_runtime_1.jsx)("span", { children: fileName }) : label })] }) }));
};
exports.FileInput = FileInput;
exports.FileInput.displayName = 'FileInput';
exports.default = exports.FileInput;
//# sourceMappingURL=FileInput.js.map