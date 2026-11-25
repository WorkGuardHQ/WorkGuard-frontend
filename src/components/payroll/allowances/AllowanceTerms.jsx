// src/components/payroll/allowances/AllowanceTerms.jsx
// طريقة الحساب + القيمة + القواعد. الـ value بتتخزن كـ string عشان الكتابة تفضل سلسة.
import { useTranslation } from 'react-i18next';
import { METHOD_OPTIONS, PARTIAL_OPTIONS, UNPAID_OPTIONS, TREATMENT_OPTIONS } from './allowanceUi';

export default function AllowanceTerms({ value, rules, onChange, disabled }) {
  const { t } = useTranslation('Payroll');
  const isPerDay = rules.calcMethod === 'per_day';
  const isPercent = rules.calcMethod === 'percent_of_base';

  const set = (patch) => onChange({ value, rules, ...patch });
  const setRule = (key, v) => {
    const next = { ...rules, [key]: v };
    if (key === 'calcMethod') {
      if (v === 'per_day') next.unpaidDayImpact = 'none';          // ممنوع مع per_day (خصم مزدوج)
      else { next.countPaidLeave = false; next.excludeRemoteDays = false; }
    }
    set({ rules: next });
  };

  const valueLabel = isPercent
    ? t('allowance.terms.percent', 'Percentage of base salary')
    : isPerDay
      ? t('allowance.terms.perDay', 'Amount per working day')
      : t('allowance.terms.amount', 'Monthly amount');

  return (
    <>
      <div className="row g-3">
        <div className="col-md-6">
          <label className="form-label small fw-semibold">{t('allowance.terms.method', 'Calculation method')}</label>
          <select className="form-select" value={rules.calcMethod} disabled={disabled}
            onChange={(e) => setRule('calcMethod', e.target.value)}>
            {METHOD_OPTIONS.map((o) => <option key={o.value} value={o.value}>{t(o.key, o.def)}</option>)}
          </select>
        </div>

        <div className="col-md-6">
          <label className="form-label small fw-semibold">{valueLabel}</label>
          <div className="input-group">
            <input type="number" min="0" max={isPercent ? 100 : undefined} step="0.01"
              className="form-control" value={value} disabled={disabled}
              onChange={(e) => set({ value: e.target.value })} />
            {isPercent && <span className="input-group-text">%</span>}
            {isPerDay && <span className="input-group-text">{t('allowance.terms.perDaySuffix', '/ day')}</span>}
          </div>
        </div>

        {!isPerDay && (
          <>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">{t('allowance.terms.partial', 'Partial month')}</label>
              <select className="form-select" value={rules.partialMonth} disabled={disabled}
                onChange={(e) => setRule('partialMonth', e.target.value)}>
                {PARTIAL_OPTIONS.map((o) => <option key={o.value} value={o.value}>{t(o.key, o.def)}</option>)}
              </select>
              <div className="form-text">
                {t('allowance.terms.partialHint', 'Applies when the employee joined or left during the month.')}
              </div>
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">{t('allowance.terms.unpaid', 'Absence impact')}</label>
              <select className="form-select" value={rules.unpaidDayImpact} disabled={disabled}
                onChange={(e) => setRule('unpaidDayImpact', e.target.value)}>
                {UNPAID_OPTIONS.map((o) => <option key={o.value} value={o.value}>{t(o.key, o.def)}</option>)}
              </select>
            </div>
          </>
        )}

        {isPerDay && (
          <div className="col-12">
            <div className="alert alert-light border small mb-2">
              <i className="fas fa-info-circle me-1 text-primary" />
              {t('allowance.terms.perDayNote', 'Per-day allowances count actual working days only, so they are never prorated or reduced for absence.')}
            </div>
            <div className="form-check">
              <input className="form-check-input" type="checkbox" id="exRemote" checked={rules.excludeRemoteDays}
                disabled={disabled} onChange={(e) => setRule('excludeRemoteDays', e.target.checked)} />
              <label className="form-check-label small" htmlFor="exRemote">
                {t('allowance.terms.excludeRemote', 'Do not count remote working days')}
              </label>
            </div>
            <div className="form-check">
              <input className="form-check-input" type="checkbox" id="paidLeave" checked={rules.countPaidLeave}
                disabled={disabled} onChange={(e) => setRule('countPaidLeave', e.target.checked)} />
              <label className="form-check-label small" htmlFor="paidLeave">
                {t('allowance.terms.countPaidLeave', 'Also count paid leave days')}
              </label>
            </div>
          </div>
        )}
      </div>

      <details className="mt-3">
        <summary className="small text-muted" style={{ cursor: 'pointer' }}>
          {t('allowance.terms.advanced', 'Advanced: tax & insurance treatment')}
        </summary>
        <div className="row g-3 mt-1">
          <div className="col-md-6">
            <label className="form-label small fw-semibold">{t('allowance.terms.tax', 'Income tax')}</label>
            <select className="form-select form-select-sm" value={rules.taxTreatment} disabled={disabled}
              onChange={(e) => setRule('taxTreatment', e.target.value)}>
              {TREATMENT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{t(o.key, o.def)}</option>)}
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">{t('allowance.terms.insurance', 'Social insurance')}</label>
            <select className="form-select form-select-sm" value={rules.insuranceTreatment} disabled={disabled}
              onChange={(e) => setRule('insuranceTreatment', e.target.value)}>
              {TREATMENT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{t(o.key, o.def)}</option>)}
            </select>
          </div>
          <div className="col-12 form-text mt-0">
            {t('allowance.terms.taxNote', 'Recorded for future payroll compliance. It does not change the amount today.')}
          </div>
        </div>
      </details>
    </>
  );
}