import * as React from 'react';
export interface NotificationProps {
    isOpen: boolean;
    onClose: () => void;
    variant?: 'info' | 'success' | 'warning' | 'error';
    title?: string;
    message: string;
    duration?: number;
}
export declare const Notification: React.FC<NotificationProps>;
export default Notification;
//# sourceMappingURL=Notification.d.ts.map