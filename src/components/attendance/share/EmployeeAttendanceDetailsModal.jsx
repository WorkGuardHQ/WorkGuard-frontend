//share file: 
// EmployeeAttendanceDetailsModal.jsx
// Fixed version for Employee Profile + Admin
// Unified Modal for both Admin and Employee Profile
// Supports: View Details + Edit (Admin only) + Manual Create (Admin only) + Rich Transit Details

import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { createPortal } from 'react-dom';

import {  formatDisplayTime, formatDisplayDate } from '../../../helpers/timezone';

import Toast from '../../ui/Toast';
import { createManualAttendance } from '../../../services/admin.api';
import { adminUpdateAttendance } from '../../../services/attendance.api';
import { apiGet } from '../../../helpers/api';
import { toUTCFromTimezone } from '../../../helpers/dateHelpers';
import ProfileAvatar from '../../common/ProfileAvatar';

import '../../../style/Employeeattendance.css';

// ─────────────────────────────────────────────────────────────
// Helper: Convert ISO date to datetime-local input value
// ─────────────────────────────────────────────────────────────
const toInputDTL = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (isNaN(d.getTime())) return '';
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};



// ─────────────────────────────────────────────────────────────
// fmtTime - النسخة النهائية (per-record TZ)
// Priority: record._tz → record.displayTimezone → getRowTimezone → UTC
// ─────────────────────────────────────────────────────────────
const fmtTime = (value, record) => {
  if (!value) return '—';


  const tz = 
  record?._tz || 
  record?.displayTimezone ||
  //record?.effectiveTimezone ||
  'UTC';

  return formatDisplayTime(value, tz);
};

// ─────────────────────────────────────────────────────────────
// DaySummaryStrip - First In / Last Out + Penalties + Bonuses
// ─────────────────────────────────────────────────────────────
const DaySummaryStrip = ({ details, t, modalEffectiveTZ }) => {
  if (!details) return null;

  const chips = [];

  if (details.firstCheckInTime) {
    chips.push({
      cls: 'timing',
      icon: 'fa-sign-in-alt',
      label: `${t('firstIn')}: ${fmtTime(details.firstCheckInTime, details, modalEffectiveTZ)}`
    });
  }

  if (details.lastCheckOutTime) {
    chips.push({
      cls: 'timing',
      icon: 'fa-sign-out-alt',
      label: `${t('lastOut')}: ${fmtTime(details.lastCheckOutTime, details, modalEffectiveTZ)}`
    });
  }

  if (details.totalLateMinutes > 0) {
    chips.push({ cls: 'penalty', icon: 'fa-clock', label: `${t('late')}: ${details.totalLateMinutes} ${t('min')}` });
  }

  if (details.totalEarlyLeaveMinutes > 0) {
    chips.push({ cls: 'penalty', icon: 'fa-door-open', label: `${t('earlyLeave')}: ${details.totalEarlyLeaveMinutes} ${t('min')}` });
  }

  if (details.totalTransitDeductionMinutes > 0) {
    chips.push({ cls: 'transit', icon: 'fa-route', label: `${t('transitDeduction')}: ${details.totalTransitDeductionMinutes} ${t('min')}` });
  }

  if (details.totalGapMinutes > 0) {

  chips.push({
    cls: 'penalty',
    icon: 'fa-mug-hot',

    label:
      `${t('breakDeduction')}: ` +
      `${details.totalGapMinutes} ${t('min')}`
  });

}

  if (details.earlyArrivalMinutes > 0) {
    chips.push({ cls: 'bonus', icon: 'fa-star', label: `${t('earlyArrival')}: ${details.earlyArrivalMinutes} ${t('min')}` });
  }

  if (details.lateDepartureMinutes > 0) {
    chips.push({ cls: 'bonus', icon: 'fa-star-half-alt', label: `${t('lateDeparture')}: ${details.lateDepartureMinutes} ${t('min')}` });
  }

  if (!chips.length) return null;

  return (
    <div className="att-day-summary-strip">
      {chips.map((c, i) => (
        <span key={i} className={`att-day-chip ${c.cls}`}>
          <i className={`fas ${c.icon}`} />
          {c.label}
        </span>
      ))}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// Main Modal Component
// Can be used in both Admin Dashboard and Employee Profile
// ─────────────────────────────────────────────────────────────
const EmployeeAttendanceDetailsModal = ({
  show,
  loading,
  dayDetails,        // Full object from getAttendanceDayDetails (contains effectiveTimezone, records, transits, summary fields)
  user,
  date,              // "YYYY-MM-DD"
  isAdmin = false,
  onClose,
  onSaved,
}) => {
  const { t, i18n } = useTranslation("attendance");
  const isRTL = i18n.language === 'ar';

  const records = dayDetails?.records || [];
  const transits = dayDetails?.transits || [];
const gaps = dayDetails?.gaps || [];
  // ── Local State ───────────────────────────────────────────────
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [localRecords, setLocalRecords] = useState([]);

  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({
    checkInTime: '',
    checkOutTime: '',
    branchId: '',
    invalidated: false,
    notes: '',
  });

  const [branches, setBranches] = useState([]);
  const [loadingBranches, setLoadingBranches] = useState(false);

  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  const showToast = (message, type = 'success') => setToast({ show: true, message, type });
  const closeToast = () => setToast(t => ({ ...t, show: false }));

  // ── Effects ───────────────────────────────────────────────────
  useEffect(() => {
    setLocalRecords(records.length ? [...records] : []);
  }, [dayDetails]);

  // Load branches for manual attendance (Admin only)
  useEffect(() => {
    if (!show || !isAdmin || !user?._id) return;


    setLoadingBranches(true);
    apiGet(`/branches/user/${user._id}`)
      .then(res => {
        const list = res.data?.data || res.data || [];
        setBranches(list);
        if (list.length === 1) {
          setCreateForm(f => ({ ...f, branchId: list[0]._id }));
        }
      })
      .catch(() => setBranches([]))
      .finally(() => setLoadingBranches(false));
  }, [show, isAdmin, user?._id]);

  // Reset state when modal closes
  useEffect(() => {
    if (!show) {
      setEditingId(null);
      setForm({});
      setShowCreate(false);
    }
  }, [show]);

  // ── Memoized Effective Timezone (Performance) ─────────────────
  // const modalEffectiveTZ = useMemo(() => {
  //   return dayDetails?.effectiveTimezone ||
  //         // getRowTimezone(dayDetails) ||
  //          'UTC';
  // }, [dayDetails]);

  const modalEffectiveTZ = useMemo(() => {
  return (
    dayDetails?.effectiveTimezone ||
    dayDetails?.firstCheckInTimezone ||
    dayDetails?.lastCheckOutTimezone ||
    'UTC'
  );
}, [dayDetails]);

  // ── Utility Functions ─────────────────────────────────────────
  const normalizeNote = (note) => {
    if (note === null || note === undefined) return '';
    if (Array.isArray(note)) return note.length ? note.join(', ') : '';
    if (typeof note === 'object') return note.text || note.note || JSON.stringify(note);
    return String(note);
  };

  // ── Edit Handlers ─────────────────────────────────────────────
  const startEdit = (rec) => {
    setEditingId(rec._id);
    setForm({
      checkInTime: toInputDTL(rec.checkInTime),
      checkOutTime: toInputDTL(rec.checkOutTime),
      invalidated: !!rec.invalidated,
      notes: normalizeNote(rec.notes),
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({});
  };

  const saveEdit = async (id) => {
    setSaving(true);
    try {
      const payload = {
        checkInTime: form.checkInTime ? new Date(form.checkInTime).toISOString() : null,
        checkOutTime: form.checkOutTime ? new Date(form.checkOutTime).toISOString() : null,
        invalidated: form.invalidated,
        notes: form.notes?.trim() || null,
      };
      await adminUpdateAttendance(id, payload);
      setLocalRecords(prev => prev.map(r => r._id === id ? { ...r, ...payload } : r));
      setEditingId(null);
      showToast(t('savedSuccessfully'), 'success');
      onSaved?.();
    } catch (err) {
      console.error(err);
        const message =
    err?.response?.data?.message ||
    t('errorSaving');

  showToast(message, 'error');

      // showToast(t('errorSaving'), 'error');
    } finally {
      setSaving(false);
    }
  };

  // ── Create Manual Attendance ──────────────────────────────────
    const selectedBranch =
    branches.find(b => b._id === createForm.branchId);

  const handleCreate = async () => {
    if (saving) return;

    if (!createForm.branchId) {
      showToast(t('selectBranchFirst'), 'error');
      return;

    }
   
  setSaving(true);

  const branchTZ =
    selectedBranch?.timezone || 'UTC';

    try {
      await createManualAttendance({
        userId: user._id,
        branchId: createForm.branchId,
        date,
        // checkInTime: createForm.checkInTime ? new Date(createForm.checkInTime).toISOString() : null,

        // checkOutTime: createForm.checkOutTime ? new Date(createForm.checkOutTime).toISOString() : null,
checkInTime: createForm.checkInTime
  ? toUTCFromTimezone(
      createForm.checkInTime,
      branchTZ
    )
  : null,

checkOutTime: createForm.checkOutTime
  ? toUTCFromTimezone(
      createForm.checkOutTime,
      branchTZ
    )
  : null,
        invalidated: createForm.invalidated,
        notes: createForm.notes,
      });
      showToast(t('attendanceCreatedSuccessfully'), 'success');
      setShowCreate(false);
      setCreateForm({
        checkInTime: '',
        checkOutTime: '',
        branchId: branches.length === 1 ? branches[0]._id : '',
        invalidated: false,
        notes: '',
      });
      onSaved?.();
    } catch (err) {
      console.error(err);
        const message =
    err?.response?.data?.message ||
    t('errorSaving');

  showToast(message, 'error');
      // showToast(t('errorSaving'), 'error');
    }finally {
    setSaving(false);
  }
  };

  if (!show) return null;

  const headerDate = date
    ? formatDisplayDate(date, modalEffectiveTZ, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : '';

    // console.log('DAY DETAILS', dayDetails);

  return createPortal(
    <div className="att-modal-overlay" dir={isRTL ? 'rtl' : 'ltr'} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="att-modal-dialog">

        {/* Header */}
        <div className="att-modal-header">
          {user ? (
  <ProfileAvatar name={user.name} src={user.avatar?.sm} userId={user._id} size={50} />
) : (
  <div className="att-modal-icon">
    <i className="fas fa-user-clock" />
  </div>
)}
          <div className="att-modal-header-info">
            <div className="att-modal-user-name">{user?.name || t('deletedUser')}</div>
            <div className="att-modal-date">
              <i className="fas fa-calendar-day" />
              {headerDate}
            </div>
          </div>
          <button className="att-modal-close" onClick={onClose} aria-label="Close">
            <i className="fas fa-times" />
          </button>
        </div>

        {/* Body */}
        <div className="att-modal-body">

          {/* Day Summary Strip */}
          <DaySummaryStrip details={dayDetails} t={t} modalEffectiveTZ={modalEffectiveTZ} />

          {/* Create Manual Attendance (Admin only) */}
          {isAdmin && showCreate && (
            <div className="att-create-card">
              <div className="att-create-title">
                <i className="fas fa-plus-circle" />
                {t('addManualAttendance')}
             </div>
                 <div className="att-create-grid">

                   <div className="att-create-field">
                     <label>{t('branch')}</label>
                     <select
                      className="form-select"
                      value={createForm.branchId}
                      onChange={e => setCreateForm({ ...createForm, branchId: e.target.value })}
                      disabled={loadingBranches}
                    >
                      <option value="">
                        {loadingBranches ? t('loading') : t('selectBranch')}
                      </option>
                      {branches.map(b => (
                        <option key={b._id} value={b._id}>{b.name}</option>
                      ))}
                    </select>

                    {createForm.branchId && (
  <small className="text-muted">
    Times are entered using branch timezone ({selectedBranch?.timezone})
  </small>
)}
                  </div>

                  <div className="att-create-field">
                    <label>{t('checkIn')}</label>
                    <input
                      type="datetime-local"
                      className="form-control"
                      value={createForm.checkInTime}
                      onChange={e => setCreateForm({ ...createForm, checkInTime: e.target.value })}
                    />
                  </div>

                  <div className="att-create-field">
                    <label>{t('checkOut')}</label>
                    <input
                      type="datetime-local"
                      className="form-control"
                      value={createForm.checkOutTime}
                      onChange={e => setCreateForm({ ...createForm, checkOutTime: e.target.value })}
                    />
                  </div>

                  <div className="att-create-field" style={{ gridColumn: '1/-1' }}>
                    <label>{t('notes')}</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      placeholder={t('notes')}
                      value={createForm.notes}
                      onChange={e => setCreateForm({ ...createForm, notes: e.target.value })}
                    />
                  </div>

                  <div className="att-create-field" style={{ gridColumn: '1/-1' }}>
                    <label style={{ display:'flex', alignItems:'center', gap:'.4rem', textTransform:'none', fontSize:'.83rem', fontWeight:500, color:'var(--att-navy)' }}>
                      <input
                        type="checkbox"
                        checked={createForm.invalidated}
                        onChange={e => setCreateForm({ ...createForm, invalidated: e.target.checked })}
                        style={{ width:15, height:15, accentColor:'var(--att-danger)' }}
                      />
                      <i className="fas fa-ban" style={{ color:'var(--att-danger)' }} />
                      {t('invalidateRecord')}
                    </label>
                  </div>
                </div>

                <div className="att-create-actions">
                  <button
                    className="att-btn att-btn-ghost att-btn-sm"
                    onClick={() => setShowCreate(false)}
                  >
                    {t('cancel')}
                  </button>
                 <button
  className="att-btn att-btn-success att-btn-sm"
  onClick={handleCreate}
  disabled={!createForm.branchId || saving}
>
  <i className="fas fa-check" />
  {saving ? 'Saving...' : t('save')}
</button>
                </div>
              </div>
            

          )}

          {/* Records Table */}
          {loading ? (
            <div className="att-loading">
              <div className="att-spinner" />
              <div className="att-empty-text">{t('loading')}…</div>
            </div>
          ) : records.length === 0 ? (
            <div className="att-empty">
              <div className="att-empty-icon"><i className="fas fa-calendar-times" /></div>
              <div className="att-empty-text">{t('noAttendanceForDay')}</div>
            </div>
          ) : (
            <>
              <div className="att-section-label">
                <i className="fas fa-list" />
                {t('attendanceRecords')} ({records.length})
              </div>

              <div className="att-table-scroll">
                <table className="att-records-table">
                  <thead>
                    <tr>
                      <th>{t('branch')}</th>
                      <th>{t('checkIn')}</th>
                      <th>{t('checkOut')}</th>
                      <th>{t('late')}</th>
                      <th>{t('earlyLeave')}</th>
                      <th>{t('notes')}</th>
                      <th className="text-center">
 {t('invalidated')}
</th>
                      {isAdmin && <th style={{ textAlign: 'center' }}>{t('actions')}</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((rec) => {
                      const isEditing = editingId === rec._id;
                      return (
                        <tr key={rec._id} className={rec.invalidated ? 'att-rec-invalid' : ''}>
                          <td data-label={t('branch')}><strong>{rec.branch?.name || '—'}</strong></td>

                          <td data-label={t('checkIn')}>
                            {isEditing ? (
                              <input type="datetime-local" className="form-control form-control-sm" style={{ minWidth: 170 }} value={form.checkInTime} onChange={e => setForm({ ...form, checkInTime: e.target.value })} />
                            ) : (
                              <span className="att-time-in">
                                <i className="fas fa-sign-in-alt" />
                                {
                                //fmtTime(rec.checkInTime, rec, modalEffectiveTZ)
                                
                                fmtTime(rec.checkInTime, rec)}
                                {/* <small style={{ marginLeft: '6px', opacity: 0.7 }}>
    ({rec._tz || rec.displayTimezone || 'UTC'})
  </small> */}
                              </span>
                            )}
                          </td>

                          <td data-label={t('checkOut')}>
                            {isEditing ? (
                              <input type="datetime-local" className="form-control form-control-sm" style={{ minWidth: 170 }} value={form.checkOutTime} onChange={e => setForm({ ...form, checkOutTime: e.target.value })} />
                            ) : (
                              <span className="att-time-out">
                                <i className="fas fa-sign-out-alt" />
                                {fmtTime(rec.checkOutTime, rec)}
                                {/* {fmtTime(rec.checkOutTime, rec, modalEffectiveTZ)} */}
                              </span>
                            )}
                          </td>

                          <td data-label={t('late')}>{rec.lateMinutes > 0 ? <span className="att-min-badge warn">{rec.lateMinutes} {t('min')}</span> : '—'}</td>
                          <td data-label={t('earlyLeave')}>{rec.earlyLeaveMinutes > 0 ? <span className="att-min-badge dang">{rec.earlyLeaveMinutes} {t('min')}</span> : '—'}</td>

                          <td data-label={t('notes')} style={{ maxWidth: 220 }}>
                            {isEditing ? (
                              <textarea className="form-control" rows="3" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder={t('notes')} style={{ width: '100%', minWidth: 220, minHeight: 70, fontSize: '.8rem', resize: 'vertical' }} />
                            ) : (
                              <span style={{ fontSize: '.78rem', color: normalizeNote(rec.notes) ? 'var(--att-navy)' : 'var(--att-muted)', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                                {normalizeNote(rec.notes) || t('noNotes')}
                              </span>
                            )}

                            
                          </td>
<td className="text-center" data-label={t('invalidated')}>
 {isEditing ? (
   <label
    style={{
      display:'inline-flex',
      alignItems:'center',
      gap:8,
      cursor:'pointer'
    }}
   >
    <input
      type="checkbox"
      checked={form.invalidated}
      onChange={(e)=>
        setForm({
          ...form,
          invalidated:e.target.checked
        })
      }
      style={{
       width:18,
       height:18,
       accentColor:'#dc3545'
      }}
    />

    <span className="text-danger fw-bold">
      {t('invalidateRecord')}
    </span>

   </label>
 ) : rec.invalidated ? (
   <span className="badge bg-danger">
      {t('invalidated')}
   </span>
 ) : (
   "—"
 )}
</td>
                          {isAdmin && (
                            <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                              {isEditing ? (
                                <div style={{ display: 'flex', gap: '.4rem', justifyContent: 'center' }}>
                                  <button className="att-btn att-btn-success att-btn-sm" disabled={saving} onClick={() => saveEdit(rec._id)}>
                                    {saving ? t('Saving') :  t('Save')}
                                </button>
                                  <button className="att-btn att-btn-ghost att-btn-sm" onClick={cancelEdit} disabled={saving}>
                                   {t('Cancel')}
                                  </button>
                                </div>
                              ) : (
                                <button className="att-btn att-btn-primary att-btn-sm" onClick={() => startEdit(rec)}>
                                 {t('Edit')}
                                </button>
                              )}
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Rich Transit Details - From To | Gap | Threshold | Deduction */}
              {transits.length > 0 && (
                <div className="att-transit-card">
                  <div className="att-transit-header">
                    <i className="fas fa-route" />
                    {t('transitDetails')}
                  </div>
                  <div className="att-table-scroll">
                  <table className="att-transit-table">
                    <thead>
                      <tr>
                        <th>{t('from')}</th>
                        <th>{t('to')}</th>
                        <th>{t('gapMinutes')}</th>
                        <th>{t('threshold')}</th>
                        <th>{t('deductionMinutes')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transits.map((tr, idx) => (
                        <tr key={idx}>
                          <td data-label={t('from')}>{tr.fromBranchName || '—'}</td>
                          <td data-label={t('to')}>{tr.toBranchName || '—'}</td>
                          <td data-label={t('gapMinutes')}><strong>{tr.gapMinutes}</strong> {t('min')}</td>
                          <td data-label={t('threshold')}>{tr.threshold || 0} {t('min')}</td>
                          <td data-label={t('deductionMinutes')} className={tr.deductionMinutes > 0 ? 'att-transit-deduction' : ''}>
                            {tr.deductionMinutes > 0 ? `−${tr.deductionMinutes} ${t('min')}` : '0'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  </div>
                </div>
              )}


              {/* Break / Gap Details */}
{gaps.length > 0 && (
  <div className="att-transit-card">

    <div className="att-transit-header">
      <i className="fas fa-mug-hot" />
      {t('breakDetails')}
    </div>

<div className="att-table-scroll">
    <table className="att-transit-table">
      <thead>
        <tr>
          <th>{t('breakDuration')}</th>
          <th>{t('allowedMinutes')}</th>
          <th>{t('deductionMinutes')}</th>
        </tr>
      </thead>

      <tbody>
        {gaps.map((gap, idx) => {

          const allowed =
            (gap.gapMinutes || 0) -
            (gap.deductionMinutes || 0);

          return (
            <tr key={idx}>

              <td data-label={t('breakDuration')}>
                <strong>
                  {gap.gapMinutes || 0}
                </strong> {t('min')}
              </td>

              <td data-label={t('allowedMinutes')}>
                {allowed > 0
                  ? `${allowed} ${t('min')}`
                  : `0 ${t('min')}`
                }
              </td>

              <td
                data-label={t('deductionMinutes')}
                className={
                  gap.deductionMinutes > 0
                    ? 'att-transit-deduction'
                    : ''
                }
              >
                {gap.deductionMinutes > 0
                  ? `−${gap.deductionMinutes} ${t('min')}`
                  : `0 ${t('min')}`
                }
              </td>

            </tr>
          );
        })}
      </tbody>
    </table>
</div>
  </div>
)}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="att-modal-footer">
          {isAdmin && !showCreate && (
            <button className="att-btn att-btn-success" onClick={() => setShowCreate(true)}>
              <i className="fas fa-plus-circle" />
              {t('addAttendance')}
            </button>
          )}
          <button className="att-btn att-btn-danger" onClick={onClose} style={{ marginInlineStart: 'auto' }}>
            <i className="fas fa-times-circle" />
            {t('close')}
          </button>
        </div>

      </div>
        <Toast
        show={toast.show}
        message={toast.message}
        type={toast.type}
        onClose={closeToast}
      />
    </div>,
    document.body
  );
};

export default EmployeeAttendanceDetailsModal;