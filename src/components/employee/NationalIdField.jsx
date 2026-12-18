import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { revealNationalId } from '../../services/user.api';

const NID_RE = /^[A-Za-z0-9\s-]{5,30}$/;

/**
 * onChange(undefined) = بدون تغيير | onChange('123…') = قيمة جديدة | onChange(null) = مسح
 * لا نخزّن القيمة الحقيقية أبدًا إلا في state مؤقت (إدخال أو كشف 15 ثانية).
 */
export default function NationalIdField({ userId, masked, onChange, canReveal = false, disabled }) {
  const { t } = useTranslation('Attachments');
  const [editing, setEditing]   = useState(!masked);
  const [removed, setRemoved]   = useState(false);
  const [value, setValue]       = useState('');
  const [revealed, setRevealed] = useState(null);
  const [busy, setBusy]         = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const invalid = value !== '' && !NID_RE.test(value);

  const reveal = async () => {
    try {
      setBusy(true);
      const r = await revealNationalId(userId);
      setRevealed(r.value);
      timer.current = setTimeout(() => setRevealed(null), 15000);
    } catch { setRevealed(null); } finally { setBusy(false); }
  };

  const input = (v) => {
    setValue(v);
    onChange(v.trim() === '' ? undefined : NID_RE.test(v) ? v : undefined);
  };

  return (
    <div>
      <label className="form-label fw-semibold">
        <i className="fas fa-id-card me-1 text-primary" />
        {t('nationalId.label', { defaultValue: 'National ID number' })}
        <span className="badge bg-secondary bg-opacity-10 text-secondary border ms-2" style={{ fontSize: 10 }}>
          {t('attachments.optional', { defaultValue: 'Optional' })}
        </span>
        <span className="badge bg-success bg-opacity-10 text-success border ms-1" style={{ fontSize: 10 }}>
          <i className="fas fa-lock me-1" />{t('nationalId.encrypted', { defaultValue: 'Encrypted' })}
        </span>
      </label>

      {masked && !editing && !removed && (
        <div className="d-flex flex-wrap align-items-center gap-2">
          <code className="px-2 py-1 bg-light border rounded">{revealed || masked}</code>
          {canReveal && !revealed && (
            <button type="button" className="btn btn-sm btn-outline-secondary" disabled={busy} onClick={reveal}>
              <i className="fas fa-eye me-1" />{t('nationalId.reveal', { defaultValue: 'Reveal (logged)' })}
            </button>
          )}
          {revealed && (
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setRevealed(null)}>
              <i className="fas fa-eye-slash me-1" />{t('nationalId.hide', { defaultValue: 'Hide' })}
            </button>
          )}
          <button type="button" className="btn btn-sm btn-outline-primary" disabled={disabled} onClick={() => { setRevealed(null); setEditing(true); }}>
            {t('nationalId.change', { defaultValue: 'Change' })}
          </button>
          <button type="button" className="btn btn-sm btn-outline-danger" disabled={disabled} onClick={() => { setRemoved(true); onChange(null); }}>
            {t('nationalId.remove', { defaultValue: 'Remove' })}
          </button>
        </div>
      )}

      {removed && (
        <div className="alert alert-warning py-2 small mb-0">
          {t('nationalId.willRemove', { defaultValue: 'The ID number will be removed when you save.' })}
          <button type="button" className="btn btn-link btn-sm p-0 ms-2" onClick={() => { setRemoved(false); onChange(undefined); }}>
            {t('common.undo', { defaultValue: 'Undo' })}
          </button>
        </div>
      )}

      {editing && !removed && (
        <>
          <div className="input-group">
            <input type="text" className={`form-control ${invalid ? 'is-invalid' : ''}`} autoComplete="off" spellCheck={false}
              maxLength={30} value={value} disabled={disabled} onChange={(e) => input(e.target.value)} />
            {masked && (
              <button type="button" className="btn btn-outline-secondary"
                onClick={() => { setEditing(false); setValue(''); onChange(undefined); }}>
                {t('common.cancel', { defaultValue: 'Cancel' })}
              </button>
            )}
            {invalid && <div className="invalid-feedback">{t('nationalId.invalid', { defaultValue: '5–30 letters or digits' })}</div>}
          </div>
          <div className="form-text">
            {t('nationalId.hint', { defaultValue: 'Stored encrypted. Never shown in exports, imports or reports.' })}
          </div>
        </>
      )}
    </div>
  );
}