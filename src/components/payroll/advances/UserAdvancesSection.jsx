// src/components/payroll/advances/UserAdvancesSection.jsx
//
// Admin view of ONE employee's salary advances (UserProfile).
// Backend enforces scope (403 outside the admin's scope); buttons mirror the status machine.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { getSalaryAdvances, getAdvanceSettings } from '../../../services/salaryAdvance.api';
import { formatDisplayDate } from '../../../helpers/timezone';
import Toast from '../../ui/Toast';
import AdvanceStatusBadge from './AdvanceStatusBadge';
import AdvanceDetailsModal from './AdvanceDetailsModal';
import AdvanceApproveModal from './AdvanceApproveModal';
import AdvanceActionModal from './AdvanceActionModal';
import AdvanceFormModal from './AdvanceFormModal';
import { useAdvanceT } from './useAdvanceHooks';
import { ADVANCE_STATUS, BROWSER_TZ, money, periodLabel } from './advanceUi';

const PAGE_SIZE = 5;
const FILTERS = ['all', 'requested', 'approved', 'disbursed', 'completed', 'cancelled', 'rejected'];

function Stat({ icon, color, label, value }) {
  return (
    <div className="col-6 col-lg-3">
      <div className={`rounded-3 p-3 h-100 border border-${color} border-opacity-25 bg-${color} bg-opacity-10`}>
        <div className={`small text-${color} mb-1`}>
          <i className={`fas ${icon} me-1`} />{label}
        </div>
        <div className="fw-bold fs-5">{value}</div>
      </div>
    </div>
  );
}

export default function UserAdvancesSection({ userId, user }) {
  const tr = useAdvanceT();

  const [advances, setAdvances] = useState([]);
  const [settings, setSettings] = useState(null);
  const [tz, setTz] = useState(BROWSER_TZ);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState(null);

  // modal: { type: 'details' | 'approve' | 'reject' | 'disburse' | 'cancel' | 'create', advance? }
  const [modal, setModal] = useState(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const res = await getSalaryAdvances({ userId, limit: 50 });
      setAdvances(Array.isArray(res?.data) ? res.data : []);
      if (res?.meta?.timezone) setTz(res.meta.timezone);
    } catch (err) {
      setAdvances([]);
      setError(err?.response?.status === 403 ? 'forbidden' : 'failed');
    } finally {
      setLoaded(true);
    }
  }, [userId]);

  useEffect(() => { setLoaded(false); load(); }, [load]);

 useEffect(() => {
  let cancelled = false;
  getAdvanceSettings()
    .then((res) => { if (!cancelled) setSettings(res?.data ?? null); })
    .catch(() => {});
  return () => { cancelled = true; };
}, []);

  useEffect(() => { setPage(1); }, [filter]);

  const stats = useMemo(() => {
    const paidOut = advances.filter((a) => ['disbursed', 'completed'].includes(a.status));
    return {
      total: paidOut.reduce((s, a) => s + (Number(a.amount) || 0), 0),
      deducted: paidOut.reduce((s, a) => s + (Number(a.deductedAmount) || 0), 0),
      remaining: advances
        .filter((a) => a.status === 'disbursed')
        .reduce((s, a) => s + (Number(a.remainingAmount) || 0), 0),
      pending: advances.filter((a) => ['requested', 'approved'].includes(a.status)).length,
    };
  }, [advances]);

  const counts = useMemo(() => {
    const c = { all: advances.length };
    advances.forEach((a) => { c[a.status] = (c[a.status] || 0) + 1; });
    return c;
  }, [advances]);

  const filtered = useMemo(
    () => (filter === 'all' ? advances : advances.filter((a) => a.status === filter)),
    [advances, filter]
  );
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const closeModal = () => setModal(null);
  const openAction = (type, advance) => setModal({ type, advance });

  const handleDone = (_updated, res, mode) => {
    const messages = {
      approve:  tr('userSection.toast.approved', 'Request approved. Record the disbursement once the money is paid.'),
      reject:   tr('userSection.toast.rejected', 'Request rejected.'),
      disburse: tr('userSection.toast.disbursed', 'Disbursement recorded.'),
      cancel:   tr('userSection.toast.cancelled', 'Advance cancelled.'),
    };
    let message = messages[mode];
    if (res?.refreshedDraftRuns > 0) {
      message += ' ' + tr('userSection.toast.draftsUpdated', '{{count}} draft payroll(s) updated.', {
        count: res.refreshedDraftRuns,
      });
    }
    setToast({ type: 'success', message });
    closeModal();
    load();
  };

  const handleCreated = () => {
    setToast({ type: 'success', message: tr('userSection.toast.created', 'Advance created.') });
    closeModal();
    setFilter('all');
    load();
  };

  if (!loaded) {
    return (
      <div className="text-center text-muted small py-4">
        <span className="spinner-border spinner-border-sm me-2" />
        {tr('userSection.loading', 'Loading...')}
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger small mb-0">
        <i className="fas fa-exclamation-circle me-2" />
        {error === 'forbidden'
          ? tr('userSection.forbidden', "You don't have permission to view this employee's advances.")
          : tr('errors.action', 'The action failed. Please try again.')}
      </div>
    );
  }

  const canCreate = !!settings?.enabled;

  return (
    <div>
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h6 className="fw-bold mb-0">
          <i className="fas fa-hand-holding-usd me-2 text-primary" />
          {tr('userSection.title', 'Salary advances')}
        </h6>
        <button
          className="btn btn-sm btn-primary"
          disabled={!canCreate}
          title={!settings
            ? undefined
            : !settings.enabled
              ? tr('userSection.disabled', 'Salary advances are disabled for this company')
              : undefined}
          onClick={() => setModal({ type: 'create' })}
        >
          <i className="fas fa-plus me-1" />{tr('userSection.new', 'New advance')}
        </button>
      </div>

      {/* Stats */}
      {advances.length > 0 && (
        <div className="row g-2 mb-3">
          <Stat icon="fa-coins" color="primary" label={tr('userSection.stats.total', 'Total advanced')} value={money(stats.total)} />
          <Stat icon="fa-check-circle" color="success" label={tr('table.deducted', 'Deducted')} value={money(stats.deducted)} />
          <Stat icon="fa-hourglass-half" color="danger" label={tr('table.remaining', 'Remaining')} value={money(stats.remaining)} />
          <Stat icon="fa-clock" color="warning" label={tr('userSection.stats.pending', 'Needs action')} value={stats.pending} />
        </div>
      )}

      {/* Filters */}
      {advances.length > 0 && (
        <div className="d-flex flex-wrap gap-1 mb-3">
          {FILTERS.filter((f) => f === 'all' || counts[f]).map((f) => (
            <button
              key={f}
              type="button"
              className={`btn btn-sm rounded-pill ${filter === f ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => setFilter(f)}
            >
              {f === 'all'
                ? tr('userSection.filter.all', 'All')
                : tr(`status.${f}`, ADVANCE_STATUS[f].label)}
              <span className="ms-1 opacity-75">({counts[f] || 0})</span>
            </button>
          ))}
        </div>
      )}

      {/* Empty */}
      {!advances.length && (
        <div className="text-center text-muted py-4">
          <i className="fas fa-inbox fa-2x d-block mb-2 opacity-25" />
          <div className="small">{tr('userSection.empty', 'No salary advances for this employee yet.')}</div>
        </div>
      )}

      {/* Cards */}
      <div className="row g-3">
        {visible.map((a) => {
          const progress = a.amount > 0
            ? Math.min(100, Math.round(((Number(a.deductedAmount) || 0) / a.amount) * 100))
            : 0;
          const showProgress = ['disbursed', 'completed'].includes(a.status);

          return (
            <div className="col-12 col-xl-6" key={a._id}>
              <div className="border rounded-3 p-3 h-100 d-flex flex-column shadow-sm bg-white">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <div className="fw-bold fs-5">{money(a.amount)}</div>
                    <div className="text-muted small">
                      {a.startPeriod?.year
                        ? <>{tr('my.firstDeduction', 'First deduction')}: {periodLabel(a.startPeriod.year, a.startPeriod.month)}
                            {a.installmentsCount ? <> · {a.installmentsCount} {tr('table.installments', 'Installments')}</> : null}</>
                        : a.requestedAt
                          ? <>{tr('my.requestedOn', 'Requested on')}: {formatDisplayDate(a.requestedAt, tz)}</>
                          : null}
                    </div>
                  </div>
                  <AdvanceStatusBadge status={a.status} />
                </div>

                {a.reason && (
                  <div className="small text-muted mb-2 text-truncate" title={a.reason}>
                    <i className="fas fa-quote-left me-1 opacity-50" />{a.reason}
                  </div>
                )}

                {showProgress && (
                  <div className="mb-2">
                    <div className="progress mb-1" style={{ height: 8 }}>
                      <div className="progress-bar bg-success" style={{ width: `${progress}%` }} />
                    </div>
                    <div className="d-flex justify-content-between small">
                      <span className="text-success">{tr('table.deducted', 'Deducted')}: {money(a.deductedAmount)}</span>
                      <span className={a.remainingAmount > 0 ? 'text-danger' : 'text-muted'}>
                        {tr('table.remaining', 'Remaining')}: {money(a.remainingAmount)}
                      </span>
                    </div>
                  </div>
                )}

                {/* Actions — which buttons show depends on the status */}
                <div className="d-flex flex-wrap gap-2 mt-auto pt-2 border-top">
                  <button className="btn btn-sm btn-outline-secondary" onClick={() => openAction('details', a)}>
                    <i className="fas fa-eye me-1" />{tr('userSection.details', 'Details')}
                  </button>

                  {a.status === 'requested' && (
                    <>
                      <button className="btn btn-sm btn-success" disabled={!settings} onClick={() => openAction('approve', a)}>
                        <i className="fas fa-check me-1" />{tr('actions.approve', 'Approve')}
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => openAction('reject', a)}>
                        <i className="fas fa-times me-1" />{tr('actions.reject', 'Reject')}
                      </button>
                    </>
                  )}

                  {a.status === 'approved' && (
                    <button className="btn btn-sm btn-primary" onClick={() => openAction('disburse', a)}>
                      <i className="fas fa-hand-holding-usd me-1" />{tr('actions.disburse', 'Record disbursement')}
                    </button>
                  )}

                  {['approved', 'disbursed'].includes(a.status) && (
                    <button className="btn btn-sm btn-outline-danger ms-auto" onClick={() => openAction('cancel', a)}>
                      <i className="fas fa-ban me-1" />{tr('actions.cancel', 'Cancel')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination (client-side: one employee rarely has more than a few) */}
      {pages > 1 && (
        <div className="d-flex justify-content-between align-items-center mt-3">
          <div className="text-muted small">
            {tr('pageOf', 'Page {{page}} of {{pages}} — {{total}} records', {
              page, pages, total: filtered.length,
            })}
          </div>
          <ul className="pagination pagination-sm mb-0">
            <li className={`page-item ${page <= 1 ? 'disabled' : ''}`}>
              <button className="page-link" onClick={() => setPage((p) => p - 1)}>‹</button>
            </li>
            <li className={`page-item ${page >= pages ? 'disabled' : ''}`}>
              <button className="page-link" onClick={() => setPage((p) => p + 1)}>›</button>
            </li>
          </ul>
        </div>
      )}

      {/* Modals */}
      {modal?.type === 'details' && (
        <AdvanceDetailsModal
          advance={modal.advance}
          tz={tz}
          onClose={closeModal}
          onAction={openAction}
        />
      )}

      {modal?.type === 'approve' && settings && (
        <AdvanceApproveModal
          advance={modal.advance}
          settings={settings}
          onClose={closeModal}
          onDone={handleDone}
        />
      )}

      {['reject', 'disburse', 'cancel'].includes(modal?.type) && (
        <AdvanceActionModal
          mode={modal.type}
          advance={modal.advance}
          onClose={closeModal}
          onDone={handleDone}
        />
      )}

      {modal?.type === 'create' && settings && (
        <AdvanceFormModal
          settings={settings}
          initialEmployee={user ? { _id: user._id, name: user.name, email: user.email } : null}
          onClose={closeModal}
          onCreated={handleCreated}
        />
      )}

      {toast && (
        <Toast show type={toast.type} message={toast.message} onClose={() => setToast(null)} />
      )}
    </div>
  );
}