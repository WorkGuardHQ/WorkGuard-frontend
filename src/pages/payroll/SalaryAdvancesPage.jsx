// src/pages/payroll/SalaryAdvancesPage.jsx
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate,useSearchParams  } from 'react-router-dom';
import { getSalaryAdvances, getAdvanceSettings } from '../../services/salaryAdvance.api';
import Toast from '../../components/ui/Toast';
import ProfileAvatar from '../../components/common/ProfileAvatar';
import { isGlobalAdmin } from '../../helpers/auth';

import EmployeePicker from '../../components/payroll/advances/EmployeePicker';
import AdvanceStatusBadge from '../../components/payroll/advances/AdvanceStatusBadge';
import AdvanceFormModal from '../../components/payroll/advances/AdvanceFormModal';
import AdvanceApproveModal from '../../components/payroll/advances/AdvanceApproveModal';
import AdvanceActionModal from '../../components/payroll/advances/AdvanceActionModal';
import AdvanceDetailsModal from '../../components/payroll/advances/AdvanceDetailsModal';
import { useAdvanceT } from '../../components/payroll/advances/useAdvanceHooks';
import {
  ADVANCE_STATUS,
  BROWSER_TZ,
  apiError,
  money,
  periodLabel,
} from '../../components/payroll/advances/advanceUi';

import '../../style/payroll.css';
import '../../style/payroll-runs-list.css';

const PAGE_SIZE = 20;

export default function SalaryAdvancesPage() {
  const tr = useAdvanceT();
  const navigate = useNavigate();
  const isGlobal = isGlobalAdmin();

  const [searchParams] = useSearchParams();
const initialStatus = ADVANCE_STATUS[searchParams.get('status')] ? searchParams.get('status') : '';

const [filters, setFilters] = useState({ status: initialStatus, employee: null });
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [pendingCount, setPendingCount] = useState(0);
  const [tz, setTz] = useState(BROWSER_TZ);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState(null);
  const [modal, setModal] = useState(null); // { type: 'create'|'details'|'approve'|'reject'|'disburse'|'cancel', advance? }
  const [toast, setToast] = useState(null);

  const requestId = useRef(0); // ignore responses of superseded requests

  const load = useCallback(async (targetPage) => {
    const current = ++requestId.current;
    setLoading(true);

    try {
      const res = await getSalaryAdvances({
        page: targetPage,
        limit: PAGE_SIZE,
        status: filters.status || undefined,
        userId: filters.employee?._id || undefined,
      });

      if (current !== requestId.current) return;

      setItems(res.data || []);
      setPagination(res.pagination || { page: 1, pages: 1, total: 0 });
      if (res.meta?.timezone) setTz(res.meta.timezone);
    } catch (err) {
      if (current === requestId.current) {
        setToast({ type: 'error', message: apiError(err, tr('errors.load', 'Failed to load salary advances')) });
      }
    } finally {
      if (current === requestId.current) setLoading(false);
    }
  }, [filters.status, filters.employee?._id, tr]);

  // pending-requests counter (limit 1 → only the pagination total matters)
  const loadPending = useCallback(() => {
    getSalaryAdvances({ status: 'requested', limit: 1 })
      .then((res) => setPendingCount(res.pagination?.total || 0))
      .catch(() => {});
  }, []);

  useEffect(() => { load(page); }, [load, page]);
  useEffect(() => { loadPending(); }, [loadPending]);

  useEffect(() => {
    let cancelled = false;
    getAdvanceSettings()
      .then((res) => { if (!cancelled) setSettings(res.data); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const updateFilters = (patch) => {
    setFilters((f) => ({ ...f, ...patch }));
    setPage(1);
  };

  const closeModal = () => setModal(null);

  const handleCreated = () => {
    closeModal();
    setToast({ type: 'success', message: tr('toast.created', 'Advance created. Record the disbursement once the money is paid.') });
    if (page === 1) load(1); else setPage(1);
  };

  const handleActionDone = (_updated, res, mode) => {
    closeModal();

    const drafts = res?.refreshedDraftRuns || 0;
    const base = {
      approve:  tr('toast.approved', 'Request approved. Record the disbursement once the money is paid.'),
      reject:   tr('toast.rejected', 'Request rejected.'),
      cancel:   tr('toast.cancelled', 'Advance cancelled.'),
      disburse: tr('toast.disbursed', 'Disbursement recorded.'),
    }[mode];

    const message = [
      base,
      drafts > 0
        ? tr('toast.draftsUpdated', '{{count}} draft payroll(s) were updated.', { count: drafts })
        : null,
    ].filter(Boolean).join(' ');

    setToast({ type: 'success', message });
    load(page);
    loadPending();
  };

  const canCreate = !!settings?.enabled;

  return (
    <div className="container-fluid payroll-runs-page">

      {/* Header */}
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <h3 className="mb-0">
          <i className="fas fa-hand-holding-usd me-2 text-primary" />
          {tr('title', 'Salary Advances')}
        </h3>

        <div className="d-flex gap-2 flex-wrap">
          <button className="btn btn-outline-secondary btn-sm" onClick={() => navigate('/payroll')}>
            <i className="fas fa-file-invoice-dollar me-1" />{tr('backToPayroll', 'Payroll')}
          </button>

          {isGlobal && (
            <button className="btn btn-outline-secondary btn-sm" onClick={() => navigate('/salary-advances/settings')}>
              <i className="fas fa-cog me-1" />{tr('settings', 'Settings')}
            </button>
          )}

          <button
            className="btn btn-primary btn-sm"
            disabled={!canCreate}
            onClick={() => setModal({ type: 'create' })}
          >
            <i className="fas fa-plus me-1" />{tr('newAdvance', 'New advance')}
          </button>
        </div>
      </div>

      {settings && !settings.enabled && (
        <div className="alert alert-warning py-2 small">
          <i className="fas fa-exclamation-triangle me-2" />
          {tr('disabledNotice', 'Salary advances are disabled for this company. Existing advances keep being deducted.')}
        </div>
      )}

      {pendingCount > 0 && filters.status !== 'requested' && (
        <div className="alert alert-warning py-2 small d-flex justify-content-between align-items-center">
          <span>
            <i className="fas fa-clock me-2" />
            {tr('pending.banner', '{{count}} advance request(s) are waiting for your review.', { count: pendingCount })}
          </span>
          <button className="btn btn-sm btn-warning" onClick={() => updateFilters({ status: 'requested' })}>
            {tr('pending.view', 'Review')}
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="card mb-3 border-0 shadow-sm">
        <div className="card-body py-3">
          <div className="row g-2 align-items-end">
            <div className="col-12 col-sm-4 col-md-3">
              <label className="form-label small fw-semibold mb-1">{tr('filters.status', 'Status')}</label>
              <select
                className="form-select form-select-sm"
                value={filters.status}
                onChange={(e) => updateFilters({ status: e.target.value })}
              >
                <option value="">{tr('filters.all', 'All')}</option>
                {Object.entries(ADVANCE_STATUS).map(([key, cfg]) => (
                  <option key={key} value={key}>{tr(`status.${key}`, cfg.label)}</option>
                ))}
              </select>
            </div>

            <div className="col-12 col-sm-6 col-md-4">
              <label className="form-label small fw-semibold mb-1">{tr('filters.employee', 'Employee')}</label>
              <EmployeePicker
                value={filters.employee}
                onChange={(employee) => updateFilters({ employee })}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center py-5"><span className="spinner-border text-primary" /></div>
      ) : (
        <>
          <div className="table-responsive">
            <table className="table table-bordered table-hover align-middle prl-table">
              <thead className="table-light">
                <tr>
                  <th>{tr('table.employee', 'Employee')}</th>
                  <th className="text-end">{tr('table.amount', 'Amount')}</th>
                  <th className="text-center">{tr('table.installments', 'Installments')}</th>
                  <th>{tr('table.startPeriod', 'First deduction')}</th>
                  <th className="text-center">{tr('table.status', 'Status')}</th>
                  <th className="text-end">{tr('table.deducted', 'Deducted')}</th>
                  <th className="text-end">{tr('table.remaining', 'Remaining')}</th>
                  <th className="text-center">{tr('table.actions', 'Actions')}</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center text-muted py-5">
                      <i className="fas fa-inbox fa-2x mb-2 d-block opacity-25" />
                      {tr('empty', 'No salary advances found')}
                    </td>
                  </tr>
                ) : items.map((a) => (
                  <tr key={a._id}>
                    <td data-label={tr('table.employee', 'Employee')}>
                      <div className="d-flex align-items-center gap-2">
                        <ProfileAvatar name={a.user?.name} src={a.user?.avatar?.sm} userId={a.user?._id} size={36} />
                        <div>
                          <div className="fw-semibold">
                            {a.user?.name}
                            {a.source === 'employee_request' && (
                              <i
                                className="fas fa-user-edit ms-2 text-muted small"
                                title={tr('source.employee', 'Requested by the employee')}
                              />
                            )}
                          </div>
                          <div className="text-muted small">{a.user?.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="text-end fw-semibold" data-label={tr('table.amount', 'Amount')}>{money(a.amount)}</td>
                    <td className="text-center" data-label={tr('table.installments', 'Installments')}>
                      {a.installmentsCount ?? (a.preferredInstallments ? `(${a.preferredInstallments})` : '—')}
                    </td>
                    <td data-label={tr('table.startPeriod', 'First deduction')}>
                      {periodLabel(a.startPeriod?.year, a.startPeriod?.month)}
                    </td>
                    <td className="text-center" data-label={tr('table.status', 'Status')}>
                      <AdvanceStatusBadge status={a.status} />
                    </td>
                    <td className="text-end text-success" data-label={tr('table.deducted', 'Deducted')}>
                      {a.deductedAmount > 0 ? money(a.deductedAmount) : '—'}
                    </td>
                    <td className={`text-end ${a.remainingAmount > 0 ? 'text-danger fw-semibold' : 'text-muted'}`} data-label={tr('table.remaining', 'Remaining')}>
                      {a.remainingAmount > 0 ? money(a.remainingAmount) : '—'}
                    </td>
                    <td className="text-center text-nowrap">
                      <button
                        className="btn btn-sm btn-outline-primary me-1"
                        title={tr('actions.view', 'Details')}
                        onClick={() => setModal({ type: 'details', advance: a })}
                      >
                        <i className="fas fa-eye" />
                      </button>

                      {a.status === 'requested' && (
                        <>
                          <button
                            className="btn btn-sm btn-outline-success me-1"
                            title={tr('actions.approve', 'Approve')}
                            onClick={() => setModal({ type: 'approve', advance: a })}
                          >
                            <i className="fas fa-check" />
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            title={tr('actions.reject', 'Reject')}
                            onClick={() => setModal({ type: 'reject', advance: a })}
                          >
                            <i className="fas fa-times" />
                          </button>
                        </>
                      )}

                      {a.status === 'approved' && (
                        <button
                          className="btn btn-sm btn-outline-success me-1"
                          title={tr('actions.disburse', 'Record disbursement')}
                          onClick={() => setModal({ type: 'disburse', advance: a })}
                        >
                          <i className="fas fa-hand-holding-usd" />
                        </button>
                      )}

                      {['approved', 'disbursed'].includes(a.status) && (
                        <button
                          className="btn btn-sm btn-outline-danger"
                          title={tr('actions.cancel', 'Cancel')}
                          onClick={() => setModal({ type: 'cancel', advance: a })}
                        >
                          <i className="fas fa-ban" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination.pages > 1 && (
            <div className="d-flex justify-content-between align-items-center mt-3 prl-pager">
              <div className="text-muted small">
                {tr('pageOf', 'Page {{page}} of {{pages}} — {{total}} records', {
                  page, pages: pagination.pages, total: pagination.total,
                })}
              </div>
              <ul className="pagination pagination-sm mb-0">
                <li className={`page-item ${page <= 1 ? 'disabled' : ''}`}>
                  <button className="page-link" onClick={() => setPage((p) => p - 1)}>‹</button>
                </li>
                {Array.from({ length: Math.min(pagination.pages, 7) }, (_, i) => i + 1).map((p) => (
                  <li key={p} className={`page-item ${p === page ? 'active' : ''}`}>
                    <button className="page-link" onClick={() => setPage(p)}>{p}</button>
                  </li>
                ))}
                <li className={`page-item ${page >= pagination.pages ? 'disabled' : ''}`}>
                  <button className="page-link" onClick={() => setPage((p) => p + 1)}>›</button>
                </li>
              </ul>
            </div>
          )}
        </>
      )}

      {/* Modals */}
      {modal?.type === 'create' && settings && (
        <AdvanceFormModal settings={settings} onClose={closeModal} onCreated={handleCreated} />
      )}

      {modal?.type === 'details' && (
        <AdvanceDetailsModal
          advance={modal.advance}
          tz={tz}
          onClose={closeModal}
          onAction={(type, advance) => setModal({ type, advance })}
        />
      )}

      {modal?.type === 'approve' && settings && (
        <AdvanceApproveModal
          advance={modal.advance}
          settings={settings}
          onClose={closeModal}
          onDone={handleActionDone}
        />
      )}

      {['disburse', 'cancel', 'reject'].includes(modal?.type) && (
        <AdvanceActionModal
          mode={modal.type}
          advance={modal.advance}
          onClose={closeModal}
          onDone={handleActionDone}
        />
      )}

      {toast && (
        <Toast show={true} type={toast.type} message={toast.message} onClose={() => setToast(null)} />
      )}
    </div>
  );
}