// src/components/payroll/advances/AdvanceApproveModal.jsx
import { useMemo, useState } from 'react';
import { approveSalaryAdvanceRequest } from '../../../services/salaryAdvance.api';
import ModalShell from './ModalShell';
import { useAdvanceT } from './useAdvanceHooks';
import { buildSchedulePreview, defaultStartPeriod, money, monthName, periodLabel } from './advanceUi';

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

/**
 * Admin approves an employee request: the amount is fixed, the admin decides
 * installments + first deduction month.
 * onDone(updatedAdvance, fullResponse, 'approve')
 */
export default function AdvanceApproveModal({ advance, settings, onClose, onDone }) {
  const tr = useAdvanceT();
  const start = useMemo(defaultStartPeriod, []);

  const [count, setCount] = useState(String(advance.preferredInstallments || 1));
  const [year, setYear] = useState(String(start.year));
  const [month, setMonth] = useState(String(start.month));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const countNum = Number(count);
  const yearNum = Number(year);
  const monthNum = Number(month);

  const validCount = Number.isInteger(countNum) && countNum >= 1 && countNum <= settings.maxInstallments;
  const validYear = Number.isInteger(yearNum) && yearNum >= 2000 && yearNum <= 2100;

  const schedule = useMemo(
    () => (validCount && validYear ? buildSchedulePreview(advance.amount, countNum, yearNum, monthNum) : []),
    [validCount, validYear, advance.amount, countNum, yearNum, monthNum]
  );

  const canSubmit = validCount && validYear;

  const submit = async (event) => {
    event.preventDefault();
    if (!canSubmit || submitting) return;

    setSubmitting(true);
    setError(null);

    try {
      const res = await approveSalaryAdvanceRequest(advance._id, {
        installmentsCount: countNum,
        startPeriod: { year: yearNum, month: monthNum },
      });
      onDone(res.data, res, 'approve');
    } catch (err) {
      const data = err.response?.data;
      setError({
        message: data?.message || tr('errors.action', 'The action failed. Please try again.'),
        maxMonthlyDeduction: data?.maxMonthlyDeduction,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell
      size="md"
      icon="fa-check-circle"
      title={tr('approve.title', 'Approve advance request')}
      busy={submitting}
      onClose={onClose}
      footer={(
        <>
          <button type="button" className="btn btn-secondary" disabled={submitting} onClick={onClose}>
            {tr('close', 'Close')}
          </button>
          <button type="submit" form="advance-approve-form" className="btn btn-success" disabled={!canSubmit || submitting}>
            {submitting
              ? <span className="spinner-border spinner-border-sm me-1" />
              : <i className="fas fa-check me-1" />}
            {tr('approve.confirm', 'Approve')}
          </button>
        </>
      )}
    >
      <form id="advance-approve-form" onSubmit={submit}>
        {error && (
          <div className="alert alert-danger py-2 small">
            <i className="fas fa-exclamation-circle me-2" />
            {error.message}
            {error.maxMonthlyDeduction != null && (
              <div className="mt-1">
                {tr('form.maxMonthly', 'Maximum monthly deduction for this employee: {{amount}}', {
                  amount: money(error.maxMonthlyDeduction),
                })}
              </div>
            )}
          </div>
        )}

        <div className="border rounded-3 p-3 mb-3 bg-light">
          <div className="fw-semibold">{advance.user?.name}</div>
          <div className="fs-5 fw-bold">{money(advance.amount)}</div>
          {advance.preferredInstallments && (
            <div className="small text-muted">
              {tr('approve.preferred', 'Employee prefers {{count}} installment(s)', { count: advance.preferredInstallments })}
            </div>
          )}
          {advance.reason && <div className="small mt-1">“{advance.reason}”</div>}
        </div>

        <div className="row g-3">
          <div className="col-12">
            <label className="form-label small fw-semibold mb-1">{tr('form.installments', 'Installments')}</label>
            <input
              type="number" min="1" max={settings.maxInstallments} step="1"
              className={`form-control form-control-sm ${count !== '' && !validCount ? 'is-invalid' : ''}`}
              value={count}
              onChange={(e) => setCount(e.target.value)}
            />
            <div className="form-text">
              {tr('form.maxInstallments', 'Up to {{max}} installments', { max: settings.maxInstallments })}
            </div>
          </div>

          <div className="col-7">
            <label className="form-label small fw-semibold mb-1">{tr('form.startMonth', 'First deduction month')}</label>
            <select className="form-select form-select-sm" value={month} onChange={(e) => setMonth(e.target.value)}>
              {MONTHS.map((m) => <option key={m} value={m}>{monthName(m)}</option>)}
            </select>
          </div>

          <div className="col-5">
            <label className="form-label small fw-semibold mb-1">{tr('form.year', 'Year')}</label>
            <input
              type="number" min="2000" max="2100"
              className="form-control form-control-sm"
              value={year}
              onChange={(e) => setYear(e.target.value)}
            />
          </div>
        </div>

        <div className="alert alert-light border small mt-3 mb-0">
          <i className="fas fa-info-circle me-2 text-primary" />
          {tr('approve.hint', 'After approval, record the disbursement once the money is actually paid. Deductions start only after that.')}
        </div>

        {schedule.length > 0 && (
          <div className="mt-3">
            <div className="fw-semibold small mb-2">
              <i className="fas fa-calendar-alt me-1 text-primary" />{tr('form.schedule', 'Deduction schedule')}
            </div>
            <div className="table-responsive" style={{ maxHeight: 200 }}>
              <table className="table table-sm table-bordered mb-0">
                <tbody>
                  {schedule.map((row) => (
                    <tr key={`${row.year}-${row.month}`}>
                      <td>{periodLabel(row.year, row.month)}</td>
                      <td className="text-end">{money(row.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </form>
    </ModalShell>
  );
}