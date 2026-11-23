// src/components/payroll/advances/InstallmentsTable.jsx
import { useAdvanceT } from './useAdvanceHooks';
import { INSTALLMENT_STATUS, money, periodLabel } from './advanceUi';

export default function InstallmentsTable({ installments = [] }) {
  const tr = useAdvanceT();

  return (
    <div className="table-responsive">
      <table className="table table-sm table-bordered align-middle mb-0">
        <thead className="table-light">
          <tr>
            <th>{tr('table.period', 'Period')}</th>
            <th className="text-end">{tr('table.due', 'Due')}</th>
            <th className="text-end">{tr('table.deductedCol', 'Deducted')}</th>
            <th className="text-end">{tr('table.carried', 'Carried over')}</th>
            <th>{tr('table.status', 'Status')}</th>
          </tr>
        </thead>
        <tbody>
          {installments.map((i) => {
            const cfg = INSTALLMENT_STATUS[i.status] || { color: 'secondary', label: i.status };
            return (
              <tr key={`${i.year}-${i.month}`}>
                <td className="fw-semibold">{periodLabel(i.year, i.month)}</td>
                <td className="text-end">{money(i.amount)}</td>
                <td className="text-end text-success">
                  {i.status === 'deducted' ? money(i.deductedAmount) : '—'}
                </td>
                <td className="text-end">
                  {i.carriedAmount > 0
                    ? <span className="text-warning fw-semibold">{money(i.carriedAmount)}</span>
                    : '—'}
                </td>
                <td>
                  <span className={`badge bg-${cfg.color} bg-opacity-10 text-${cfg.color} border border-${cfg.color} border-opacity-25`}>
                    {tr(`installmentStatus.${i.status}`, cfg.label)}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}