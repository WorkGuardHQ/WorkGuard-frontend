// src/pages/payroll/AdvanceSettingsPage.jsx
//
// GLOBAL admin only. Limits and defaults come from the API — nothing is hard-coded here.
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAdvanceSettings, updateAdvanceSettings } from '../../services/salaryAdvance.api';
import Toast from '../../components/ui/Toast';
import { isGlobalAdmin } from '../../helpers/auth';
import { useAdvanceT } from '../../components/payroll/advances/useAdvanceHooks';
import { apiError } from '../../components/payroll/advances/advanceUi';

import '../../style/payroll.css';

const toForm = (data) => ({
  enabled: !!data.enabled,
  allowEmployeeRequests: !!data.allowEmployeeRequests,
  maxInstallmentPercent: String(data.maxInstallmentPercent),
  maxInstallments: String(data.maxInstallments),
});

export default function AdvanceSettingsPage() {
  const tr = useAdvanceT();
  const navigate = useNavigate();
  const isGlobal = isGlobalAdmin();

  const [saved, setSaved] = useState(null);   // last values from the server
  const [form, setForm] = useState(null);
  const [limits, setLimits] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!isGlobal) return undefined;

    let cancelled = false;
    getAdvanceSettings()
      .then((res) => {
        if (cancelled) return;
        setSaved(res.data);
        setForm(toForm(res.data));
        setLimits(res.limits);
      })
      .catch((err) => {
        if (!cancelled) setToast({ type: 'error', message: apiError(err, tr('errors.load', 'Failed to load salary advances')) });
      })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [isGlobal, tr]);

  if (!isGlobal) {
    return (
      <div className="container-fluid payroll-page">
        <div className="alert alert-warning mt-4">
          <i className="fas fa-lock me-2" />
          {tr('settingsPage.onlyGlobal', 'Only a global administrator can change these settings.')}
        </div>
      </div>
    );
  }

  if (loading || !form) {
    return (
      <div className="text-center py-5"><span className="spinner-border text-primary" /></div>
    );
  }

  const percent = Number(form.maxInstallmentPercent);
  const maxCount = Number(form.maxInstallments);

  const percentValid =
    Number.isFinite(percent) && percent >= limits.maxInstallmentPercent.min && percent <= limits.maxInstallmentPercent.max;
  const countValid =
    Number.isInteger(maxCount) && maxCount >= limits.maxInstallments.min && maxCount <= limits.maxInstallments.max;

  // send only what actually changed (the API supports partial updates)
  const patch = {};
  if (form.enabled !== saved.enabled) patch.enabled = form.enabled;
  if (form.allowEmployeeRequests !== saved.allowEmployeeRequests)
  patch.allowEmployeeRequests = form.allowEmployeeRequests;

  if (percentValid && percent !== saved.maxInstallmentPercent) patch.maxInstallmentPercent = percent;
  if (countValid && maxCount !== saved.maxInstallments) patch.maxInstallments = maxCount;

  const canSave = percentValid && countValid && Object.keys(patch).length > 0 && !saving;

  const save = async (event) => {
    event.preventDefault();
    if (!canSave) return;

    setSaving(true);
    try {
      const res = await updateAdvanceSettings(patch);
      setSaved(res.data);
      setForm(toForm(res.data));
      setToast({ type: 'success', message: tr('settingsPage.saved', 'Settings saved.') });
    } catch (err) {
      setToast({ type: 'error', message: apiError(err, tr('errors.action', 'The action failed. Please try again.')) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container-fluid payroll-page">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="mb-0">
          <i className="fas fa-cog me-2 text-primary" />
          {tr('settingsPage.title', 'Salary advance settings')}
        </h3>
        <button className="btn btn-sm btn-outline-secondary" onClick={() => navigate('/salary-advances')}>
          <i className="fas fa-arrow-left me-1" />{tr('title', 'Salary Advances')}
        </button>
      </div>

      <form className="card border-0 shadow-sm" style={{ maxWidth: 640 }} onSubmit={save}>
        <div className="card-body">

          <div className="form-check form-switch mb-1">
            <input
              id="advances-enabled" type="checkbox" className="form-check-input"
              checked={form.enabled}
              onChange={(e) => setForm((f) => ({ ...f, enabled: e.target.checked }))}
            />
            <label className="form-check-label fw-semibold" htmlFor="advances-enabled">
              {tr('settingsPage.enabled', 'Allow new salary advances')}
            </label>
          </div>
          <div className="form-text mb-4">
            {tr('settingsPage.enabledHint', 'Turning this off only blocks new advances. Existing ones keep being deducted.')}
          </div>


<div className="form-check form-switch mb-1">
  <input
    id="advances-employee-requests" type="checkbox" className="form-check-input"
    checked={form.allowEmployeeRequests}
    onChange={(e) => setForm((f) => ({ ...f, allowEmployeeRequests: e.target.checked }))}
  />
  <label className="form-check-label fw-semibold" htmlFor="advances-employee-requests">
    {tr('settingsPage.allowRequests', 'Allow employees to request advances')}
  </label>
</div>
<div className="form-text mb-4">
  {tr('settingsPage.allowRequestsHint', 'Employees submit a request; an admin sets the installments and approves it. Admins can still create advances directly.')}
</div>


          <div className="mb-4">
            <label className="form-label fw-semibold">
              {tr('settingsPage.maxPercent', 'Maximum monthly deduction (% of salary)')}
            </label>
            <input
              type="number" step="1"
              min={limits.maxInstallmentPercent.min} max={limits.maxInstallmentPercent.max}
              className={`form-control ${percentValid ? '' : 'is-invalid'}`}
              value={form.maxInstallmentPercent}
              onChange={(e) => setForm((f) => ({ ...f, maxInstallmentPercent: e.target.value }))}
            />
            <div className="form-text">
              {tr(
                'settingsPage.maxPercentHint',
                'Total installments of all open advances in one month cannot exceed this share of the salary. Allowed: {{min}}–{{max}}.',
                { min: limits.maxInstallmentPercent.min, max: limits.maxInstallmentPercent.max }
              )}
            </div>
          </div>

          <div className="mb-4">
            <label className="form-label fw-semibold">
              {tr('settingsPage.maxInstallments', 'Maximum number of installments')}
            </label>
            <input
              type="number" step="1"
              min={limits.maxInstallments.min} max={limits.maxInstallments.max}
              className={`form-control ${countValid ? '' : 'is-invalid'}`}
              value={form.maxInstallments}
              onChange={(e) => setForm((f) => ({ ...f, maxInstallments: e.target.value }))}
            />
            <div className="form-text">
              {tr('settingsPage.maxInstallmentsHint', 'Allowed: {{min}}–{{max}}.', {
                min: limits.maxInstallments.min, max: limits.maxInstallments.max,
              })}
            </div>
          </div>

          {percentValid && (
            <div className="alert alert-light border small">
              <i className="fas fa-lightbulb me-2 text-warning" />
              {tr(
                'settingsPage.example',
                'Example: with {{percent}}%, an employee earning 10,000 can have at most {{amount}} deducted per month.',
                { percent, amount: ((10000 * percent) / 100).toLocaleString('en-US') }
              )}
            </div>
          )}
        </div>

        <div className="card-footer bg-white border-0 pb-3 d-flex justify-content-end">
          <button type="submit" className="btn btn-primary" disabled={!canSave}>
            {saving
              ? <span className="spinner-border spinner-border-sm me-1" />
              : <i className="fas fa-save me-1" />}
            {tr('settingsPage.save', 'Save settings')}
          </button>
        </div>
      </form>

      {toast && (
        <Toast show={true} type={toast.type} message={toast.message} onClose={() => setToast(null)} />
      )}
    </div>
  );
}