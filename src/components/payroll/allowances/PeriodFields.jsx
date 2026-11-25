// src/components/payroll/allowances/PeriodFields.jsx
import { useTranslation } from 'react-i18next';
import MonthPicker from './MonthPicker';

export default function PeriodFields({ fromYM, toYM, onChange, disabled }) {
  const { t } = useTranslation('Payroll');
  const open = toYM == null;

  return (
    <div className="row g-3">
      <div className="col-md-6">
        <label className="form-label small fw-semibold">{t('allowance.period.from', 'Effective from')}</label>
        <MonthPicker value={fromYM} disabled={disabled}
          onChange={(v) => onChange({ fromYM: v, toYM: toYM != null && toYM < v ? v : toYM })} />
      </div>
      <div className="col-md-6">
        <label className="form-label small fw-semibold d-flex justify-content-between">
          <span>{t('allowance.period.to', 'Until')}</span>
          <span className="form-check form-switch m-0">
            <input className="form-check-input" type="checkbox" id="openEnded" checked={open} disabled={disabled}
              onChange={(e) => onChange({ fromYM, toYM: e.target.checked ? null : fromYM })} />
            <label className="form-check-label small" htmlFor="openEnded">
              {t('allowance.period.open', 'No end date')}
            </label>
          </span>
        </label>
        <MonthPicker value={toYM ?? fromYM} disabled={disabled || open}
          onChange={(v) => onChange({ fromYM, toYM: Math.max(v, fromYM) })} />
      </div>
      <div className="col-12 form-text mt-0">
        {t('allowance.period.hint', 'Allowances apply by whole months. Changes cannot take effect on a month that is already approved.')}
      </div>
    </div>
  );
}