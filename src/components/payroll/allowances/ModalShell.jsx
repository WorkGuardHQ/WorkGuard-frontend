// src/components/payroll/allowances/ModalShell.jsx
import { useEffect } from 'react';

export default function ModalShell({ title, icon = 'fa-wallet', onClose, children, footer, size = 'lg' }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal show d-block" style={{ background: 'rgba(15,23,42,.5)' }} role="dialog" aria-modal="true">
      <div className={`modal-dialog modal-${size} modal-dialog-scrollable`}>
        <div className="modal-content border-0 shadow">
          <div className="modal-header">
            <h6 className="modal-title fw-bold">
              <i className={`fas ${icon} me-2 text-primary`} />{title}
            </h6>
            <button type="button" className="btn-close" onClick={onClose} aria-label="Close" />
          </div>
          <div className="modal-body">{children}</div>
          {footer && <div className="modal-footer">{footer}</div>}
        </div>
      </div>
    </div>
  );
}