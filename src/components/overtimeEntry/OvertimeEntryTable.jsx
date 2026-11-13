import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  formatDisplayDate
} from '../../helpers/timezone';

import { deleteOvertimeEntry } from '../../services/Overtime & Bonus/overtimeEntry.api';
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
  onToast
}) {
  const { t }  = useTranslation('overtimeEntry');
  const [actionLoading, setActionLoading] = useState(null);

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
                <tr>{[...Array(8)].map((_, i) => (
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

  /* =========================
     Table
  ========================= */
  return (
    <div className="card shadow-sm oet">
      <div className="card-body p-0">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 oet-table">
            <thead className="table-light">
              <tr>
                <th>{t('overtimeEntry.table.employee')}</th>
                <th>{t('overtimeEntry.table.date')}</th>
                <th>{t('overtimeEntry.table.type')}</th>
                <th>{t('overtimeEntry.table.source')}</th>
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

                  {/* Employee */}
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <div className="rounded-circle bg-primary bg-opacity-10 text-primary d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                        style={{ width: 32, height: 32, fontSize: 12 }}>
                        {(entry.user?.name || '?')[0].toUpperCase()}
                      </div>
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
                  <td className="text-center">
                    {/* Delete — بس للـ EXCEPTIONAL manual */}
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
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}