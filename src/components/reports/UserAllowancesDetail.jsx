// src/components/reports/UserAllowancesDetail.jsx
// تفاصيل البدلات في تقرير الموظف. المصدر: payrollRun.allowances (snapshot محفوظ وقت الـ generate).
// نصوص إنجليزي ثابتة زي باقي أقسام UserMonthReport.

function fmt(v, dec = 2) {
  if (v == null || v === '') return '—';
  const n = Number(v);
  if (isNaN(n)) return '—';
  return n.toFixed(dec).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

const METHOD = { fixed: 'Fixed amount', percent_of_base: '% of base salary', per_day: 'Per working day' };
const SCOPE  = { global: 'Company-wide', role: 'Role', branch: 'Branch', department: 'Department', user: 'Individual' };
const TREAT  = { SUBJECT: 'Subject', EXEMPT: 'Exempt', COUNTRY_RULE: 'Per country rule' };

const valueLabel = (l) => {
  if (l.calcMethod === 'percent_of_base') return `${Number(l.value)}%`;
  if (l.calcMethod === 'per_day') return `${fmt(l.value)} / day`;
  return fmt(l.value);
};

const basisLabel = (l) => {
  const i = l.inputs || {};
  if (l.calcMethod === 'per_day') {
    const extra = [];
    if (l.rules?.excludeRemoteDays) extra.push('remote excluded');
    if (l.rules?.countPaidLeave) extra.push('paid leave counted');
    return [`${i.days ?? 0} working day(s)`, ...extra].join(' · ');
  }
  const parts = [(i.factor ?? 1) < 1 ? `Prorated ${Math.round(i.factor * 100)}%` : 'Full month'];
  if ((i.unpaidDays ?? 0) > 0) parts.push(`− ${i.unpaidDays} absent/unpaid day(s)`);
  return parts.join(' · ');
};

export default function UserAllowancesDetail({ allowances }) {
  const items = allowances?.breakdown || [];

  if (!items.length && !(allowances?.total > 0)) {
    return <p className="umr-empty-note">No allowances this period.</p>;
  }

  return (
    <div>
      <div className="umr-bonus-total">
        Total Allowances{' '}
        <span className="umr-bonus-total-amount">{fmt(allowances.total)}</span>
      </div>

      <div className="umr-ot-block">
        <div className="umr-ot-block-title">
          <i className="fa-solid fa-wallet umr-icon-green" /> Allowance Entries
          <span className="umr-ot-count">{items.length} entries</span>
        </div>
        <table className="umr-mini-table">
          <thead>
            <tr>
              <th>Allowance</th>
              <th>Method</th>
              <th>Value</th>
              <th>How calculated</th>
              <th>Source</th>
              <th>Tax / Insurance</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            {items.map((l, i) => (
              <tr key={`${l.assignmentId || l.code}-${i}`}>
                <td>
                  <strong>{l.name}</strong>
                  <div className="umr-notes-cell"><code>{l.code}</code></div>
                </td>
                <td>{METHOD[l.calcMethod] || l.calcMethod || '—'}</td>
                <td>{valueLabel(l)}</td>
                <td className="umr-notes-cell">{basisLabel(l)}</td>
                <td>
                  <span className="umr-source-badge">
                    {SCOPE[l.scope] || l.scope || '—'}{l.scope === 'role' && l.role ? ` · ${l.role}` : ''}
                  </span>
                  <span className="umr-notes-cell"> v{l.version ?? 1}</span>
                </td>
                <td className="umr-notes-cell">
                  Tax: {TREAT[l.taxTreatment] || '—'}<br />
                  Insurance: {TREAT[l.insuranceTreatment] || '—'}
                </td>
                <td className="umr-bonus-amount-green">+ {fmt(l.amount)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={6} className="umr-tfoot-label">Subtotal</td>
              <td className="umr-bonus-amount-green">+ {fmt(allowances.total)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <small className="umr-section-note">
        Allowances are a frozen snapshot taken when this payroll was generated; later changes to allowance
        settings do not alter it.
      </small>
    </div>
  );
}