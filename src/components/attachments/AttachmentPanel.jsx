import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Toast from '../ui/Toast';
import { isGlobalAdmin } from '../../helpers/auth';
import { formatDisplayDate } from '../../helpers/timezone';
import {
  listAttachments, uploadAttachment, getAttachmentUrl,
  deleteAttachment, keepAttachment, holdAttachment,
} from '../../services/attachment.api';

export const CATEGORY_META = {
  contract:      { icon: 'fa-file-signature', label: 'Contract' },
  national_id:   { icon: 'fa-id-card',        label: 'National ID (photo)' },
  certificate:   { icon: 'fa-certificate',    label: 'Certificate' },
  other:         { icon: 'fa-paperclip',      label: 'Other document' },
  leave_proof:   { icon: 'fa-notes-medical',  label: 'Leave proof' },
  advance_proof: { icon: 'fa-hand-holding-usd', label: 'Advance proof' },
  payment_proof: { icon: 'fa-receipt',        label: 'Payment proof' },
  payroll_run_proof: { icon: 'fa-receipt', label: 'Employee payment proof' },
};
export const USER_DOC_CATEGORIES = ['contract', 'national_id', 'certificate', 'other'];

const fmtSize = (b = 0) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
const fileIcon = (m) => (m === 'application/pdf' ? 'fa-file-pdf text-danger' : 'fa-file-image text-primary');

export default function AttachmentPanel({
  subjectType, subjectId, categories, title, hint, onChange,
  tz = Intl.DateTimeFormat().resolvedOptions().timeZone,
}) {
  const { t } = useTranslation('Attachments');
  const isGlobal = isGlobalAdmin();
  const fileRef = useRef(null);

  const [items, setItems]       = useState([]);
  const [canUpload, setCanUp]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [hidden, setHidden]     = useState(false);
  const [category, setCategory] = useState(categories[0]);
  const [note, setNote]         = useState('');
  const [stage, setStage]       = useState(null);     // preparing | uploading | confirming
  const [toast, setToast]       = useState(null);
  const [confirm, setConfirm]   = useState(null);

  const catLabel = (c) => t(`attachments.categories.${c}`, { defaultValue: CATEGORY_META[c].label });

  const load = useCallback(async () => {
    if (!subjectId) return;
    try {
      const res = await listAttachments({
        subjectType, subjectId,
        category: categories.length === 1 ? categories[0] : undefined,
      });
      setItems((res.data || []).filter((a) => categories.includes(a.category)));
      setCanUp((res.canUpload || []).filter((c) => categories.includes(c)));
      setHidden(false);
    } catch (e) {
      if ([403, 404].includes(e.response?.status)) setHidden(true);   // مفيش صلاحية: الكارد مايظهرش
      else setToast({ type: 'error', message: e.response?.data?.message || t('attachments.loadError', { defaultValue: 'Failed to load documents' }) });
    } finally { setLoading(false); }
  }, [subjectType, subjectId, categories.join(',')]); // eslint-disable-line

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (canUpload.length && !canUpload.includes(category)) setCategory(canUpload[0]); }, [canUpload]); // eslint-disable-line

  const errMsg = (e) => {
    if (e.code === 'UNSUPPORTED_TYPE') return t('attachments.unsupported', { defaultValue: 'Only PDF, JPG, PNG or WebP files are allowed' });
    if (e.code === 'PUT_FAILED')       return t('attachments.putFailed', { defaultValue: 'Upload failed. Please try again.' });
    return e.response?.data?.message || e.message || t('attachments.uploadError', { defaultValue: 'Upload failed' });
  };

  const onPick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      await uploadAttachment({ file, category, subjectId, note: note.trim() || undefined, onStage: setStage });
      setNote('');
      await load();
      onChange?.();
      setToast({ type: 'success', message: t('attachments.uploaded', { defaultValue: 'File uploaded' }) });
    } catch (err) {
      setToast({ type: 'error', message: errMsg(err) });
    } finally { setStage(null); }
  };

  const view = async (a, download = false) => {
    const w = download ? null : window.open('', '_blank');   // نفتح التاب فورًا عشان الـ popup blocker
    try {
      const { url } = await getAttachmentUrl(a.id, !download);
      if (download) window.location.assign(url);
      else if (w) { w.opener = null; w.location.href = url; }
    } catch (err) {
      w?.close();
      setToast({ type: 'error', message: err.response?.data?.message || 'Failed' });
    }
  };

  const act = (fn, okMsg) => async () => {
    try { await fn(); await load(); onChange?.(); setToast({ type: 'success', message: okMsg }); }
    catch (err) { setToast({ type: 'error', message: err.response?.data?.message || 'Failed' }); }
  };

  if (hidden) return null;
  const busy = !!stage;

  return (
    <div className="card mb-4 border-0 shadow-sm attachment-panel">
      <div className="card-header bg-white border-0 py-3 d-flex align-items-center justify-content-between flex-wrap gap-2">
        <h5 className="mb-0 fw-semibold">
          <i className="fas fa-folder-open me-2 text-primary" />
          {title || t('attachments.title', { defaultValue: 'Documents' })}
          <span className="badge bg-light text-dark border ms-2" style={{ fontSize: 11 }}>{items.length}</span>
        </h5>
        <span className="badge bg-secondary bg-opacity-10 text-secondary border">
          {t('attachments.optional', { defaultValue: 'Optional' })}
        </span>
      </div>

      <div className="card-body pt-0">
        {hint && <div className="text-muted small mb-3">{hint}</div>}

        {/* Upload */}
        {canUpload.length > 0 && (
          <div className="row g-2 align-items-end mb-3">
            {canUpload.length > 1 && (
              <div className="col-12 col-md-3">
                <label className="form-label small fw-semibold mb-1">{t('attachments.type', { defaultValue: 'Type' })}</label>
                <select className="form-select form-select-sm" value={category} disabled={busy}
                  onChange={(e) => setCategory(e.target.value)}>
                  {canUpload.map((c) => <option key={c} value={c}>{catLabel(c)}</option>)}
                </select>
              </div>
            )}
            <div className="col-12 col-md">
              <label className="form-label small fw-semibold mb-1">{t('attachments.note', { defaultValue: 'Note (optional)' })}</label>
              <input className="form-control form-control-sm" maxLength={300} value={note} disabled={busy}
                onChange={(e) => setNote(e.target.value)} />
            </div>
            <div className="col-12 col-md-auto">
              <input ref={fileRef} type="file" hidden accept="application/pdf,image/jpeg,image/png,image/webp,image/*" onChange={onPick} />
              <button className="btn btn-primary btn-sm w-100" disabled={busy} onClick={() => fileRef.current?.click()}>
                {busy
                  ? <><span className="spinner-border spinner-border-sm me-1" />{t(`attachments.stage.${stage}`, { defaultValue: `${stage}…` })}</>
                  : <><i className="fas fa-upload me-1" />{t('attachments.upload', { defaultValue: 'Upload file' })}</>}
              </button>
            </div>
            <div className="col-12 text-muted" style={{ fontSize: 11 }}>
              {t('attachments.formats', { defaultValue: 'PDF, JPG, PNG, WebP. Images are compressed automatically.' })}
            </div>
          </div>
        )}

        {/* List */}
        {loading ? (
          <div className="text-center py-3"><span className="spinner-border spinner-border-sm text-secondary" /></div>
        ) : items.length === 0 ? (
          <div className="text-center text-muted py-4">
            <i className="fas fa-inbox fa-2x mb-2 d-block opacity-25" />
            {t('attachments.empty', { defaultValue: 'No documents yet' })}
          </div>
        ) : (
          <ul className="list-group list-group-flush">
            {items.map((a) => (
              <li key={a.id} className="list-group-item px-0 d-flex flex-wrap align-items-center gap-2">
                <i className={`fas ${fileIcon(a.mimeType)} fa-lg`} style={{ width: 24 }} />
                <div className="flex-grow-1" style={{ minWidth: 180 }}>
                  <div className="fw-semibold small text-break">{a.originalName}</div>
                  <div className="text-muted" style={{ fontSize: 11 }}>
                    <i className={`fas ${CATEGORY_META[a.category]?.icon} me-1`} />{catLabel(a.category)}
                    {' · '}{fmtSize(a.size)}
                    {' · '}{formatDisplayDate(a.createdAt, tz)}
                    {a.uploadedByName && <> · {a.uploadedByName}</>}
                  </div>
                  {a.note && <div className="small fst-italic text-muted">{a.note}</div>}
                  <div className="d-flex gap-1 flex-wrap mt-1">
                    {a.legalHold && <span className="badge bg-dark"><i className="fas fa-lock me-1" />{t('attachments.legalHold', { defaultValue: 'Legal hold' })}</span>}
                    {a.status === 'pending_delete' && (
                      <span className="badge bg-warning text-dark">
                        <i className="fas fa-hourglass-half me-1" />
                        {t('attachments.deletesOn', { defaultValue: 'Deletes on' })} {formatDisplayDate(a.deleteAt, tz)}
                      </span>
                    )}
                    {a.status === 'active' && a.expiresAt && !a.legalHold && (
                      <span className="badge bg-light text-muted border">
                        {t('attachments.expires', { defaultValue: 'Expires' })} {formatDisplayDate(a.expiresAt, tz)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="btn-group btn-group-sm">
                  <button className="btn btn-outline-primary" title={t('attachments.view', { defaultValue: 'View' })} onClick={() => view(a)}><i className="fas fa-eye" /></button>
                  <button className="btn btn-outline-secondary" title={t('attachments.download', { defaultValue: 'Download' })} onClick={() => view(a, true)}><i className="fas fa-download" /></button>
                  {isGlobal && (a.status === 'pending_delete' || a.expiresAt) && (
                    <button className="btn btn-outline-success" title={t('attachments.keep', { defaultValue: 'Keep permanently' })}
                      onClick={act(() => keepAttachment(a.id), t('attachments.kept', { defaultValue: 'File will be kept permanently' }))}>
                      <i className="fas fa-infinity" />
                    </button>
                  )}
                  {isGlobal && (
                    <button className={`btn ${a.legalHold ? 'btn-dark' : 'btn-outline-dark'}`} title={t('attachments.legalHold', { defaultValue: 'Legal hold' })}
                      onClick={act(() => holdAttachment(a.id, !a.legalHold), t('attachments.holdUpdated', { defaultValue: 'Legal hold updated' }))}>
                      <i className="fas fa-lock" />
                    </button>
                  )}
                  {!a.legalHold && (
                    <button className="btn btn-outline-danger" title={t('common.delete', { defaultValue: 'Delete' })}
                      onClick={() => setConfirm({
                        message: t('attachments.confirmDelete', { defaultValue: 'Delete this file permanently? This cannot be undone.' }),
                        action: act(() => deleteAttachment(a.id), t('attachments.deleted', { defaultValue: 'File deleted' })),
                      })}>
                      <i className="fas fa-trash" />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {confirm && (
        <Toast show type="warning" message={confirm.message}
          confirmText={t('common.confirm', { defaultValue: 'Confirm' })} cancelText={t('common.cancel', { defaultValue: 'Cancel' })}
          onConfirm={async () => { await confirm.action(); setConfirm(null); }} onClose={() => setConfirm(null)} />
      )}
      {toast && <Toast show type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
    </div>
  );
}