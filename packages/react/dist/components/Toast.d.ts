import * as React from 'react';
export type ToastType = 'success' | 'error' | 'warning' | 'info';
export interface ToastOptions {
    id?: number;
    title?: string;
    message: string;
    type?: ToastType;
    duration?: number;
    closable?: boolean;
}
export interface ToastProps {
    toasts: ToastOptions[];
    onRemove: (id: number) => void;
}
export interface UseToastReturn {
    toasts: ToastOptions[];
    toast: {
        success: (message: string, title?: string) => number;
        error: (message: string, title?: string) => number;
        warning: (message: string, title?: string) => number;
        info: (message: string, title?: string) => number;
        show: (options: ToastOptions) => number;
        remove: (id: number) => void;
    };
    removeToast: (id: number) => void;
}
export declare const Toast: React.FC<ToastProps>;
export declare function useToast(): UseToastReturn;
export default Toast;
export interface ToastContextValue {
    toasts: ToastOptions[];
    toast: UseToastReturn['toast'];
    removeToast: (id: number) => void;
    /** Max simultaneously visible toasts (default 4; oldest culled instantly). */
    maxVisible?: number;
}
export interface CronixUIToastProviderProps {
    /** Max simultaneously visible toasts (default 4, matching vanilla core). */
    maxVisible?: number;
    children: React.ReactNode;
}
export declare const CronixUIToastProvider: React.FC<CronixUIToastProviderProps>;
/** useToast resolution order: app context first (single surface), then
 *  the local per-component queue (backwards-compatible standalone use). */
export declare function useAppToast(): ToastContextValue;
//# sourceMappingURL=Toast.d.ts.map