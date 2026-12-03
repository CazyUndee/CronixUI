import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from 'react';
export const FileUpload = ({ accept, multiple = false, onFiles, className = '', ...props }) => {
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
    return (_jsxs("div", { className: `cn-fileupload ${isDragging ? 'cn-fileupload-dragging' : ''} ${className}`.trim(), onDragOver: (e) => { e.preventDefault(); setIsDragging(true); }, onDragLeave: () => setIsDragging(false), onDrop: handleDrop, onClick: () => inputRef.current?.click(), onKeyDown: (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                inputRef.current?.click();
            }
        }, role: "button", tabIndex: 0, "aria-label": "File upload area", ...props, children: [_jsxs("div", { className: "cn-fileupload-content", children: [_jsx("div", { className: "cn-fileupload-icon", children: "\uD83D\uDCC1" }), _jsx("div", { className: "cn-fileupload-text", children: "Drag & drop files here or click to browse" })] }), _jsx("input", { ref: inputRef, type: "file", accept: accept, multiple: multiple, className: "cn-fileupload-input", onChange: (e) => handleFiles(e.target.files), tabIndex: -1, "aria-hidden": "true" })] }));
};
FileUpload.displayName = 'FileUpload';
export default FileUpload;
//# sourceMappingURL=FileUpload.js.map