import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from 'react';
export const FileInput = ({ onFileSelect, accept, multiple = false, label = 'Drag and drop files here, or click to browse', className = '', }) => {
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
    return (_jsx("div", { className: `cn-file-input ${fileName ? 'cn-file-input-has-file' : ''} ${isDragging ? 'cn-file-input-dragging' : ''} ${className}`.trim(), children: _jsxs("label", { className: "cn-file-input-label", onDragOver: handleDragOver, onDragLeave: handleDragLeave, onDrop: handleDrop, children: [_jsx("input", { ref: inputRef, type: "file", accept: accept, multiple: multiple, onChange: handleChange, "aria-label": label, tabIndex: -1 }), _jsx("div", { className: "cn-file-input-icon", children: _jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.5", children: [_jsx("path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }), _jsx("polyline", { points: "17 8 12 3 7 8" }), _jsx("line", { x1: "12", y1: "3", x2: "12", y2: "15" })] }) }), _jsx("div", { className: "cn-file-input-text", children: fileName ? _jsx("span", { children: fileName }) : label })] }) }));
};
FileInput.displayName = 'FileInput';
export default FileInput;
//# sourceMappingURL=FileInput.js.map