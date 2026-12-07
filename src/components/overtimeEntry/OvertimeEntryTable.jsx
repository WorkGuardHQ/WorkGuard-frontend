import { useEffect, useState } from 'react';

import { useTranslation } from 'react-i18next';
import {
  formatDisplayDate
} from '../../helpers/timezone';

import { deleteOvertimeEntry , approveOvertimeEntry, rejectOvertimeEntry,
  bulkApproveOvertime, bulkRejectOvertime} from '../../services/Overtime & Bonus/overtimeEntry.api';

import ProfileAvatar from '../common/ProfileAvatar';
import RejectReasonModal from './RejectReasonModal';
import { TypeBadge, StatusBadge, SourceBadge } from './OvertimeEntryBadges';
import '../../style/OvertimeEntryTable.css';

/* ==============================================
    OvertimeEntryTable

   - عرض فقط لكل الأنواع
   - Delete بس للـ EXCEPTIONAL + manual
     (لو الـ Payroll approved → الـ backend بيرفض)
   Props:
   - entries:  Array
   - loading:  Boolean
   - onReload: () => void
   - onToast:  ({ type, message, onConfirm? }) => void
============================================== */

export default function OvertimeEntryTable({
  entries = [],
  loading,
  onReload,
  onToast,
  filters = {},
  pendingCount = 0
}) {
  const { t }  = useTranslation('overtimeEntry');
  const [actionLoading, setActionLoading] = useState(null);


  const [selected, setSelected]         = useState(new Set());
const [rejectTarget, setRejectTarget] = useState(null); // { ids, single }

// أي تحديث للبيانات يمسح الاختيار
useEffect(() => { setSelected(new Set()); }, [entries]);

const pendingOnPage = entries.filter(e => e.status === 'pending');

const toggleOne = (id) => setSelected(prev => {
  const next = new Set(prev);
  next.has(id) ? next.delete(id) : next.add(id);
  return next;
});

const toggleAllOnPage = () => setSelected(prev =>
  prev.size === pendingOnPage.length ? new Set() : new Set(pendingOnPage.map(e => e._id))
);

const errMsg = (err) => err?.response?.data?.message || t('overtimeEntry.actionError');

const reportBulk = (res, okKey) => {
  const parts = [t(okKey, { count: res.updated })];
  if (res.skippedLocked) parts.push(t('overtimeEntry.skippedLocked', { count: res.skippedLocked }));
  if (res.hasMore)       parts.push(t('overtimeEntry.hasMore'));

  const hasWarning = res.skippedLocked || res.hasMore;
  onToast({
    type: hasWarning ? 'warning' : 'success',
    message: parts.join(' — '),
  });
};

/* ── موظف واحد: اعتماد ── */
const handleApproveOne = async (entry) => {
  setActionLoading(entry._id);
  try {
    await approveOvertimeEntry(entry._id);
    onToast({ type: 'success', message: t('overtimeEntry.approved') });
    onReload();
  } catch (err) {
    onToast({ type: 'error', message: errMsg(err) });
  } finally { setActionLoading(null); }
};

/* ── اعتماد المحدد ── */
const handleApproveSelected = async () => {
  setActionLoading('bulk');
  try {
    const res = await bulkApproveOvertime({ entryIds: [...selected] });
    reportBulk(res, 'overtimeEntry.approvedCount');
    onReload();
  } catch (err) {
    onToast({ type: 'error', message: errMsg(err) });
  } finally { setActionLoading(null); }
};

/* ── اعتماد كل الـ Pending (بنطاق التاريخ فقط) ── */
const handleApproveAll = () => {
  onToast({
    type: 'warning',
    message: t('overtimeEntry.confirmApproveAll', { count: pendingCount }),
    onConfirm: async () => {
      setActionLoading('bulk');
      try {
        const res = await bulkApproveOvertime({
          allPending: true, dateFrom: filters.dateFrom || undefined, dateTo: filters.dateTo || undefined,
        });
        reportBulk(res, 'overtimeEntry.approvedCount');
        onReload();
      } catch (err) {
        onToast({ type: 'error', message: errMsg(err) });
      } finally { setActionLoading(null); }
    }
  });
};

/* ── رفض (واحد أو محدد) عبر المودال ── */
const submitReject = async (reason) => {
  const target = rejectTarget;
  setActionLoading('reject');
  try {
    if (target.single) {
      await rejectOvertimeEntry(target.ids[0], reason);
      onToast({ type: 'success', message: t('overtimeEntry.rejected') });
    } else {
      const res = await bulkRejectOvertime({ entryIds: target.ids, reason });
      reportBulk(res, 'overtimeEntry.rejectedCount');
    }
    setRejectTarget(null);
    onReload();
  } catch (err) {
    onToast({ type: 'error', message: errMsg(err) });
  } finally { setActionLoading(null); }
};

  //timezone helper
const getEntryTimezone = (entry) => {

  return (
    entry.timezoneSnapshot?.timezone ||
    entry.user?.workTimezone ||
    null
  );
};



  /* =========================
     Monthly Cap warning
     ✅ لو الـ overtime policy المطبّقة على الـ entry ده عندها
     monthlyCap مفعّل، فالمبلغ المعروض هنا (entry.amount) هو
     المبلغ الخام قبل تطبيق الـ pro-rata ratio اللي بيحصل في
     calcPayrollForUser وقت جمع كل شهر الموظف مع بعض. المبلغ
     الفعلي المدفوع فعليًا ممكن يكون أقل — بيبان صح بس في
     PayrollRun.overtime.breakdown بعد الـ generate.
  ========================= */
  const isSubjectToMonthlyCap = (entry) =>
    entry.type !== 'EXCEPTIONAL' &&
    entry.policySnapshot?.monthlyCap?.enabled === true;

  /* =========================
     Delete EXCEPTIONAL
  ========================= */
  const handleDelete = (entry) => {
    onToast({
      type:      'error',
      message:   t('overtimeEntry.confirmDelete'),
      onConfirm: async () => {
        setActionLoading(entry._id);
        try {
          await deleteOvertimeEntry(entry._id);
          onToast({ type: 'success', message: t('overtimeEntry.deleted') });
          onReload();
        } catch (err) {
          // لو الـ Payroll approved → الـ backend بيبعت رسالة واضحة
          onToast({
            type:    'error',
            message: err?.response?.data?.message || t('overtimeEntry.deleteError')
          });
        } finally {
          setActionLoading(null);
        }
      }
    });
  };

  /* =========================
     Loading Skeleton
  ========================= */
  if (loading) {
    return (
      <div className="card shadow-sm oet">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0 oet-skel">
              <thead className="table-light">
                <tr>{[...Array(10)].map((_, i) => (
                  <th key={i}><div className="placeholder-glow"><span className="placeholder col-8" /></div></th>
                ))}</tr>
              </thead>
              <tbody>
                {[...Array(5)].map((_, i) => (
                  <tr key={i}>{[...Array(8)].map((_, j) => (
                    <td key={j}><div className="placeholder-glow"><span className="placeholder col-10" /></div></td>
                  ))}</tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  /* =========================
     Empty State
  ========================= */
  if (!entries.length) {
    return (
      <div className="card shadow-sm oet">
        <div className="card-body text-center py-5">
          <i className="fas fa-clock fa-3x text-muted mb-3 d-block" />
          <h6 className="text-muted">{t('common.noData',{ ns: "translation" })}</h6>
        </div>
      </div>
    );
  }



  const renderActions = (entry) => {
  const busy = actionLoading === entry._id || actionLoading === 'bulk';

  if (entry.status === 'pending') return (
    <div className="btn-group btn-group-sm">
      <button className="btn btn-outline-success" disabled={busy}
        onClick={() => handleApproveOne(entry)} title={t('overtimeEntry.approve')}>
        {actionLoading === entry._id ? <span className="spinner-border spinner-border-sm" /> : <i className="fas fa-check" />}
      </button>
      <button className="btn btn-outline-danger" disabled={busy}
        onClick={() => setRejectTarget({ ids: [entry._id], single: true })} title={t('overtimeEntry.reject')}>
        <i className="fas fa-times" />
      </button>
    </div>
  );

  if (entry.status === 'rejected') return (
    <button className="btn btn-sm btn-outline-success" disabled={busy}
      onClick={() => handleApproveOne(entry)} title={t('overtimeEntry.approve')}>
      <i className="fas fa-check" />
    </button>
  );

  if (entry.type === 'EXCEPTIONAL' && entry.source === 'manual') return (
    <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(entry)}
      disabled={actionLoading === entry._id} title={t('overtimeEntry.delete')}>
      {actionLoading === entry._id ? <span className="spinner-border spinner-border-sm" /> : <i className="fas fa-trash" />}
    </button>
  );

  return <span className="text-muted small">—</span>;
};

  /* =========================
     Table
  ========================= */
  return (
    <div className="card shadow-sm oet">
      <div className="card-body p-0">

        {pendingCount > 0 && (
  <div className="d-flex flex-wrap align-items-center gap-2 p-3 border-bottom bg-warning-subtle">
    <span className="small fw-semibold">
      <i className="fas fa-hourglass-half me-1" />
      {t('overtimeEntry.pendingBanner', { count: pendingCount })}
    </span>
    <div className="ms-auto d-flex flex-wrap gap-2">
      <button className="btn btn-sm btn-success" disabled={!selected.size || !!actionLoading}
        onClick={handleApproveSelected}>
        <i className="fas fa-check me-1" />{t('overtimeEntry.approveSelected', { count: selected.size })}
      </button>
      <button className="btn btn-sm btn-outline-danger" disabled={!selected.size || !!actionLoading}
        onClick={() => setRejectTarget({ ids: [...selected], single: false })}>
        <i className="fas fa-times me-1" />{t('overtimeEntry.rejectSelected', { count: selected.size })}
      </button>
      <button className="btn btn-sm btn-outline-success" disabled={!!actionLoading}
        onClick={handleApproveAll}>
        {t('overtimeEntry.approveAllPending')}
      </button>
    </div>
  </div>
)}

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 oet-table">
            <thead className="table-light">
              <tr>
                <th style={{ width: 36 }}>
  {pendingOnPage.length > 0 && (
    <input type="checkbox" className="form-check-input"
      checked={selected.size === pendingOnPage.length}
      onChange={toggleAllOnPage} />
  )}
</th>
                <th>{t('overtimeEntry.table.employee')}</th>
                <th>{t('overtimeEntry.table.date')}</th>
                <th>{t('overtimeEntry.table.type')}</th>
                <th>{t('overtimeEntry.table.source')}</th>
                <th>{t('overtimeEntry.table.status')}</th>
                <th className="text-center">{t('overtimeEntry.table.minutes')}</th>
                <th className="text-center">{t('overtimeEntry.table.multiplier')}</th>
                <th className="text-end">{t('overtimeEntry.table.amount')}</th>
                <th className="text-center">{t('overtimeEntry.table.notes')}</th>
                <th className="text-center">{t('overtimeEntry.table.actions')}</th>
              </tr>
            </thead>

            <tbody>
              {entries.map(entry => (
                <tr key={entry._id}>

<td>
  {entry.status === 'pending' && (
    <input type="checkbox" className="form-check-input"
      checked={selected.has(entry._id)} onChange={() => toggleOne(entry._id)} />
  )}
</td>

                  {/* Employee */}
                  <td>
                    <div className="d-flex align-items-center gap-2">
                     <ProfileAvatar
  name={entry.user?.name}
  src={entry.user?.avatar?.sm || null}
  userId={entry.user?._id}
  size={48}
/>
                      <div>
                        <div className="fw-semibold small">{entry.user?.name || '—'}</div>
                        <div className="text-muted" style={{ fontSize: 11 }}>{entry.user?.email}</div>
                      </div>
                    </div>
                  </td>

                 {/* Date */}
<td data-label={t('overtimeEntry.table.date')}>

  <div className="small">

    <div className="fw-semibold">

      {/* {formatDisplayDate(
        entry.date,
        getEntryTimezone(entry)
      )} */}
{getEntryTimezone(entry)
  ? formatDisplayDate(
      entry.date,
      getEntryTimezone(entry)
    )
  : '—'}
    </div>

    <div
      className="text-muted"
      style={{ fontSize: 11 }}
    >
      <i className="fas fa-clock me-1" />

      {getEntryTimezone(entry) || '—'}
      
    </div>
{entry.timezoneSnapshot?.timezone && (
  <div
    className="text-info"
    style={{ fontSize: 10 }}
  >
    {t('overtimeEntry.timezoneSnapshot')}
  </div>
)}

  </div>

</td>


                  {/* Type */}
               <td data-label={t('overtimeEntry.table.type')}>

  <TypeBadge type={entry.type} />

  {entry.policySnapshot?.name && (
    <div
      className="text-muted"
      style={{ fontSize: 11 }}
    >
      {entry.policySnapshot.name}
    </div>
  )}

 {isSubjectToMonthlyCap(entry) && (
    <div
      className="text-warning mt-1"
      style={{ fontSize: 10 }}
      title={t('overtimeEntry.monthlyCapNoteTooltip', {
        defaultValue:
          'This policy has a monthly cap. The amount shown may be reduced when combined with the employee\u2019s total overtime for the month at payroll time.',
      })}
    >
      <i className="fas fa-triangle-exclamation me-1" />
      {t('overtimeEntry.monthlyCapNote', { defaultValue: 'Subject to monthly cap' })}
    </div>
  )}

</td>

                  {/* Source */}
                  <td data-label={t('overtimeEntry.table.source')}><SourceBadge source={entry.source} /></td>

<td data-label={t('overtimeEntry.table.status')}>
  <StatusBadge status={entry.status} />
  {entry.status === 'rejected' && entry.rejectedReason && (
    <div className="text-muted" style={{ fontSize: 11 }} title={entry.rejectedReason}>
      {entry.rejectedReason.length > 25 ? entry.rejectedReason.slice(0, 25) + '…' : entry.rejectedReason}
    </div>
  )}
</td>

                  {/* Minutes */}
                  <td className="text-center" data-label={t('overtimeEntry.table.minutes')}>
                    {entry.type === 'EXCEPTIONAL' ? (
                      <span className="badge bg-warning-subtle text-warning border">
  {t('exceptional')}
</span>
                    ) : (
                      <span className="small fw-semibold">{entry.cappedMinutes}m</span>
                    )}
                  </td>

                  {/* Multiplier */}
                  <td className="text-center" data-label={t('overtimeEntry.table.multiplier')}>
                    {entry.type === 'EXCEPTIONAL' ? (
                      <span className="badge bg-warning-subtle text-warning border">
  {t('exceptional')}
</span>
                    ) : entry.rateType === 'fixed' ? (
                      <span className="badge bg-light text-dark border small">fixed</span>
                    ) : (
                      <span className="badge bg-light text-dark border small">{entry.multiplier}x</span>
                    )}
                  </td>

                  {/* Amount */}
                  <td className="text-end" data-label={t('overtimeEntry.table.amount')}>
                    <span className="fw-semibold text-success">
                      {Number(entry.amount|| 0).toFixed(2)} {t('common.currency',{ ns: "translation" })}
                    </span>
                  </td>

                  {/* Notes (للـ EXCEPTIONAL) */}
                  <td className="text-center" data-label={t('overtimeEntry.table.notes')}>
                    {entry.notes ? (
                      <span className="text-muted small" title={entry.notes}>
                        <i className="fas fa-comment-alt me-1" />
                        {entry.notes.length > 25
                          ? entry.notes.slice(0, 25) + '…'
                          : entry.notes}
                      </span>
                    ) : (
                      <span className="text-muted small">—</span>
                    )}
                  </td>

                  {/* Actions */}
                  {/* <td className="text-center">
                   
                    {entry.type === 'EXCEPTIONAL' && entry.source === 'manual' ? (
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(entry)}
                        disabled={actionLoading === entry._id}
                        title={t('overtimeEntry.delete')}
                      >
                        {actionLoading === entry._id
                          ? <span className="spinner-border spinner-border-sm" />
                          : <i className="fas fa-trash" />}
                      </button>
                    ) : (
                      <span className="text-muted small">—</span>
                    )}
                  </td> */}
<td className="text-center">{renderActions(entry)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <RejectReasonModal
  show={!!rejectTarget}
  count={rejectTarget?.ids.length || 1}
  loading={actionLoading === 'reject'}
  onClose={() => setRejectTarget(null)}
  onSubmit={submitReject}
/>

    </div>
  );
}