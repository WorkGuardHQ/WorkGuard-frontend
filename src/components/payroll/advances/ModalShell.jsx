// src/components/payroll/advances/ModalShell.jsx
import { useEffect } from 'react';

/**
 * Shared modal chrome: overlay, header, Escape / backdrop close (blocked while busy),
 * scrollable body and an optional footer.
 */
export default function ModalShell({
  title,
  icon = 'fa-hand-holding-usd',
  size = 'lg',
  busy = false,
  onClose,
  footer,
  children,
}) {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !busy) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, busy]);

  return (
    <div
      className="modal show d-block"
      style={{ background: 'rgba(0,0,0,.45)' }}
      role="dialog"
      aria-modal="true"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <div className={`modal-dialog modal-${size} modal-dialog-scrollable`}>
        <div className="modal-content border-0 shadow">
          <div className="modal-header">
            <h5 className="modal-title">
              <i className={`fas ${icon} me-2 text-primary`} />
              {title}
            </h5>
            <button
              type="button"
              className="btn-close"
              aria-label="Close"
              disabled={busy}
              onClick={onClose}
            />
          </div>

          <div className="modal-body">{children}</div>

          {footer && <div className="modal-footer">{footer}</div>}
        </div>
      </div>
    </div>
  );
}