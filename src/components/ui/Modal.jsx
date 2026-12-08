import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import useLockBodyScroll from '../../hooks/useLockBodyScroll';

/**
 * Accessible modal shell: portal, backdrop click + Escape to close, scroll lock,
 * focus moved into the dialog and restored on close.
 */
export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-lg',
  bodyClassName = 'p-6',
  hideHeader = false,
  labelledBy,
}) {
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useLockBodyScroll(open);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.activeElement;
    dialogRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCloseRef.current?.();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (prev && typeof prev.focus === 'function') prev.focus();
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9998] flex items-end sm:items-center justify-center sm:p-4">
      <div className="absolute inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy || (title ? 'modal-title' : undefined)}
        tabIndex={-1}
        className={`relative w-full ${maxWidth} max-h-[92vh] sm:max-h-[90vh] flex flex-col bg-surface border border-line rounded-t-2xl sm:rounded-2xl shadow-pop animate-slide-up outline-none overflow-hidden`}
      >
        {!hideHeader && (
          <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-line flex-shrink-0">
            <div className="min-w-0">
              {title && (
                <h2 id="modal-title" className="text-lg font-semibold text-fg">
                  {title}
                </h2>
              )}
              {subtitle && <p className="text-sm text-muted mt-0.5">{subtitle}</p>}
            </div>
            <button onClick={onClose} className="icon-btn -mr-2" aria-label="Close">
              <X size={20} />
            </button>
          </div>
        )}
        <div className={`overflow-y-auto ${bodyClassName}`}>{children}</div>
      </div>
    </div>,
    document.body
  );
}
