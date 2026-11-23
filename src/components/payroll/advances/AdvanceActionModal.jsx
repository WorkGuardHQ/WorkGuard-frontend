// src/components/payroll/advances/AdvanceActionModal.jsx
import { useState } from 'react';
import {
  cancelSalaryAdvance,
  disburseSalaryAdvance,
  rejectSalaryAdvanceRequest,
} from '../../../services/salaryAdvance.api';
import ModalShell from './ModalShell';
import { useAdvanceT } from './useAdvanceHooks';
import { DISBURSEMENT_METHODS, SETTLEMENT_METHODS, apiError, money } from './advanceUi';

/**
 * mode 'disburse' → record that the money was actually paid out
 * mode 'cancel'   → cancel before payout, or settle the remaining balance after payout
 * mode 'reject'   → reject an employee request (reason is shown to the employee)
 *
 * onDone(updatedAdvance, fullResponse, mode)
 */
export default function AdvanceActionModal({ mode, advance, onClose, onDone }) {
  const tr = useAdvanceT();
  const isCancel = mode === 'cancel';
  const isReject = mode === 'reject';
  const needsSettlement = isCancel && advance.status === 'disbursed';

  const [method, setMethod] = useState('');
  const [settlementMethod, setSettlementMethod] = useState('');
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const canSubmit = isReject
    ? reason.trim().length > 0
    : isCancel
      ? reason.trim().length > 0 && (!needsSettlement || !!settlementMethod)
      : true;

  const submit = async (event) => {
    event.preventDefault();
    if (!canSubmit || submitting) return;

    setSubmitting(true);
    setError(null);

    try {
      let res;
      if (isReject) {
        res = await rejectSalaryAdvanceRequest(advance._id, { reason: reason.trim() });
      } else if (isCancel) {
        res = await cancelSalaryAdvance(advance._id, {
          reason: reason.trim(),
          settlementMethod: needsSettlement ? settlementMethod : undefined,
          settlementNote: note.trim() || undefined,
        });
      } else {
        res = await disburseSalaryAdvance(advance._id, {
          method: method || undefined,
          note: note.trim() || undefined,
        });
      }

      onDone(res.data, res, mode);
    } catch (err) {
      setError(apiError(err, tr('errors.action', 'The action failed. Please try again.')));
    } finally {
      setSubmitting(false);
    }
  };

  const title = isReject
    ? tr('reject.title', 'Reject request')
    : isCancel
      ? tr('cancel.title', 'Cancel advance')
      : tr('disburse.title', 'Record disbursement');

  const confirmLabel = isReject
    ? tr('reject.confirm', 'Reject request')
    : isCancel
      ? tr('cancel.confirm', 'Cancel advance')
      : tr('disburse.confirm', 'Confirm disbursement');

  return (
    <ModalShell
      size="md"
      icon={isReject ? 'fa-times-circle' : isCancel ? 'fa-ban' : 'fa-hand-holding-usd'}
      title={title}
      busy={submitting}
      onClose={onClose}
      footer={(
        <>
          <button type="button" className="btn btn-secondary" disabled={submitting} onClick={onClose}>
            {tr('close', 'Close')}
          </button>
          <button
            type="submit"
            form="advance-action-form"
            className={`btn ${isCancel || isReject ? 'btn-danger' : 'btn-primary'}`}
            disabled={!canSubmit || submitting}
          >
            {submitting && <span className="spinner-border spinner-border-sm me-1" />}
            {confirmLabel}
          </button>
        </>
      )}
    >
      <form id="advance-action-form" onSubmit={submit}>
        {error && (
          <div className="alert alert-danger py-2 small">
            <i className="fas fa-exclamation-circle me-2" />{error}
          </div>
        )}

        <div className="text-muted small mb-3">
          <strong>{advance.user?.name}</strong> · {money(advance.amount)}
        </div>

        {!isCancel && !isReject && (
          <>
            <div className="alert alert-info py-2 small">
              {tr(
                'disburse.hint',
                'Confirm only after the employee has actually received the money. Installments start being deducted from payroll once this is recorded.'
              )}
            </div>

            <label className="form-label small fw-semibold mb-1">{tr('disburse.method', 'Payment method')}</label>
            <select className="form-select form-select-sm mb-3" value={method} onChange={(e) => setMethod(e.target.value)}>
              <option value="">{tr('disburse.methodNone', 'Not specified')}</option>
              {Object.entries(DISBURSEMENT_METHODS).map(([key, label]) => (
                <option key={key} value={key}>{tr(`method.${key}`, label)}</option>
              ))}
            </select>
          </>
        )}

        {isReject && (
          <>
            <div className="alert alert-warning py-2 small">
              {tr('reject.hint', 'The employee will be notified and will see this reason.')}
            </div>
            <label className="form-label small fw-semibold mb-1">{tr('reject.reason', 'Reason for rejection')}</label>
            <textarea
              rows={3} maxLength={500} autoFocus
              className="form-control form-control-sm"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </>
        )}

        {isCancel && (
          <>
            <div className={`alert ${needsSettlement ? 'alert-warning' : 'alert-info'} py-2 small`}>
              {needsSettlement
                ? tr(
                    'cancel.hintDisbursed',
                    'This advance was already paid out. Remaining balance to settle: {{amount}}. Nothing is deleted — the cancellation and settlement are recorded.',
                    { amount: money(advance.remainingAmount) }
                  )
                : tr('cancel.hintApproved', 'No money was paid out yet, so there is nothing to settle.')}
            </div>

            <label className="form-label small fw-semibold mb-1">{tr('cancel.reason', 'Reason for cancelling')}</label>
            <textarea
              rows={2} maxLength={500}
              className="form-control form-control-sm mb-3"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />

            {needsSettlement && (
              <>
                <label className="form-label small fw-semibold mb-1">{tr('cancel.settlementMethod', 'How is the balance settled?')}</label>
                <select
                  className="form-select form-select-sm mb-3"
                  value={settlementMethod}
                  onChange={(e) => setSettlementMethod(e.target.value)}
                >
                  <option value="">—</option>
                  {Object.entries(SETTLEMENT_METHODS).map(([key, label]) => (
                    <option key={key} value={key}>{tr(`settlement.${key}`, label)}</option>
                  ))}
                </select>
              </>
            )}
          </>
        )}

        {!isReject && (
          <>
            <label className="form-label small fw-semibold mb-1">
              {isCancel ? tr('cancel.settlementNote', 'Note (optional)') : tr('disburse.note', 'Note (optional)')}
            </label>
            <input
              type="text" maxLength={500}
              className="form-control form-control-sm"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </>
        )}
      </form>
    </ModalShell>
  );
}