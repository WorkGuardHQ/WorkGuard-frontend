import { useState } from 'react';
import ModalShell from '../allowances/ModalShell';
import UserPicker from '../allowances/UserPicker';
import { createStatutoryAssignment } from '../../../services/statutory.api';
import { Field, inputToYM, errText, useSt } from './shared';

export default function AssignmentModal({ schemes, branches, onClose, onSaved }) {
  const tr = useSt();
  const [f, setF] = useState({ kind: 'INSURANCE', scope: 'global', branchId: '', user: null,
    codes: [], excluded: false, from: '', to: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (p) => setF((x) => ({ ...x, ...p }));
  const codes = [...new Map(schemes.filter((s) => s.kind === f.kind).map((s) => [s.code, s.name]))];

  const save = async () => {
    const scopeId = f.scope === 'branch' ? f.branchId : f.scope === 'user' ? f.user?._id : null;
    if (f.scope !== 'global' && !scopeId) return setError(tr('Choose who this applies to'));
    if (!f.excluded && !f.codes.length) return setError(tr('Choose a scheme'));
    if (!f.from) return setError(tr('Choose the start month'));
    setSaving(true); setError('');
    try {
      await createStatutoryAssignment({ kind: f.kind, scope: f.scope, scopeId, excluded: f.excluded,
        schemeCodes: f.codes, fromYM: inputToYM(f.from), toYM: inputToYM(f.to) });
      onSaved();
    } catch (e) { setError(errText(e, 'Failed to save', tr)); }
    finally { setSaving(false); }
  };

  return (
    <ModalShell title={tr('New assignment')} onClose={onClose} footer={(
      <>
        <button type="button" className="btn btn-secondary" onClick={onClose}>{tr('Cancel')}</button>
        <button type="button" className="btn btn-primary" disabled={saving} onClick={save}>{tr('Save')}</button>
      </>
    )}>
      {error && <div className="alert alert-danger py-2 small">{error}</div>}
      <div className="row g-3">
        <Field col="col-md-6" type="select" label="Type" hint="hint.assignKind" value={f.kind}
          onChange={(kind) => set({ kind, codes: [] })}
          options={[['INSURANCE', 'Social insurance'], ['TAX', 'Income tax']]} />
        <Field col="col-md-6" type="select" label="Applies to" hint="hint.scope" value={f.scope}
          onChange={(scope) => set({ scope })}
          options={[['global', 'Whole company'], ['branch', 'Payroll branch'], ['user', 'Employee']]} />
        {f.scope === 'branch' && (
          <Field col="col-12" type="select" label="Branch" hint="hint.branch" value={f.branchId}
            onChange={(branchId) => set({ branchId })}
            options={[['', 'Choose...'], ...branches.map((b) => [b._id, b.name])]} />
        )}
        {f.scope === 'user' && (
          <div className="col-12">
            <UserPicker selected={f.user} onSelect={(user) => set({ user })} onClear={() => set({ user: null })} />
          </div>
        )}
        <Field col="col-12" type="bool" label="Exempt this target (no deduction)" hint="hint.exempt"
          value={f.excluded} onChange={(excluded) => set({ excluded, codes: [] })} />
        {!f.excluded && (
          <div className="col-12">
            <div className="small fw-semibold">{tr('Scheme')}</div>
            {codes.map(([code, name]) => (
              <label className="form-check small" key={code}>
                <input className="form-check-input" type={f.kind === 'TAX' ? 'radio' : 'checkbox'}
                  checked={f.codes.includes(code)}
                  onChange={(e) => set({ codes: f.kind === 'TAX' ? [code]
                    : e.target.checked ? [...f.codes, code] : f.codes.filter((c) => c !== code) })} />
                <span className="form-check-label">{name} ({code})</span>
              </label>
            ))}
            {!codes.length && <div className="small text-danger">{tr('Create a scheme first.')}</div>}
          </div>
        )}
        <Field col="col-md-6" type="month" label="From" hint="hint.assignFrom" value={f.from} onChange={(from) => set({ from })} />
        <Field col="col-md-6" type="month" label="To (optional)" hint="hint.assignTo" value={f.to} onChange={(to) => set({ to })} />
      </div>
    </ModalShell>
  );
}