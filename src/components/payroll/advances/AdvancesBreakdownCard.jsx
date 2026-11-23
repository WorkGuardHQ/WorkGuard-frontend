// src/components/payroll/advances/AdvancesBreakdownCard.jsx
//
// Shared by PayrollRunDetailsPage and PayrollPreviewPage.
// advances → { total, breakdown: [{ advanceAmount, installmentYear, installmentMonth,
//                                    dueAmount, deductedAmount, carriedAmount }] }
import { useAdvanceT } from './useAdvanceHooks';
import { money, periodLabel } from './advanceUi';

export default function AdvancesBreakdownCard({ advances }) {
  const tr = useAdvanceT();

  const items = Array.isArray(advances?.breakdown) ? advances.breakdown : [];
  const total = Number(advances?.total) || 0;

  if (!items.length && total === 0) return null;

  const carriedTotal = items.reduce((sum, i) => sum + (Number(i.carriedAmount) || 0), 0);

  return (
    <div className="card mb-4 border-primary border-opacity-50">
      <div className="card-header bg-primary bg-opacity-10 d-flex align-items-center justify-content-between">
        <h5 className="mb-0 text-primary">
          <i className="fas fa-hand-holding-usd me-2" />
          {tr('title', 'Salary Advances')}
        </h5>
        <span className="badge bg-primary fs-6">− {money(total)}</span>
      </div>

      <div className="card-body p-0">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>{tr('breakdown.advance', 'Advance')}</th>
                <th>{tr('breakdown.installment', 'Installment')}</th>
                <th className="text-end">{tr('table.due', 'Due')}</th>
                <th className="text-end">{tr('table.deductedCol', 'Deducted')}</th>
                <th className="text-end">{tr('table.carried', 'Carried over')}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={`${item.advance}-${index}`}>
                  <td>{money(item.advanceAmount)}</td>
                  <td>{periodLabel(item.installmentYear, item.installmentMonth)}</td>
                  <td className="text-end">{money(item.dueAmount)}</td>
                  <td className="text-end fw-semibold text-primary">− {money(item.deductedAmount)}</td>
                  <td className="text-end">
                    {item.carriedAmount > 0
                      ? <span className="badge bg-warning text-dark">{money(item.carriedAmount)}</span>
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="table-light">
              <tr>
                <td colSpan={3} className="text-end fw-bold">{tr('breakdown.total', 'Total deducted')}</td>
                <td className="text-end fw-bold text-primary">− {money(total)}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>

        {carriedTotal > 0 && (
          <div className="alert alert-warning small m-3 mb-3">
            <i className="fas fa-exclamation-triangle me-2" />
            {tr(
              'breakdown.carriedNote',
              "This month's net salary couldn't cover the full installment. {{amount}} will be added to next month's installment.",
              { amount: money(carriedTotal) }
            )}
          </div>
        )}
      </div>
    </div>
  );
}