// src/components/payroll/advances/MyAdvanceRequestModal.jsx
import { useState } from 'react';
import { requestMySalaryAdvance } from '../../../services/salaryAdvance.api';
import ModalShell from './ModalShell';
import { useAdvanceT } from './useAdvanceHooks';
import { money } from './advanceUi';

/**
 * Employee submits a request: amount + reason (+ optional preferred installments).
 * The admin decides the final installments, so this is only a suggestion.
 */
export default function MyAdvanceRequestModal({ maxInstallments, onClose, onSubmitted }) {
  const tr = useAdvanceT();

  const [amount, setAmount] = useState('');
  const [preferred, setPreferred] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const amountNum = Number(amount);
  const prefNum = Number(preferred);
  const validPref = preferred === '' || (Number.isInteger(prefNum) && prefNum >= 1 && prefNum <= maxInstallments);
  const canSubmit = amountNum > 0 && validPref && reason.trim().length > 0;

  const submit = async (event) => {
    event.preventDefault();
    if (!canSubmit || submitting) return;

    setSubmitting(true);
    setError(null);

    try {
      const res = await requestMySalaryAdvance({
        amount: amountNum,
        reason: reason.trim(),
        preferredInstallments: preferred === '' ? undefined : prefNum,
      });
      onSubmitted(res.data);
    } catch (err) {
      const data = err.response?.data;
      setError({
        message: data?.message || tr('errors.action', 'The action failed. Please try again.'),
        maxAmount: data?.maxAmount,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell
      size="md"
      title={tr('my.requestTitle', 'Request a salary advance')}
      busy={submitting}
      onClose={onClose}
      footer={(
        <>
          <button type="button" className="btn btn-secondary" disabled={submitting} onClick={onClose}>
            {tr('close', 'Close')}
          </button>
          <button type="submit" form="my-advance-form" className="btn btn-primary" disabled={!canSubmit || submitting}>
            {submitting
              ? <span className="spinner-border spinner-border-sm me-1" />
              : <i className="fas fa-paper-plane me-1" />}
            {tr('my.submit', 'Submit request')}
          </button>
        </>
      )}
    >
      <form id="my-advance-form" onSubmit={submit}>
        {error && (
          <div className="alert alert-danger py-2 small">
            <i className="fas fa-exclamation-circle me-2" />
            {error.message}
            {error.maxAmount != null && (
              <div className="mt-1">
                {tr('my.maxAmount', 'Maximum allowed: {{amount}}', { amount: money(error.maxAmount) })}
              </div>
            )}
          </div>
        )}

        <div className="row g-3">
          <div className="col-6">
            <label className="form-label small fw-semibold mb-1">{tr('form.amount', 'Amount')}</label>
            <input
              type="number" min="0" step="0.01" inputMode="decimal" autoFocus
              className="form-control form-control-sm"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          <div className="col-6">
            <label className="form-label small fw-semibold mb-1">{tr('my.preferred', 'Preferred installments (optional)')}</label>
            <input
              type="number" min="1" max={maxInstallments} step="1"
              className={`form-control form-control-sm ${validPref ? '' : 'is-invalid'}`}
              value={preferred}
              onChange={(e) => setPreferred(e.target.value)}
            />
            <div className="form-text">
              {tr('form.maxInstallments', 'Up to {{max}} installments', { max: maxInstallments })}
            </div>
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold mb-1">{tr('form.reason', 'Reason')}</label>
            <textarea
              rows={3} maxLength={500}
              className="form-control form-control-sm"
              placeholder={tr('my.reasonPlaceholder', 'Why do you need this advance?')}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
        </div>

        <div className="alert alert-light border small mt-3 mb-0">
          <i className="fas fa-info-circle me-2 text-primary" />
          {tr('my.requestHint', 'Your request will be reviewed by an administrator, who decides the final installments and start month. You will be notified of the decision.')}
        </div>
      </form>
    </ModalShell>
  );
}