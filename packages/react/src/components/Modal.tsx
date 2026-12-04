import * as React from 'react';
import { acquireScrollLock, releaseScrollLock } from './scrollLock';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl';

export interface ModalProps extends React.HTMLAttributes<HTMLDivElement> {
  isOpen?: boolean;
  onClose?: () => void;
  size?: ModalSize;
}

export interface ModalHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  onClose?: () => void;
}

export interface ModalBodyProps extends React.HTMLAttributes<HTMLDivElement> {}

export interface ModalFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

export const Modal: React.FC<ModalProps> & {
  Header: React.FC<ModalHeaderProps>;
  Body: React.FC<ModalBodyProps>;
  Footer: React.FC<ModalFooterProps>;
} = Object.assign(
  ({ isOpen = false, onClose, size = 'md', children, className = '', ...props }: ModalProps) => {
    const modalRef = React.useRef<HTMLDivElement>(null);
    const previousFocusRef = React.useRef<HTMLElement | null>(null);
    // Keep the latest onClose in a ref so the document keydown listener can
    // call it WITHOUT being an effect dependency — otherwise every render
    // with a fresh inline handler tears down and re-runs the whole effect,
    // briefly releasing the scroll lock and re-grabbing focus mid-interaction.
    const onCloseRef = React.useRef(onClose);
    React.useLayoutEffect(() => {
      onCloseRef.current = onClose;
    });

    React.useEffect(() => {
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && onCloseRef.current) {
          onCloseRef.current();
        }
      };

      if (isOpen) {
        previousFocusRef.current = document.activeElement as HTMLElement;
        document.addEventListener('keydown', handleEscape);
        acquireScrollLock();

        // Focus the first focusable element in the modal
        requestAnimationFrame(() => {
          if (modalRef.current) {
            const focusable = modalRef.current.querySelector<HTMLElement>(
              'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            );
            focusable?.focus();
          }
        });
      }

      return () => {
        document.removeEventListener('keydown', handleEscape);
        releaseScrollLock();
        // Restore focus when modal closes or unmounts
        previousFocusRef.current?.focus();
      };
    }, [isOpen]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key !== 'Tab' || !modalRef.current) return;

      const focusableElements = modalRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement?.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement?.focus();
        }
      }
    };

    if (!isOpen) return null;

    const sizeClass = size !== 'md' ? `cn-modal-${size}` : '';

    return (
      <div
        className={`cn-modal-backdrop cn-modal-open ${className}`.trim()}
        onClick={(e) => e.target === e.currentTarget && onClose?.()}
        role="dialog"
        aria-modal="true"
        onKeyDown={handleKeyDown}
        {...props}
      >
        <div className={`cn-modal ${sizeClass}`.trim()} ref={modalRef}>
          {children}
        </div>
      </div>
    );
  },
  {
    Header: ({ children, onClose, className = '', ...props }: ModalHeaderProps) => (
      <div className={`cn-modal-header ${className}`.trim()} {...props}>
        <div className="cn-modal-title">{children}</div>
        {onClose && (
          <button className="cn-modal-close" onClick={onClose} aria-label="Close">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>
    ),
    Body: ({ children, className = '', ...props }: ModalBodyProps) => (
      <div className={`cn-modal-body ${className}`.trim()} {...props}>{children}</div>
    ),
    Footer: ({ children, className = '', ...props }: ModalFooterProps) => (
      <div className={`cn-modal-footer ${className}`.trim()} {...props}>{children}</div>
    ),
  }
);

Modal.displayName = 'Modal';
Modal.Header.displayName = 'Modal.Header';
Modal.Body.displayName = 'Modal.Body';
Modal.Footer.displayName = 'Modal.Footer';

export default Modal;
