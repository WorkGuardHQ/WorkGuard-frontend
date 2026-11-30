// src/components/reports/AllowancesByType.jsx
// جدول "البدلات حسب النوع" لتقارير الشركة (شهري/سنوي). الداتا: report.allowancesSummary
import { useTranslation } from 'react-i18next';
import '../../style/Reports.css';

function fmt(v, dec = 2) {
  if (v == null) return '—';
  const n = Number(v);
  if (isNaN(n)) return '—';
  return n.toFixed(dec).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export default function AllowancesByType({ summary, isYear = false }) {
  const { t } = useTranslation('companyReport');
  const rows = summary?.byType || [];
  if (!rows.length) return null;

  const total = Number(summary.total) || rows.reduce((s, r) => s + (r.total || 0), 0);

  return (
    <div className="report-section">
      <div className="section-title">
        <i className="fa-solid fa-wallet" />
        {t('sections.allowancesByType', { defaultValue: 'Allowances by Type' })}
        <span className="ms-2 cmr-emp-count">{fmt(total)}</span>
      </div>

      <div className="report-table-wrap">
        <table className="report-table">
          <thead>
            <tr>
              <th className="text-start">{t('allowancesByType.allowance', { defaultValue: 'Allowance' })}</th>
              <th>{t('allowancesByType.code', { defaultValue: 'Code' })}</th>
              <th>{t('allowancesByType.total', { defaultValue: 'Total' })}</th>
              <th>{t('allowancesByType.share', { defaultValue: 'Share' })}</th>
              <th>
                {isYear
                  ? t('allowancesByType.employeeMonths', { defaultValue: 'Employee-months' })
                  : t('allowancesByType.employees', { defaultValue: 'Employees' })}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.typeId || r.code}>
                <td className="text-start">{r.name}</td>
                <td><code>{r.code}</code></td>
                <td className="et-val-allowance">{fmt(r.total)}</td>
                <td>{total > 0 ? `${((r.total / total) * 100).toFixed(1)}%` : '—'}</td>
                <td>{fmt(r.employees, 0)}</td>
              </tr>
            ))}
            <tr className="month-totals-row">
              <td className="text-start">{t('table.total', { defaultValue: 'Total' })}</td>
              <td>—</td>
              <td>{fmt(total)}</td>
              <td>100%</td>
              <td>—</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}