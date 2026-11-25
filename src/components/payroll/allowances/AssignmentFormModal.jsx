// src/components/payroll/allowances/AssignmentFormModal.jsx
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { createAllowance } from '../../../services/allowance.api';
import { currentYM, apiError } from '../../../helpers/allowanceHelpers';
import ModalShell from './ModalShell';
import AllowanceTerms from './AllowanceTerms';
import PeriodFields from './PeriodFields';
import UserPicker from './UserPicker';
import { SCOPE_OPTIONS, DEFAULT_RULES } from './allowanceUi';

export default function AssignmentFormModal({ types, branches, departments, isGlobal, onClose, onSaved }) {
  const { t } = useTranslation('Payroll');

  const scopes = SCOPE_OPTIONS.filter((s) => isGlobal || ['branch', 'department', 'user'].includes(s.value));

  const [form, setForm] = useState({
    typeId: '', scope: scopes[0].value, scopeId: '', role: 'staff', user: null,
    excluded: false, value: '', rules: { ...DEFAULT_RULES }, fromYM: currentYM(), toYM: null,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const validate = () => {
    if (!form.typeId) return t('allowance.err.type', 'Choose an allowance type');
    if (['branch', 'department'].includes(form.scope) && !form.scopeId) return t('allowance.err.target', 'Choose who this applies to');
    if (form.scope === 'user' && !form.user) return t('allowance.err.target', 'Choose who this applies to');
    if (!form.excluded) {
      const v = Number(form.value);
      if (form.value === '' || !Number.isFinite(v) || v < 0) return t('allowance.err.value', 'Enter a valid amount');
      if (form.rules.calcMethod === 'percent_of_base' && v > 100) return t('allowance.err.percent', 'Percentage cannot exceed 100');
    }
    return null;
  };

  const submit = async () => {
    const problem = validate();
    if (problem) { setError({ message: problem }); return; }
    try {
      setSaving(true); setError(null);
      await createAllowance({
        typeId: form.typeId,
        scope: form.scope,
        scopeId: form.scope === 'user' ? form.user._id : (form.scopeId || null),
        role: form.scope === 'role' ? form.role : null,
        excluded: form.excluded,
        value: form.excluded ? 0 : Number(form.value),
        rules: form.rules,
        fromYM: form.fromYM,
        toYM: form.toYM,
      });
      onSaved();
    } catch (err) {
      setError(apiError(err, t('allowance.err.save', 'Failed to save allowance')));
    } finally { setSaving(false); }
  };

  return (
    <ModalShell title={t('allowance.new', 'New allowance')} onClose={onClose}
      footer={(
        <>
          <button className="btn btn-secondary" onClick={onClose}>{t('common.cancel', 'Cancel')}</button>
          <button className="btn btn-primary" disabled={saving} onClick={submit}>
            {saving ? <span className="spinner-border spinner-border-sm me-1" /> : <i className="fas fa-check me-1" />}
            {t('common.save', 'Save')}
          </button>
        </>
      )}>
      {error && <div className="alert alert-danger py-2 small">{error.message}</div>}

      <div className="row g-3">
        <div className="col-12">
          <label className="form-label small fw-semibold">{t('allowance.type', 'Allowance type')}</label>
          <select className="form-select" value={form.typeId} onChange={(e) => set({ typeId: e.target.value })}>
            <option value="">{t('allowance.choose', 'Choose...')}</option>
            {types.map((x) => <option key={x._id} value={x._id}>{x.name} ({x.code})</option>)}
          </select>
          {types.length === 0 && (
            <div className="form-text text-danger">{t('allowance.noTypes', 'Create an allowance type first from the Types tab.')}</div>
          )}
        </div>

        <div className="col-md-4">
          <label className="form-label small fw-semibold">{t('allowance.appliesTo', 'Applies to')}</label>
          <select className="form-select" value={form.scope}
            onChange={(e) => set({ scope: e.target.value, scopeId: '', user: null, excluded: e.target.value === 'global' ? false : form.excluded })}>
            {scopes.map((s) => <option key={s.value} value={s.value}>{t(s.key, s.def)}</option>)}
          </select>
        </div>

        <div className="col-md-8">
          <label className="form-label small fw-semibold">&nbsp;</label>
          {form.scope === 'global' && (
            <div className="form-control-plaintext small text-muted">{t('allowance.globalNote', 'All employees in the company')}</div>
          )}
          {form.scope === 'role' && (
            <select className="form-select" value={form.role} onChange={(e) => set({ role: e.target.value })}>
              <option value="staff">{t('allowance.role.staff', 'Staff')}</option>
              <option value="admin">{t('allowance.role.admin', 'Admins')}</option>
            </select>
          )}
          {form.scope === 'branch' && (
            <select className="form-select" value={form.scopeId} onChange={(e) => set({ scopeId: e.target.value })}>
              <option value="">{t('allowance.choose', 'Choose...')}</option>
              {branches.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
            </select>
          )}
          {form.scope === 'department' && (
            <select className="form-select" value={form.scopeId} onChange={(e) => set({ scopeId: e.target.value })}>
              <option value="">{t('allowance.choose', 'Choose...')}</option>
              {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
            </select>
          )}
          {form.scope === 'user' && (
            <UserPicker selected={form.user} onSelect={(u) => set({ user: u })} onClear={() => set({ user: null })} />
          )}
        </div>

        {form.scope !== 'global' && (
          <div className="col-12">
            <div className="form-check form-switch">
              <input className="form-check-input" type="checkbox" id="exclude" checked={form.excluded}
                onChange={(e) => set({ excluded: e.target.checked })} />
              <label className="form-check-label small" htmlFor="exclude">
                {t('allowance.exclude', 'Exclude from this allowance (remove an inherited allowance for this target)')}
              </label>
            </div>
          </div>
        )}

        {!form.excluded && (
          <div className="col-12">
            <AllowanceTerms value={form.value} rules={form.rules} onChange={(p) => set(p)} />
          </div>
        )}

        <div className="col-12"><hr className="my-1" /></div>
        <div className="col-12">
          <PeriodFields fromYM={form.fromYM} toYM={form.toYM} onChange={(p) => set(p)} />
        </div>

        {form.scope === 'branch' || form.scope === 'department' ? (
          <div className="col-12 form-text">
            {t('allowance.multiNote', 'Branch and department allowances do not apply to employees assigned to more than one branch or department. Use an employee-level allowance for them.')}
          </div>
        ) : null}
      </div>
    </ModalShell>
  );
}