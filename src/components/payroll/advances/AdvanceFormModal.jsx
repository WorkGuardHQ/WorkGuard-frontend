// src/components/payroll/advances/AdvanceFormModal.jsx
import { useMemo, useState } from 'react';
import { createSalaryAdvance } from '../../../services/salaryAdvance.api';
import ModalShell from './ModalShell';
import EmployeePicker from './EmployeePicker';
import { useAdvanceT } from './useAdvanceHooks';
import {
  buildSchedulePreview,
  defaultStartPeriod,
  money,
  monthName,
  periodLabel,
} from './advanceUi';

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

/**
 * settings → { maxInstallmentPercent, maxInstallments }  (from GET /salary-advances/settings)
 */
export default function AdvanceFormModal({ settings, initialEmployee = null,  onClose, onCreated }) {
  const tr = useAdvanceT();
  const start = useMemo(defaultStartPeriod, []);

  const [employee, setEmployee] = useState(initialEmployee);
  const [amount, setAmount] = useState('');
  const [count, setCount] = useState('1');
  const [year, setYear] = useState(String(start.year));
  const [month, setMonth] = useState(String(start.month));
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const amountNum = Number(amount);
  const countNum = Number(count);
  const yearNum = Number(year);
  const monthNum = Number(month);

  const validCount =
    Number.isInteger(countNum) && countNum >= 1 && countNum <= settings.maxInstallments;
  const validYear = Number.isInteger(yearNum) && yearNum >= 2000 && yearNum <= 2100;

  const schedule = useMemo(
    () => (validCount && validYear && amountNum > 0
      ? buildSchedulePreview(amountNum, countNum, yearNum, monthNum)
      : []),
    [validCount, validYear, amountNum, countNum, yearNum, monthNum]
  );

  const canSubmit =
    !!employee && amountNum > 0 && validCount && validYear && reason.trim().length > 0;

  const submit = async (event) => {
    event.preventDefault();
    if (!canSubmit || submitting) return;

    setSubmitting(true);
    setError(null);

    try {
      const res = await createSalaryAdvance({
        userId: employee._id,
        amount: amountNum,
        installmentsCount: countNum,
        startPeriod: { year: yearNum, month: monthNum },
        reason: reason.trim(),
      });
      onCreated(res.data);
    } catch (err) {
      const data = err.response?.data;
      setError({
        message: data?.message || tr('errors.create', 'Failed to create the advance'),
        maxMonthlyDeduction: data?.maxMonthlyDeduction,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell
      title={tr('form.title', 'New salary advance')}
      busy={submitting}
      onClose={onClose}
      footer={(
        <>
          <button type="button" className="btn btn-secondary" disabled={submitting} onClick={onClose}>
            {tr('close', 'Close')}
          </button>
          <button type="submit" form="advance-form" className="btn btn-primary" disabled={!canSubmit || submitting}>
            {submitting
              ? <span className="spinner-border spinner-border-sm me-1" />
              : <i className="fas fa-check me-1" />}
            {tr('form.save', 'Create advance')}
          </button>
        </>
      )}
    >
      <form id="advance-form" onSubmit={submit}>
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

        <div className="row g-3">
          <div className="col-12">
            <label className="form-label small fw-semibold mb-1">{tr('form.employee', 'Employee')}</label>
            {/* <EmployeePicker value={employee} onChange={setEmployee} autoFocus /> */}

            <EmployeePicker value={employee} onChange={setEmployee} autoFocus={!initialEmployee} disabled={!!initialEmployee} />

          </div>

          <div className="col-6">
            <label className="form-label small fw-semibold mb-1">{tr('form.amount', 'Amount')}</label>
            <input
              type="number" min="0" step="0.01" inputMode="decimal"
              className="form-control form-control-sm"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          <div className="col-6">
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

          <div className="col-12">
            <label className="form-label small fw-semibold mb-1">{tr('form.reason', 'Reason')}</label>
            <textarea
              rows={2} maxLength={500}
              className="form-control form-control-sm"
              placeholder={tr('form.reasonPlaceholder', 'Why is this advance being granted?')}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
        </div>

        <div className="alert alert-light border small mt-3 mb-0">
          <i className="fas fa-info-circle me-2 text-primary" />
          {tr(
            'form.capHint',
            "Total monthly advance deductions can't exceed {{percent}}% of the employee's salary. If a month's net pay can't cover an installment, the remainder moves to the next month.",
            { percent: settings.maxInstallmentPercent }
          )}
        </div>

        {schedule.length > 0 && (
          <div className="mt-3">
            <div className="fw-semibold small mb-2">
              <i className="fas fa-calendar-alt me-1 text-primary" />
              {tr('form.schedule', 'Deduction schedule')}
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
                <tfoot className="table-light fw-bold">
                  <tr>
                    <td>{tr('form.total', 'Total')}</td>
                    <td className="text-end">{money(amountNum)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        )}
      </form>
    </ModalShell>
  );
}