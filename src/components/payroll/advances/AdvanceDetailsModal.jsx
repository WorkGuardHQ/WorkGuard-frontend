// src/components/payroll/advances/AdvanceDetailsModal.jsx
import { useEffect, useState } from 'react';
import { getSalaryAdvanceById } from '../../../services/salaryAdvance.api';
import { formatDisplayDate } from '../../../helpers/timezone';
import ProfileAvatar from '../../common/ProfileAvatar';
import ModalShell from './ModalShell';
import AdvanceStatusBadge from './AdvanceStatusBadge';
import InstallmentsTable from './InstallmentsTable';
import { useAdvanceT } from './useAdvanceHooks';
import { DISBURSEMENT_METHODS, SETTLEMENT_METHODS, money, periodLabel } from './advanceUi';
import AttachmentPanel from '../../attachments/AttachmentPanel';
/**
 * Shows the list row immediately, then merges the full record
 * (approver / disburser / rejecter names) fetched by id.
 */
export default function AdvanceDetailsModal({ advance, tz, onClose, onAction }) {
  const tr = useAdvanceT();
  const [full, setFull] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getSalaryAdvanceById(advance._id)
      .then((res) => { if (!cancelled) setFull(res.data); })
      .catch(() => {}); // the list row is enough if this fails
    return () => { cancelled = true; };
  }, [advance._id]);

  const a = { ...advance, ...(full || {}), user: advance.user };
  const when = (date) => (date ? formatDisplayDate(date, tz) : '—');
  const hasSchedule = Array.isArray(a.installments) && a.installments.length > 0;

  const Fact = ({ label, children }) => (
    <div className="col-6 col-md-4">
      <div className="text-muted small">{label}</div>
      <div className="fw-semibold">{children ?? '—'}</div>
    </div>
  );

  return (
    <ModalShell
      title={tr('details.title', 'Advance details')}
      onClose={onClose}
      footer={(
        <>
          {a.status === 'requested' && (
            <>
              <button className="btn btn-success" onClick={() => onAction('approve', a)}>
                <i className="fas fa-check me-1" />{tr('actions.approve', 'Approve')}
              </button>
              <button className="btn btn-outline-danger" onClick={() => onAction('reject', a)}>
                <i className="fas fa-times me-1" />{tr('actions.reject', 'Reject')}
              </button>
            </>
          )}
          {a.status === 'approved' && (
            <button className="btn btn-primary" onClick={() => onAction('disburse', a)}>
              <i className="fas fa-hand-holding-usd me-1" />{tr('actions.disburse', 'Record disbursement')}
            </button>
          )}
          {['approved', 'disbursed'].includes(a.status) && (
            <button className="btn btn-outline-danger" onClick={() => onAction('cancel', a)}>
              <i className="fas fa-ban me-1" />{tr('actions.cancel', 'Cancel')}
            </button>
          )}
          <button className="btn btn-secondary ms-auto" onClick={onClose}>{tr('close', 'Close')}</button>
        </>
      )}
    >
      <div className="d-flex align-items-center gap-3 mb-3">
        <ProfileAvatar name={a.user?.name} src={a.user?.avatar?.sm} userId={a.user?._id} size={48} />
        <div className="flex-grow-1">
          <div className="fw-bold">{a.user?.name}</div>
          <div className="text-muted small">{a.user?.email}</div>
        </div>
        <AdvanceStatusBadge status={a.status} />
      </div>

      <div className="row g-3 mb-3">
        <Fact label={tr('table.amount', 'Amount')}>{money(a.amount)}</Fact>
        <Fact label={tr('table.installments', 'Installments')}>
          {a.installmentsCount ?? (a.preferredInstallments
            ? tr('details.preferredShort', '{{count}} (requested)', { count: a.preferredInstallments })
            : '—')}
        </Fact>
        <Fact label={tr('table.startPeriod', 'First deduction')}>
          {periodLabel(a.startPeriod?.year, a.startPeriod?.month)}
        </Fact>
        {hasSchedule && (
          <>
            <Fact label={tr('table.deducted', 'Deducted')}>
              <span className="text-success">{money(a.deductedAmount)}</span>
            </Fact>
            <Fact label={tr('table.remaining', 'Remaining')}>
              <span className={a.remainingAmount > 0 ? 'text-danger' : ''}>{money(a.remainingAmount)}</span>
            </Fact>
          </>
        )}
        <Fact label={tr('details.reason', 'Reason')}>{a.reason}</Fact>
        {a.requestedAt && (
          <Fact label={tr('details.requestedAt', 'Requested')}>{when(a.requestedAt)}</Fact>
        )}
        {a.approvedAt && (
          <Fact label={tr('details.approved', 'Approved')}>
            {when(a.approvedAt)}{a.approvedBy?.name ? ` · ${a.approvedBy.name}` : ''}
          </Fact>
        )}
        {a.disbursedAt && (
          <Fact label={tr('details.disbursed', 'Disbursed')}>
            {when(a.disbursedAt)}{a.disbursedBy?.name ? ` · ${a.disbursedBy.name}` : ''}
          </Fact>
        )}
        {a.disbursementMethod && (
          <Fact label={tr('details.method', 'Payment method')}>
            {tr(`method.${a.disbursementMethod}`, DISBURSEMENT_METHODS[a.disbursementMethod])}
          </Fact>
        )}
      </div>

      {a.status === 'rejected' && a.rejection && (
        <div className="alert alert-danger small">
          <div className="fw-semibold mb-1">
            <i className="fas fa-times-circle me-1" />{tr('details.rejection', 'Rejected')}
            {' · '}{when(a.rejection.at)}{a.rejection.by?.name ? ` · ${a.rejection.by.name}` : ''}
          </div>
          <div>{a.rejection.reason}</div>
        </div>
      )}

      {a.status === 'cancelled' && a.cancellation && (
        <div className="alert alert-secondary small">
          <div className="fw-semibold mb-1">
            <i className="fas fa-ban me-1" />{tr('details.cancellation', 'Cancellation')}
            {' · '}{when(a.cancellation.at)}{a.cancellation.by?.name ? ` · ${a.cancellation.by.name}` : ''}
          </div>
          <div>{a.cancellation.reason}</div>
          {a.cancellation.settlementMethod && (
            <div className="mt-1">
              {tr('details.settlement', 'Settlement')}:{' '}
              {tr(`settlement.${a.cancellation.settlementMethod}`, SETTLEMENT_METHODS[a.cancellation.settlementMethod])}
              {' — '}{money(a.cancellation.remainingAmount)}
            </div>
          )}
        </div>
      )}


{['approved', 'disbursed', 'completed'].includes(a.status) && (
  <AttachmentPanel subjectType="advance" subjectId={a._id} categories={['advance_proof']}
    title={tr('details.proof', 'Transfer proof')} />
)}


      {hasSchedule && (
        <>
          <div className="fw-semibold small mb-2">
            <i className="fas fa-calendar-alt me-1 text-primary" />{tr('details.schedule', 'Installments')}
          </div>
          <InstallmentsTable installments={a.installments} />
        </>
      )}
    </ModalShell>
  );
}