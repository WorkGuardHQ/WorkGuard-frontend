// src/components/payroll/allowances/AssignmentActionModals.jsx
// Revise (نسخة جديدة من شهر معيّن) + End/Cancel (إنهاء أو إلغاء)
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { reviseAllowance, endAllowance } from '../../../services/allowance.api';
import { currentYM, formatYM, apiError } from '../../../helpers/allowanceHelpers';
import ModalShell from './ModalShell';
import AllowanceTerms from './AllowanceTerms';
import MonthPicker from './MonthPicker';
import { DEFAULT_RULES } from './allowanceUi';

const clampYM = (ym, min, max) => Math.min(Math.max(ym, min), max ?? Infinity);

export function ReviseModal({ assignment: a, onClose, onSaved }) {
  const { t } = useTranslation('Payroll');
  const [value, setValue] = useState(String(a.value ?? ''));
  const [rules, setRules] = useState({ ...DEFAULT_RULES, ...(a.rules || {}) });
  const [excluded, setExcluded] = useState(!!a.excluded);
  const [effectiveFromYM, setEffective] = useState(clampYM(currentYM(), a.fromYM, a.toYM));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const submit = async () => {
    const v = Number(value);
    if (!excluded && (value === '' || !Number.isFinite(v) || v < 0)) {
      setError({ message: t('allowance.err.value', 'Enter a valid amount') }); return;
    }
    try {
      setSaving(true); setError(null);
      await reviseAllowance(a._id, { effectiveFromYM, value: excluded ? 0 : v, rules, excluded });
      onSaved();
    } catch (err) {
      setError(apiError(err, t('allowance.err.save', 'Failed to save allowance')));
    } finally { setSaving(false); }
  };

  return (
    <ModalShell title={t('allowance.revise', 'Change allowance')} icon="fa-pen" onClose={onClose}
      footer={(
        <>
          <button className="btn btn-secondary" onClick={onClose}>{t('common.cancel', 'Cancel')}</button>
          <button className="btn btn-primary" disabled={saving} onClick={submit}>
            {saving ? <span className="spinner-border spinner-border-sm me-1" /> : <i className="fas fa-check me-1" />}
            {t('allowance.saveVersion', 'Save new version')}
          </button>
        </>
      )}>
      {error && <div className="alert alert-danger py-2 small">{error.message}</div>}
      <div className="alert alert-light border small">
        <i className="fas fa-code-branch me-2 text-primary" />
        {t('allowance.reviseNote', {
          defaultValue: 'This creates version {{next}}. The current version ends the month before the new one starts, so past months keep their original amounts.',
          next: (a.version || 1) + 1,
        })}
      </div>

      <div className="mb-3">
        <label className="form-label small fw-semibold">{t('allowance.effectiveFrom', 'New version effective from')}</label>
        <MonthPicker value={effectiveFromYM} onChange={setEffective} />
        <div className="form-text">
          {t('allowance.currentRange', { defaultValue: 'Current version: {{from}} → {{to}}', from: formatYM(a.fromYM), to: a.toYM ? formatYM(a.toYM) : t('allowance.open', 'Open') })}
        </div>
      </div>

      <div className="form-check form-switch mb-3">
        <input className="form-check-input" type="checkbox" id="rvExcl" checked={excluded} onChange={(e) => setExcluded(e.target.checked)} />
        <label className="form-check-label small" htmlFor="rvExcl">{t('allowance.exclude', 'Exclude from this allowance (remove an inherited allowance for this target)')}</label>
      </div>

      {!excluded && <AllowanceTerms value={value} rules={rules} onChange={(p) => { if (p.value !== undefined) setValue(p.value); if (p.rules) setRules(p.rules); }} />}
    </ModalShell>
  );
}

export function EndModal({ assignment: a, onClose, onSaved }) {
  const { t } = useTranslation('Payroll');
  const now = currentYM();
  const [toYM, setToYM] = useState(Math.max(now, a.fromYM));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const willCancel = toYM < a.fromYM;

  const submit = async () => {
    try {
      setSaving(true); setError(null);
      await endAllowance(a._id, { toYM });
      onSaved();
    } catch (err) {
      setError(apiError(err, t('allowance.err.save', 'Failed to save allowance')));
    } finally { setSaving(false); }
  };

  return (
    <ModalShell title={t('allowance.endTitle', 'End or cancel allowance')} icon="fa-stop-circle" size="md" onClose={onClose}
      footer={(
        <>
          <button className="btn btn-secondary" onClick={onClose}>{t('common.cancel', 'Cancel')}</button>
          <button className={`btn ${willCancel ? 'btn-danger' : 'btn-warning'}`} disabled={saving} onClick={submit}>
            {saving && <span className="spinner-border spinner-border-sm me-1" />}
            {willCancel ? t('allowance.cancelIt', 'Cancel allowance') : t('allowance.endIt', 'End allowance')}
          </button>
        </>
      )}>
      {error && <div className="alert alert-danger py-2 small">{error.message}</div>}
      <label className="form-label small fw-semibold">{t('allowance.lastMonth', 'Last month paid')}</label>
      <MonthPicker value={toYM} onChange={setToYM} />
      <div className={`alert ${willCancel ? 'alert-danger' : 'alert-light border'} small mt-3 mb-0`}>
        {willCancel
          ? t('allowance.cancelNote', {
              defaultValue: 'The chosen month is before this allowance starts ({{from}}), so it will be cancelled completely.',
              from: formatYM(a.fromYM),
            })
          : t('allowance.endNote', {
              defaultValue: 'The allowance is paid through {{to}} and stops after that. Earlier months are not changed.',
              to: formatYM(toYM),
            })}
      </div>
    </ModalShell>
  );
}