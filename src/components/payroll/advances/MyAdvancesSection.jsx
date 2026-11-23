// src/components/payroll/advances/MyAdvancesSection.jsx
//
// Employee self-service (read-only). Renders nothing while loading or when the
// employee has no advances, so it never adds empty clutter to the payroll page.
import { useEffect, useState } from 'react';
import { getMySalaryAdvances } from '../../../services/salaryAdvance.api';
import { formatDisplayDate } from '../../../helpers/timezone';
import AdvanceStatusBadge from './AdvanceStatusBadge';
import InstallmentsTable from './InstallmentsTable';
import { useAdvanceT } from './useAdvanceHooks';
import { BROWSER_TZ, money, periodLabel } from './advanceUi';

export default function MyAdvancesSection() {
  const tr = useAdvanceT();
  const [advances, setAdvances] = useState([]);
  const [tz, setTz] = useState(BROWSER_TZ);

  useEffect(() => {
    let cancelled = false;

    getMySalaryAdvances()
      .then((res) => {
        if (cancelled) return;
        setAdvances(Array.isArray(res?.data) ? res.data : []);
        if (res?.meta?.timezone) setTz(res.meta.timezone);
      })
      .catch(() => { if (!cancelled) setAdvances([]); });

    return () => { cancelled = true; };
  }, []);

  if (!advances.length) return null;

  return (
    <div className="mt-4 pt-3 border-top">
      <h6 className="fw-bold mb-3">
        <i className="fas fa-hand-holding-usd me-2 text-primary" />
        {tr('my.title', 'My salary advances')}
      </h6>

      <div className="row g-3">
        {advances.map((a) => {
          const progress = a.amount > 0 ? Math.min(100, Math.round((a.deductedAmount / a.amount) * 100)) : 0;

          return (
            <div className="col-12 col-lg-6" key={a._id}>
              <div className="border rounded-3 p-3 h-100">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <div className="fw-bold fs-5">{money(a.amount)}</div>
                    <div className="text-muted small">
                      {tr('my.firstDeduction', 'First deduction')}: {periodLabel(a.startPeriod.year, a.startPeriod.month)}
                      {a.disbursedAt && <> · {formatDisplayDate(a.disbursedAt, tz)}</>}
                    </div>
                  </div>
                  <AdvanceStatusBadge status={a.status} />
                </div>

                {['disbursed', 'completed'].includes(a.status) && (
                  <>
                    <div className="progress mb-2" style={{ height: 8 }}>
                      <div
                        className="progress-bar bg-success"
                        role="progressbar"
                        style={{ width: `${progress}%` }}
                        aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}
                      />
                    </div>
                    <div className="d-flex justify-content-between small mb-2">
                      <span className="text-success">
                        {tr('table.deducted', 'Deducted')}: {money(a.deductedAmount)}
                      </span>
                      <span className={a.remainingAmount > 0 ? 'text-danger' : 'text-muted'}>
                        {tr('table.remaining', 'Remaining')}: {money(a.remainingAmount)}
                      </span>
                    </div>
                  </>
                )}

                <details>
                  <summary className="small text-primary" style={{ cursor: 'pointer' }}>
                    {tr('my.schedule', 'Installment schedule')}
                  </summary>
                  <div className="mt-2">
                    <InstallmentsTable installments={a.installments} />
                  </div>
                </details>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}