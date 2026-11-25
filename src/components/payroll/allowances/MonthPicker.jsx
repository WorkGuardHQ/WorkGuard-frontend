// src/components/payroll/allowances/MonthPicker.jsx
// شهر + سنة (selects) — أأمن من <input type="month"> اللي مش مدعوم في كل المتصفحات.
import { currentYM, splitYM } from '../../../helpers/allowanceHelpers';

export default function MonthPicker({ value, onChange, disabled = false }) {
  const { year, month } = splitYM(value || currentYM());
  const thisYear = new Date().getFullYear();
  const years = [];
  for (let y = Math.min(thisYear - 3, year); y <= Math.max(thisYear + 3, year); y++) years.push(y);

  return (
    <div className="d-flex gap-2">
      <select className="form-select form-select-sm" value={month} disabled={disabled}
        onChange={(e) => onChange(year * 100 + Number(e.target.value))}>
        {Array.from({ length: 12 }, (_, i) => (
          <option key={i + 1} value={i + 1}>{new Date(2000, i).toLocaleString('en', { month: 'long' })}</option>
        ))}
      </select>
      <select className="form-select form-select-sm" style={{ maxWidth: 100 }} value={year} disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value) * 100 + month)}>
        {years.map((y) => <option key={y} value={y}>{y}</option>)}
      </select>
    </div>
  );
}