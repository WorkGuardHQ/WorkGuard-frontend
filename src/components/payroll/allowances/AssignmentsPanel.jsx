// src/components/payroll/allowances/AssignmentsPanel.jsx
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getAllowances } from '../../../services/allowance.api';
import { currentYM, formatYM, describeValue, apiError } from '../../../helpers/allowanceHelpers';
import MonthPicker from './MonthPicker';
import ScopeBadge from './ScopeBadge';
import AssignmentFormModal from './AssignmentFormModal';
import BulkAssignModal from './BulkAssignModal';
import HistoryModal from './HistoryModal';
import { ReviseModal, EndModal } from './AssignmentActionModals';
import { SCOPE_OPTIONS, PARTIAL_OPTIONS, METHOD_OPTIONS, findOpt } from './allowanceUi';

const PAGE_SIZE = 20;

function statusOf(a, now) {
  if (!a.active) return { key: 'allowance.status.replaced', def: 'Replaced / cancelled', cls: 'bg-secondary' };
  if (a.fromYM > now) return { key: 'allowance.status.scheduled', def: 'Scheduled', cls: 'bg-info' };
  if (a.toYM && a.toYM < now) return { key: 'allowance.status.ended', def: 'Ended', cls: 'bg-secondary' };
  return { key: 'allowance.status.active', def: 'Active', cls: 'bg-success' };
}

export default function AssignmentsPanel({ types, activeTypes, branches, departments, isGlobal, notify }) {
  const { t } = useTranslation('Payroll');
  const now = currentYM();

  const [filters, setFilters] = useState({ type: '', scope: '', includeInactive: false, byMonth: false, ym: now });
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const [modal, setModal] = useState(null);   // { kind: 'create'|'bulk'|'revise'|'end'|'history', a? }

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getAllowances({
        page, limit: PAGE_SIZE,
        type: filters.type || undefined,
        scope: filters.scope || undefined,
        includeInactive: filters.includeInactive ? 'true' : undefined,
        ym: filters.byMonth ? filters.ym : undefined,
      });
      setRows(res.data || []);
      setPagination(res.pagination || { page: 1, pages: 1, total: 0 });
    } catch (err) {
      notify('error', apiError(err, t('allowance.err.load', 'Failed to load')).message);
    } finally { setLoading(false); }
  }, [filters, page, notify, t]);

  useEffect(() => { load(); }, [load]);

  const setF = (patch) => { setFilters((f) => ({ ...f, ...patch })); setPage(1); };
  const refresh = () => { setModal(null); load(); };
  const scopeChoices = SCOPE_OPTIONS.filter((s) => isGlobal || ['branch', 'department', 'user'].includes(s.value));

  const ruleBadges = (a) => {
    const r = a.rules || {};
    const out = [];
    if (a.excluded) return [{ label: t('allowance.excluded', 'Excluded'), cls: 'bg-dark' }];
    if (r.calcMethod !== 'per_day') {
      const p = PARTIAL_OPTIONS.find((o) => o.value === r.partialMonth);
      if (p && r.partialMonth !== 'prorate') out.push({ label: t(p.key, p.def), cls: 'bg-light text-dark border' });
      if (r.unpaidDayImpact === 'deduct') out.push({ label: t('allowance.badge.absence', 'Reduced by absence'), cls: 'bg-warning text-dark' });
    } else {
      if (r.excludeRemoteDays) out.push({ label: t('allowance.badge.noRemote', 'Excl. remote'), cls: 'bg-light text-dark border' });
      if (r.countPaidLeave) out.push({ label: t('allowance.badge.paidLeave', 'Incl. paid leave'), cls: 'bg-light text-dark border' });
    }
    return out;
  };

  return (
    <div>
      {/* Toolbar */}
      <div className="card border-0 shadow-sm mb-3">
        <div className="card-body py-3">
          <div className="row g-2 align-items-end">
            <div className="col-6 col-md-3">
              <label className="form-label small fw-semibold mb-1">{t('allowance.type', 'Allowance type')}</label>
              <select className="form-select form-select-sm" value={filters.type} onChange={(e) => setF({ type: e.target.value })}>
                <option value="">{t('common.all', 'All')}</option>
                {types.map((x) => <option key={x._id} value={x._id}>{x.name}</option>)}
              </select>
            </div>
            <div className="col-6 col-md-2">
              <label className="form-label small fw-semibold mb-1">{t('allowance.appliesTo', 'Applies to')}</label>
              <select className="form-select form-select-sm" value={filters.scope} onChange={(e) => setF({ scope: e.target.value })}>
                <option value="">{t('common.all', 'All')}</option>
                {scopeChoices.map((s) => <option key={s.value} value={s.value}>{t(s.key, s.def)}</option>)}
              </select>
            </div>
            <div className="col-12 col-md-4">
              <div className="form-check form-switch mb-1">
                <input className="form-check-input" type="checkbox" id="byMonth" checked={filters.byMonth}
                  onChange={(e) => setF({ byMonth: e.target.checked })} />
                <label className="form-check-label small" htmlFor="byMonth">{t('allowance.filter.activeIn', 'Active in month')}</label>
              </div>
              <MonthPicker value={filters.ym} disabled={!filters.byMonth} onChange={(ym) => setF({ ym })} />
            </div>
            <div className="col-12 col-md-3 d-flex flex-wrap gap-2 justify-content-md-end">
              <button className="btn btn-primary btn-sm" onClick={() => setModal({ kind: 'create' })}>
                <i className="fas fa-plus me-1" />{t('allowance.new', 'New allowance')}
              </button>
              <button className="btn btn-outline-primary btn-sm" onClick={() => setModal({ kind: 'bulk' })}>
                <i className="fas fa-users me-1" />{t('allowance.bulk.title', 'Assign to many employees')}
              </button>
            </div>
            <div className="col-12">
              <div className="form-check">
                <input className="form-check-input" type="checkbox" id="incl" checked={filters.includeInactive}
                  onChange={(e) => setF({ includeInactive: e.target.checked })} />
                <label className="form-check-label small text-muted" htmlFor="incl">
                  {t('allowance.filter.history', 'Include replaced and cancelled versions')}
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center py-5"><span className="spinner-border text-primary" /></div>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-hover align-middle bg-white">
            <thead className="table-light">
              <tr>
                <th>{t('allowance.col.allowance', 'Allowance')}</th>
                <th>{t('allowance.col.appliesTo', 'Applies to')}</th>
                <th>{t('allowance.col.value', 'Value')}</th>
                <th>{t('allowance.col.rules', 'Rules')}</th>
                <th>{t('allowance.col.period', 'Period')}</th>
                <th className="text-center">{t('allowance.col.status', 'Status')}</th>
                <th className="text-center" style={{ width: 130 }}>{t('common.actions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td colSpan="7" className="text-center text-muted py-5">
                  <i className="fas fa-inbox fa-2x mb-2 d-block opacity-25" />{t('allowance.empty', 'No allowances found')}
                </td></tr>
              )}
              {rows.map((a) => {
                const st = statusOf(a, now);
                // أدمن الفرع بيشوف global/role (قراءة فقط) لكن ما يقدرش يديرهم — فنخفي الأزرار بدل ما تطلع 403
                const canManage = isGlobal || ['branch', 'department', 'user'].includes(a.scope);
                const editable = a.active && canManage && !(a.toYM && a.toYM < now);   // المنتهي ما ينفعش تعديله/إنهاؤه
                return (
                  <tr key={a._id} className={a.active ? '' : 'table-light text-muted'}>
                    <td>
                      <div className="fw-semibold">{a.typeInfo?.name || '—'}</div>
                      <div className="small text-muted"><code>{a.typeInfo?.code}</code> · v{a.version}</div>
                    </td>
                    <td><ScopeBadge scope={a.scope} role={a.role} name={a.scopeName} /></td>
                    <td className="fw-semibold">
                      {a.excluded ? '—' : describeValue(a.rules?.calcMethod, a.value, t('allowance.terms.perDaySuffix', '/ day'))}
                      <div className="small text-muted fw-normal">
                        {!a.excluded && (() => { const m = findOpt(METHOD_OPTIONS, a.rules?.calcMethod); return m ? t(m.key, m.def) : ''; })()}
                      </div>
                    </td>
                    <td>
                      <div className="d-flex flex-wrap gap-1">
                        {ruleBadges(a).map((b, i) => <span key={i} className={`badge ${b.cls}`} style={{ fontSize: 10 }}>{b.label}</span>)}
                      </div>
                    </td>
                    <td className="small text-nowrap">{formatYM(a.fromYM)} → {a.toYM ? formatYM(a.toYM) : t('allowance.open', 'Open')}</td>
                    <td className="text-center"><span className={`badge ${st.cls}`}>{t(st.key, st.def)}</span></td>
                    <td className="text-center text-nowrap">
                      {editable && (
                        <>
                          <button className="btn btn-sm btn-outline-primary me-1" title={t('allowance.revise', 'Change allowance')}
                            onClick={() => setModal({ kind: 'revise', a })}><i className="fas fa-pen" /></button>
                          <button className="btn btn-sm btn-outline-warning me-1" title={t('allowance.endTitle', 'End or cancel allowance')}
                            onClick={() => setModal({ kind: 'end', a })}><i className="fas fa-stop-circle" /></button>
                        </>
                      )}
                      <button className="btn btn-sm btn-outline-secondary" title={t('allowance.history', 'Version history')}
                        onClick={() => setModal({ kind: 'history', a })}><i className="fas fa-history" /></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {pagination.pages > 1 && (
        <div className="d-flex justify-content-between align-items-center mt-2">
          <div className="text-muted small">{t('common.page', 'Page')} {page} / {pagination.pages} — {pagination.total}</div>
          <div className="btn-group btn-group-sm">
            <button className="btn btn-outline-secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>‹</button>
            <button className="btn btn-outline-secondary" disabled={page >= pagination.pages} onClick={() => setPage(page + 1)}>›</button>
          </div>
        </div>
      )}

      {modal?.kind === 'create' && (
        <AssignmentFormModal types={activeTypes} branches={branches} departments={departments} isGlobal={isGlobal}
          onClose={() => setModal(null)}
          onSaved={() => { notify('success', t('allowance.saved', 'Allowance saved')); refresh(); }} />
      )}
      {modal?.kind === 'bulk' && (
        <BulkAssignModal types={activeTypes} branches={branches} departments={departments} isGlobal={isGlobal}
          onClose={() => setModal(null)}
          onDone={(res) => {
            notify('success', t('allowance.bulk.done', { defaultValue: '{{created}} assigned, {{skipped}} skipped', created: res.created, skipped: res.skipped }));
            refresh();
          }} />
      )}
      {modal?.kind === 'revise' && (
        <ReviseModal assignment={modal.a} onClose={() => setModal(null)}
          onSaved={() => { notify('success', t('allowance.saved', 'Allowance saved')); refresh(); }} />
      )}
      {modal?.kind === 'end' && (
        <EndModal assignment={modal.a} onClose={() => setModal(null)}
          onSaved={() => { notify('success', t('allowance.saved', 'Allowance saved')); refresh(); }} />
      )}
      {modal?.kind === 'history' && <HistoryModal assignment={modal.a} onClose={() => setModal(null)} />}
    </div>
  );
}