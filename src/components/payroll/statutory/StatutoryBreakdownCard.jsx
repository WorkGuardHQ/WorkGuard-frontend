import { useSt } from './shared';
import { useState } from 'react';
import SchemeDetailsModal from './SchemeDetailsModal';
import { isGlobalAdmin } from '../../../helpers/auth';

const fmt = (n) => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function StatutoryBreakdownCard({ statutory }) {
  const tr = useSt();
  const [view, setView] = useState(null);

  const { insurance = [], tax, warnings = [], stale } = statutory || {};
  if (!insurance.length && !tax && !warnings.length && !stale) return null;


  const link = (l) => (isGlobalAdmin() ? (
  <button type="button" className="btn btn-link btn-sm p-0 ms-1" onClick={() => setView(
    l.schemeId ? { id: l.schemeId } : { code: l.schemeCode, ym: l.schemeVersion })}>({l.schemeCode})</button>
) : <span className="text-muted small ms-1">({l.schemeCode})</span>);

  return (
    <div className="card mb-4">
      <div className="card-header fw-semibold">{tr('Tax & social insurance')}</div>
      <div className="card-body">
        {stale && <div className="alert alert-danger py-2 small">{tr('Settings changed. Regenerate this payroll before approving.')}</div>}
        {warnings.map((w) => <div key={w} className="alert alert-warning py-2 small">{tr(w)}</div>)}
        {(insurance.length > 0 || tax) && (
          <div className="table-responsive">
            <table className="table table-sm table-bordered mb-0">
              <thead className="table-light">
                <tr><th>{tr('Item')}</th><th className="text-end">{tr('Base')}</th>
                  <th className="text-end">{tr('Employee')}</th><th className="text-end">{tr('Employer')}</th></tr>
              </thead>
              <tbody>
                {insurance.map((l) => (
                  <tr key={`${l.schemeCode}-${l.code}`}>
                    {/* <td>{l.name} <span className="text-muted small">({l.schemeCode})</span></td> */}
                    <td>{l.name} {link(l)}</td>
                    <td className="text-end">{fmt(l.base)}</td>
                    <td className="text-end text-danger">{fmt(l.employee)}</td>
                    <td className="text-end">{fmt(l.employer)}</td>
                  </tr>
                ))}
                {tax && (
                  <tr>
                    {/* <td>{tr('Income tax')} <span className="text-muted small">({tax.schemeCode})</span></td> */}
                    <td>{tr('Income tax')} {link(tax)}</td>
                    <td className="text-end">{fmt(tax.monthTaxable)}</td>
                    <td className="text-end text-danger">{fmt(tax.amount)}</td>
                    <td className="text-end">—</td>
                  </tr>
                )}
                <tr className="fw-bold">
                  <td colSpan={2}>{tr('Total')}</td>
                  <td className="text-end text-danger">{fmt(statutory.employeeTotal)}</td>
                  <td className="text-end">{fmt(statutory.employerTotal)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      {view && <SchemeDetailsModal query={view} onClose={() => setView(null)} />}
    </div>
  );
}