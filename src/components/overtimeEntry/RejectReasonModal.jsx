import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function RejectReasonModal({ show, count = 1, loading, onClose, onSubmit }) {
  const { t } = useTranslation('overtimeEntry');
  const [reason, setReason] = useState('');
  const [error, setError]   = useState('');

  useEffect(() => { if (show) { setReason(''); setError(''); } }, [show]);

  if (!show) return null;

  const submit = (e) => {
    e.preventDefault();
    if (!reason.trim()) { setError(t('overtimeEntry.rejectReasonRequired')); return; }
    onSubmit(reason.trim());
  };

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <form className="modal-content" onSubmit={submit} noValidate>
          <div className="modal-header">
            <h5 className="modal-title">
              <i className="fas fa-times-circle me-2 text-danger" />
              {t('overtimeEntry.rejectReasonTitle', { count })}
            </h5>
            <button type="button" className="btn-close" onClick={onClose} disabled={loading} />
          </div>
          <div className="modal-body">
           <label className="form-label small">{t('overtimeEntry.rejectReason')}</label>
<textarea rows="3"
  placeholder={t('overtimeEntry.rejectReasonPlaceholder')}
  className={`form-control ${error ? 'is-invalid' : ''}`}
  value={reason} onChange={e => { setReason(e.target.value); setError(''); }} />
            {error && <div className="invalid-feedback">{error}</div>}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={loading}>
              {t('overtimeEntry.cancel')}
            </button>
            <button type="submit" className="btn btn-danger" disabled={loading}>
              {loading && <span className="spinner-border spinner-border-sm me-2" />}
              {t('overtimeEntry.reject')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}