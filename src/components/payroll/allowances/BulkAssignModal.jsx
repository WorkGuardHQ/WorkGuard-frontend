// src/components/payroll/allowances/BulkAssignModal.jsx
// إسناد جماعي: Preview الأول (كام موظف + تعارضات) وبعدين تنفيذ atomic
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { previewBulkAllowance, bulkCreateAllowances } from '../../../services/allowance.api';
import { currentYM, apiError } from '../../../helpers/allowanceHelpers';
import ModalShell from './ModalShell';
import AllowanceTerms from './AllowanceTerms';
import PeriodFields from './PeriodFields';
import UserPicker from './UserPicker';
import { DEFAULT_RULES } from './allowanceUi';

export default function BulkAssignModal({ types, branches, departments, isGlobal, onClose, onDone }) {
  const { t } = useTranslation('Payroll');

  const [form, setForm] = useState({
    typeId: '', mode: 'branch', branchId: '', departmentId: '', role: 'staff', users: [],
    value: '', rules: { ...DEFAULT_RULES }, fromYM: currentYM(), toYM: null, skipConflicts: false,
  });
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const set = (patch) => { setForm((f) => ({ ...f, ...patch })); setPreview(null); };  // أي تغيير يلغي الـ preview القديم

  const buildPayload = () => ({
    typeId: form.typeId,
    targets: {
      userIds: form.mode === 'users' ? form.users.map((u) => u._id) : [],
      branchId: form.mode === 'branch' ? form.branchId : undefined,
      departmentId: form.mode === 'department' ? form.departmentId : undefined,
      role: form.mode === 'role' ? form.role : undefined,
    },
    value: Number(form.value),
    rules: form.rules,
    fromYM: form.fromYM,
    toYM: form.toYM,
    skipConflicts: form.skipConflicts,
  });

  const problem = () => {
    if (!form.typeId) return t('allowance.err.type', 'Choose an allowance type');
    if (form.mode === 'branch' && !form.branchId) return t('allowance.err.target', 'Choose who this applies to');
    if (form.mode === 'department' && !form.departmentId) return t('allowance.err.target', 'Choose who this applies to');
    if (form.mode === 'users' && !form.users.length) return t('allowance.err.target', 'Choose who this applies to');
    const v = Number(form.value);
    if (form.value === '' || !Number.isFinite(v) || v < 0) return t('allowance.err.value', 'Enter a valid amount');
    if (form.rules.calcMethod === 'percent_of_base' && v > 100) return t('allowance.err.percent', 'Percentage cannot exceed 100');
    return null;
  };

  const runPreview = async () => {
    const p = problem();
    if (p) { setError({ message: p }); return; }
    try {
      setBusy(true); setError(null);
      setPreview(await previewBulkAllowance(buildPayload()));
    } catch (err) { setError(apiError(err, t('allowance.err.load', 'Failed to load'))); }
    finally { setBusy(false); }
  };

  const execute = async () => {
    try {
      setBusy(true); setError(null);
      const res = await bulkCreateAllowances(buildPayload());
      onDone(res);
    } catch (err) { setError(apiError(err, t('allowance.err.save', 'Failed to save allowance'))); }
    finally { setBusy(false); }
  };

  // لو المستخدم غيّر skipConflicts بعد الـ preview، الأرقام لسه صحيحة — منلغيش الـ preview
  useEffect(() => { if (preview && preview.conflicts === 0) setForm((f) => ({ ...f, skipConflicts: false })); }, [preview]);

  const canExecute = preview && preview.willCreate > 0 && (preview.conflicts === 0 || form.skipConflicts);

  const modes = [
    { id: 'branch', key: 'allowance.bulk.branch', def: 'A branch' },
    { id: 'department', key: 'allowance.bulk.department', def: 'A department' },
    ...(isGlobal ? [{ id: 'role', key: 'allowance.bulk.role', def: 'A role' }] : []),
    { id: 'users', key: 'allowance.bulk.users', def: 'Specific employees' },
  ];

  return (
    <ModalShell title={t('allowance.bulk.title', 'Assign to many employees')} icon="fa-users" size="xl" onClose={onClose}
      footer={(
        <>
          <button className="btn btn-secondary" onClick={onClose}>{t('common.cancel', 'Cancel')}</button>
          <button className="btn btn-outline-primary" disabled={busy} onClick={runPreview}>
            {busy && !preview ? <span className="spinner-border spinner-border-sm me-1" /> : <i className="fas fa-eye me-1" />}
            {t('allowance.bulk.preview', 'Preview')}
          </button>
          <button className="btn btn-primary" disabled={busy || !canExecute} onClick={execute}>
            {busy && preview ? <span className="spinner-border spinner-border-sm me-1" /> : <i className="fas fa-check me-1" />}
            {t('allowance.bulk.apply', 'Apply')}
          </button>
        </>
      )}>
      {error && <div className="alert alert-danger py-2 small">{error.message}</div>}

      <div className="row g-3">
        <div className="col-md-6">
          <label className="form-label small fw-semibold">{t('allowance.type', 'Allowance type')}</label>
          <select className="form-select" value={form.typeId} onChange={(e) => set({ typeId: e.target.value })}>
            <option value="">{t('allowance.choose', 'Choose...')}</option>
            {types.map((x) => <option key={x._id} value={x._id}>{x.name} ({x.code})</option>)}
          </select>
        </div>

        <div className="col-md-6">
          <label className="form-label small fw-semibold">{t('allowance.bulk.target', 'Employees in')}</label>
          <select className="form-select" value={form.mode} onChange={(e) => set({ mode: e.target.value })}>
            {modes.map((m) => <option key={m.id} value={m.id}>{t(m.key, m.def)}</option>)}
          </select>
        </div>

        <div className="col-12">
          {form.mode === 'branch' && (
            <select className="form-select" value={form.branchId} onChange={(e) => set({ branchId: e.target.value })}>
              <option value="">{t('allowance.choose', 'Choose...')}</option>
              {branches.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
            </select>
          )}
          {form.mode === 'department' && (
            <select className="form-select" value={form.departmentId} onChange={(e) => set({ departmentId: e.target.value })}>
              <option value="">{t('allowance.choose', 'Choose...')}</option>
              {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
            </select>
          )}
          {form.mode === 'role' && (
            <select className="form-select" value={form.role} onChange={(e) => set({ role: e.target.value })}>
              <option value="staff">{t('allowance.role.staff', 'Staff')}</option>
              <option value="admin">{t('allowance.role.admin', 'Admins')}</option>
            </select>
          )}
          {form.mode === 'users' && (
            <>
              <UserPicker selected={null}
                onSelect={(u) => !form.users.some((x) => x._id === u._id) && set({ users: [...form.users, u] })} />
              <div className="d-flex flex-wrap gap-1 mt-2">
                {form.users.map((u) => (
                  <span key={u._id} className="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25">
                    {u.name}
                    <button type="button" className="btn-close btn-close-sm ms-2" style={{ fontSize: 8 }}
                      onClick={() => set({ users: form.users.filter((x) => x._id !== u._id) })} />
                  </span>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="col-12"><AllowanceTerms value={form.value} rules={form.rules} onChange={(p) => set(p)} /></div>
        <div className="col-12"><hr className="my-1" /></div>
        <div className="col-12"><PeriodFields fromYM={form.fromYM} toYM={form.toYM} onChange={(p) => set(p)} /></div>
      </div>

      {preview && (
        <div className="mt-4">
          <div className="row g-2 text-center mb-3">
            {[
              { label: t('allowance.bulk.matched', 'Employees matched'), value: preview.matched, color: 'primary' },
              { label: t('allowance.bulk.willCreate', 'Will receive it'), value: preview.willCreate, color: 'success' },
              { label: t('allowance.bulk.conflicts', 'Already have one'), value: preview.conflicts, color: 'warning' },
            ].map(({ label, value, color }) => (
              <div className="col-4" key={label}>
                <div className={`card border-${color} py-2`}>
                  <div className={`fw-bold fs-4 text-${color}`}>{value}</div>
                  <div className="text-muted small">{label}</div>
                </div>
              </div>
            ))}
          </div>

          {preview.conflicts > 0 && (
            <div className="alert alert-warning small">
              <div className="form-check">
                <input className="form-check-input" type="checkbox" id="skipC" checked={form.skipConflicts}
                  onChange={(e) => setForm((f) => ({ ...f, skipConflicts: e.target.checked }))} />
                <label className="form-check-label" htmlFor="skipC">
                  {t('allowance.bulk.skip', 'Skip employees who already have an overlapping allowance of this type and apply to the rest')}
                </label>
              </div>
              {preview.conflictSample?.length > 0 && (
                <div className="mt-2 text-muted">
                  {preview.conflictSample.map((u) => u.name).join(', ')}{preview.conflicts > preview.conflictSample.length ? '…' : ''}
                </div>
              )}
            </div>
          )}

          {preview.sample?.length > 0 && (
            <div className="small text-muted">
              <i className="fas fa-user-check me-1" />
              {preview.sample.map((u) => u.name).join(', ')}{preview.willCreate > preview.sample.length ? '…' : ''}
            </div>
          )}
        </div>
      )}
    </ModalShell>
  );
}