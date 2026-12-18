import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Toast from '../ui/Toast';
import { CATEGORY_META } from '../attachments/AttachmentPanel';
import { getStorageSettings, updateRetention } from '../../services/attachment.api';

const mb = (b) => `${(b / 1048576).toFixed(b >= 10485760 ? 0 : 1)} MB`;

export default function StorageRetentionSettings() {
  const { t } = useTranslation('Attachments');
  const [data, setData]   = useState(null);
  const [draft, setDraft] = useState({});
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const load = async () => {
    const d = await getStorageSettings();
    setData(d);
    setDraft(Object.fromEntries(Object.entries(d.retention).map(([k, v]) => [k, v.months])));
  };
  useEffect(() => { load().catch(() => setToast({ type: 'error', message: 'Failed to load storage settings' })); }, []);

  if (!data) return null;
  const dirty = Object.keys(draft).filter((k) => draft[k] !== data.retention[k].months);
  const u = data.usage;

  const save = async () => {
    const bad = dirty.find((k) => draft[k] !== null && !(Number.isInteger(draft[k]) && draft[k] >= 1 && draft[k] <= 600));
    if (bad) return setToast({ type: 'error', message: '1–600 months, or Permanent' });
    try {
      setSaving(true);
      await updateRetention(Object.fromEntries(dirty.map((k) => [k, { months: draft[k] }])));
      await load();
      setToast({ type: 'success', message: t('settings.saved', { defaultValue: 'Settings saved' }) });
    } catch (e) { setToast({ type: 'error', message: e.response?.data?.message || 'Failed' }); }
    finally { setSaving(false); }
  };

  return (
    <div className="card mb-4 border-0 shadow-sm">
      <div className="card-header bg-white border-0 py-3">
        <h5 className="mb-0 fw-semibold"><i className="fas fa-database me-2 text-primary" />{t('settings.title', { defaultValue: 'Document storage & retention' })}</h5>
      </div>
      <div className="card-body pt-0">
        {u && (
          <div className="mb-4">
            <div className="d-flex justify-content-between small mb-1">
              <span>{t('settings.usage', { defaultValue: 'Storage used' })}: <strong>{mb(u.usedBytes)}</strong> / {mb(u.quotaBytes)} · {u.fileCount} {t('settings.files', { defaultValue: 'files' })}</span>
              <span>{u.percent}%</span>
            </div>
            <div className="progress" style={{ height: 8 }}>
              <div className={`progress-bar ${u.percent >= 90 ? 'bg-danger' : u.percent >= 80 ? 'bg-warning' : 'bg-success'}`} style={{ width: `${u.percent}%` }} />
            </div>
            {u.percent >= 80 && <div className="text-warning small mt-1"><i className="fas fa-exclamation-triangle me-1" />{t('settings.nearFull', { defaultValue: 'Storage is almost full' })}</div>}
          </div>
        )}

        <div className="fw-semibold small mb-2">{t('settings.retention', { defaultValue: 'Retention period (months)' })}</div>
        <div className="table-responsive">
          <table className="table table-sm align-middle">
            <tbody>
              {Object.entries(data.retention).map(([cat, v]) => (
                <tr key={cat}>
                  <td style={{ width: '40%' }}>
                    <i className={`fas ${CATEGORY_META[cat].icon} me-2 text-muted`} />
                    {t(`attachments.categories.${cat}`, { defaultValue: CATEGORY_META[cat].label })}
                    <div className="text-muted" style={{ fontSize: 11 }}>{t(`settings.${v.mode}`, { defaultValue: v.mode })}</div>
                  </td>
                  <td style={{ width: 120 }}>
                    <input type="number" min={1} max={600} className="form-control form-control-sm"
                      disabled={draft[cat] === null} value={draft[cat] ?? ''}
                      onChange={(e) => setDraft((d) => ({ ...d, [cat]: e.target.value === '' ? '' : Number(e.target.value) }))} />
                  </td>
                  <td>
                    <div className="form-check mb-0">
                      <input id={`perm-${cat}`} type="checkbox" className="form-check-input" checked={draft[cat] === null}
                        onChange={(e) => setDraft((d) => ({ ...d, [cat]: e.target.checked ? null : (v.default ?? 24) }))} />
                      <label htmlFor={`perm-${cat}`} className="form-check-label small">{t('settings.permanent', { defaultValue: 'Permanent' })}</label>
                    </div>
                  </td>
                  <td className="text-muted small">{t('settings.default', { defaultValue: 'Default' })}: {v.default ?? '∞'}</td>
                  <td>
                    {draft[cat] !== v.default && (
                      <button className="btn btn-link btn-sm p-0" onClick={() => setDraft((d) => ({ ...d, [cat]: v.default }))}>{t('settings.reset', { defaultValue: 'Reset' })}</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="alert alert-light border small">{t('settings.note')}</div>
        <button className="btn btn-primary btn-sm" disabled={!dirty.length || saving} onClick={save}>
          {saving ? <span className="spinner-border spinner-border-sm me-1" /> : <i className="fas fa-save me-1" />}
          {t('settings.save', { defaultValue: 'Save' })}
        </button>
      </div>
      {toast && <Toast show type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
    </div>
  );
}