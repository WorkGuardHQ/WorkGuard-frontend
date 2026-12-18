// src/components/payroll/advances/MyAdvancesSection.jsx
//
// Employee self-service. Renders nothing while loading, or when the employee has no
// advances AND requests are closed, so it never adds empty clutter to the payroll page.
import { useCallback, useEffect, useState } from 'react';
import { getMySalaryAdvances, withdrawMySalaryAdvance } from '../../../services/salaryAdvance.api';
import { formatDisplayDate } from '../../../helpers/timezone';
import AdvanceStatusBadge from './AdvanceStatusBadge';
import InstallmentsTable from './InstallmentsTable';
import MyAdvanceRequestModal from './MyAdvanceRequestModal';
import Toast from '../../ui/Toast';
import { useAdvanceT } from './useAdvanceHooks';
import { BROWSER_TZ, apiError, money, periodLabel } from './advanceUi';
import AttachmentPanel from '../../attachments/AttachmentPanel'
export default function MyAdvancesSection() {
  const tr = useAdvanceT();
  const PAGE_SIZE = 5;

  const [advances, setAdvances] = useState([]);
  const [options, setOptions] = useState({ canRequest: false, maxInstallments: 1 });
  const [tz, setTz] = useState(BROWSER_TZ);
  const [loaded, setLoaded] = useState(false);
  const [showRequest, setShowRequest] = useState(false);
  const [withdrawingId, setWithdrawingId] = useState(null);
  const [toast, setToast] = useState(null);

  const [page, setPage] = useState(1);
const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
const [hasPending, setHasPending] = useState(false);

const reload = () => { if (page === 1) load(1); else setPage(1); };

const load = useCallback(async (targetPage) => {
  try {
    const res = await getMySalaryAdvances({ page: targetPage, limit: PAGE_SIZE });
    const list = Array.isArray(res?.data) ? res.data : [];
    setAdvances(list);
    setPagination(res?.pagination || { page: 1, pages: 1, total: list.length });
    if (res?.meta?.timezone) setTz(res.meta.timezone);
    if (res?.requestOptions) setOptions(res.requestOptions);
    // الطلب المعلق هو الأحدث دايمًا → موجود في الصفحة الأولى فقط
    if (targetPage === 1) setHasPending(list.some((a) => a.status === 'requested'));
  } catch {
    setAdvances([]);
  } finally {
    setLoaded(true);
  }
}, []);

useEffect(() => { load(page); }, [load, page]);

  const withdraw = async (advance) => {
    if (!window.confirm(tr('my.withdrawConfirm', 'Withdraw this request?'))) return;

    setWithdrawingId(advance._id);
    try {
      await withdrawMySalaryAdvance(advance._id);
      setToast({ type: 'success', message: tr('toast.withdrawn', 'Request withdrawn.') });
      await load(page);
    } catch (err) {
      setToast({ type: 'error', message: apiError(err, tr('errors.action', 'The action failed. Please try again.')) });
      reload(); // the admin may have answered in the meantime
    } finally {
      setWithdrawingId(null);
    }
  };

  const handleSubmitted = () => {
    setShowRequest(false);
    setToast({ type: 'success', message: tr('toast.requestSent', 'Request submitted. You will be notified of the decision.') });
    reload();
  };

  
if (!loaded) return null;
if (!advances.length && !options.canRequest)
  return <div className="text-muted small">{tr('my.unavailable', 'Salary advances are not available.')}</div>;

  return (
    <div >
      <div className="d-flex justify-content-between align-items-center mb-3 gap-2 flex-wrap">
        <h6 className="fw-bold mb-0">
          <i className="fas fa-hand-holding-usd me-2 text-primary" />
          {tr('my.title', 'My salary advances')}
        </h6>

        {options.canRequest && (
          <button
            className="btn btn-sm btn-primary"
            disabled={hasPending}
            title={hasPending ? tr('my.pendingNote', 'You already have a request waiting for review') : undefined}
            onClick={() => setShowRequest(true)}
          >
            <i className="fas fa-plus me-1" />{tr('my.request', 'Request an advance')}
          </button>
        )}
      </div>

      {!advances.length && (
        <div className="text-muted small">{tr('my.empty', 'You have no salary advances yet.')}</div>
      )}

      <div className="row g-3">
        {advances.map((a) => {
          const progress = a.amount > 0 ? Math.min(100, Math.round((a.deductedAmount / a.amount) * 100)) : 0;
          const hasSchedule = a.installments?.length > 0;

          return (
            <div className="col-12 col-lg-6" key={a._id}>
              <div className="border rounded-3 p-3 h-100">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <div className="fw-bold fs-5">{money(a.amount)}</div>

                    {a.startPeriod ? (
                      <div className="text-muted small">
                        {tr('my.firstDeduction', 'First deduction')}: {periodLabel(a.startPeriod.year, a.startPeriod.month)}
                        {a.disbursedAt && <> · {formatDisplayDate(a.disbursedAt, tz)}</>}
                      </div>
                    ) : a.requestedAt && (
                      <div className="text-muted small">
                        {tr('my.requestedOn', 'Requested on')}: {formatDisplayDate(a.requestedAt, tz)}
                      </div>
                    )}
                  </div>
                  <AdvanceStatusBadge status={a.status} />
                </div>

                {a.status === 'requested' && (
                  <div className="d-flex justify-content-between align-items-center small">
                    <span className="text-muted">
                      {tr('my.awaiting', 'Waiting for an administrator to review it.')}
                    </span>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      disabled={withdrawingId === a._id}
                      onClick={() => withdraw(a)}
                    >
                      {withdrawingId === a._id && <span className="spinner-border spinner-border-sm me-1" />}
                      {tr('my.withdraw', 'Withdraw')}
                    </button>
                  </div>
                )}

                {a.status === 'rejected' && a.rejectionReason && (
                  <div className="alert alert-danger py-2 small mb-0">
                    <strong>{tr('my.rejectedReason', 'Reason')}:</strong> {a.rejectionReason}
                  </div>
                )}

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


{['approved', 'disbursed', 'completed'].includes(a.status) && (
  <details className="advance-proof-section mt-3">
    <summary className="advance-proof-summary">
      <span>
        <i className="fas fa-paperclip me-2" />
        {tr('details.proof', 'Transfer proof')}
      </span>

      <span className="small text-muted">
        {tr('details.manageProof', 'View or upload proof')}
        <i className="fas fa-chevron-down ms-2" />
      </span>
    </summary>

    <div className="pt-3">
      <AttachmentPanel
        subjectType="advance"
        subjectId={a._id}
        categories={['advance_proof']}
        title={tr('details.proof', 'Transfer proof')}
        canDelete={false}
      />
    </div>
  </details>
)}
                {hasSchedule && (
                  <details>
                    <summary className="small text-primary" style={{ cursor: 'pointer' }}>
                      {tr('my.schedule', 'Installment schedule')}
                    </summary>
                    <div className="mt-2">
                      <InstallmentsTable installments={a.installments} />
                    </div>
                  </details>
                )}
              </div>
            </div>
          );
        })}
      </div>
{pagination.pages > 1 && (
  <div className="d-flex justify-content-between align-items-center mt-3">
    <div className="text-muted small">
      {tr('pageOf', 'Page {{page}} of {{pages}} — {{total}} records', {
        page, pages: pagination.pages, total: pagination.total,
      })}
    </div>
    <ul className="pagination pagination-sm mb-0">
      <li className={`page-item ${page <= 1 ? 'disabled' : ''}`}>
        <button className="page-link" onClick={() => setPage((p) => p - 1)}>‹</button>
      </li>
      <li className={`page-item ${page >= pagination.pages ? 'disabled' : ''}`}>
        <button className="page-link" onClick={() => setPage((p) => p + 1)}>›</button>
      </li>
    </ul>
  </div>
)}
      {showRequest && (
        <MyAdvanceRequestModal
          maxInstallments={options.maxInstallments}
          onClose={() => setShowRequest(false)}
          onSubmitted={handleSubmitted}
        />
      )}

      {toast && (
        <Toast show={true} type={toast.type} message={toast.message} onClose={() => setToast(null)} />
      )}
    </div>
  );
}