import * as React from 'react';
export interface FileInputProps {
    onFileSelect?: (file: File | File[]) => void;
    accept?: string;
    multiple?: boolean;
    label?: string;
    className?: string;
}
export declare const FileInput: React.FC<FileInputProps>;
export default FileInput;
//# sourceMappingURL=FileInput.d.ts.map