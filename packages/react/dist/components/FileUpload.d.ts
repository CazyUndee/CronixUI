import * as React from 'react';
export interface FileUploadProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
    accept?: string;
    multiple?: boolean;
    onFiles?: (files: File[]) => void;
}
export declare const FileUpload: React.FC<FileUploadProps>;
export default FileUpload;
//# sourceMappingURL=FileUpload.d.ts.map