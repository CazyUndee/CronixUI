import * as React from 'react';
export type ModalSize = 'sm' | 'md' | 'lg' | 'xl';
export interface ModalProps extends React.HTMLAttributes<HTMLDivElement> {
    isOpen?: boolean;
    onClose?: () => void;
    size?: ModalSize;
}
export interface ModalHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
    onClose?: () => void;
}
export interface ModalBodyProps extends React.HTMLAttributes<HTMLDivElement> {
}
export interface ModalFooterProps extends React.HTMLAttributes<HTMLDivElement> {
}
export declare const Modal: React.FC<ModalProps> & {
    Header: React.FC<ModalHeaderProps>;
    Body: React.FC<ModalBodyProps>;
    Footer: React.FC<ModalFooterProps>;
};
export default Modal;
//# sourceMappingURL=Modal.d.ts.map