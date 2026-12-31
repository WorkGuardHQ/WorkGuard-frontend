
// // src/pages/payroll/PayrollRunDetailsPage.jsx
// import { useEffect, useState, useCallback } from 'react';
// import { useParams, useNavigate }           from 'react-router-dom';
// import { useTranslation }                   from 'react-i18next';
// import { getPayrollRunById, approvePayroll, updateManualAdjustment } from '../../services/payroll.api';
// import Toast from '../../components/ui/Toast';

// import { formatDisplayDate } from '../../helpers/timezone';
// import '../../style/payroll-mobile.css';
// /* ── OT / Bonus configs ── */
// const OT_TYPE_CONFIG = {
//   BEFORE_SHIFT:      { color: 'warning', icon: 'fa-sun'           },
//   AFTER_SHIFT_DAY:   { color: 'primary', icon: 'fa-cloud-sun'     },
//   AFTER_SHIFT_NIGHT: { color: 'info',    icon: 'fa-moon'          },
//   WEEKLY_OFF:        { color: 'success', icon: 'fa-calendar-times' },
//   HOLIDAY:           { color: 'danger',  icon: 'fa-umbrella-beach' },
//   EXCEPTIONAL:       { color: 'purple',  icon: 'fa-star'           },
// };
// const BONUS_TYPE_CONFIG = {
//   ATTENDANCE_BONUS: { color: 'success', icon: 'fa-user-check' },
//   FIXED_BONUS:      { color: 'info',    icon: 'fa-coins'      },
//   EXCEPTIONAL:      { color: 'warning', icon: 'fa-star'       },
// };
// const STATUS_COLORS = {
//   active:     { color: 'success',   label: 'active'     },
//   resigned:   { color: 'warning',   label: 'resigned'   },
//   terminated: { color: 'danger',    label: 'terminated' },
//   suspended:  { color: 'secondary', label: 'suspended'  },
// };
// const fmt   = (n) => n == null ? '—' : Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
// const fmtMin = (m) => m ? `${Math.floor(m/60)}h ${m%60}m` : '—';

// /* ════════════════════════════════════════════════
//    Employee Card — from snapshot (frozen at generate time)
// ════════════════════════════════════════════════ */
// function EmployeeCard({ snap, period, t ,tz}) {
//   if (!snap) return null;

//   const latestHistory = snap.employmentHistory?.length
//     ? [...snap.employmentHistory].sort((a,b) => new Date(b.startDate) - new Date(a.startDate))[0]
//     : null;
//   const statusCfg = STATUS_COLORS[latestHistory?.status] || { color: 'secondary', label: 'unknown' };
//   const startDate  = latestHistory?.startDate || snap.employmentStartDate;
//   const initials   = (snap.name || '?').split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase();
//   const shiftTime  = snap.workStartTime && snap.workEndTime
//     ? `${snap.workStartTime} → ${snap.workEndTime}${snap.isNightShift ? ' 🌙' : ''}`
//     : '—';
//   const isAdmin   = snap.role === 'admin';
//   const isGlobal  = snap.adminScope?.type === 'GLOBAL';

//   return (
//     <div className="card mb-4 border-0 shadow-sm">
//       <div className="card-body">
//         {/* snapshot notice */}
//         <div className="alert alert-light py-1 px-3 mb-3 d-flex align-items-center gap-2" style={{ fontSize: 12 }}>
//           <i className="fas fa-camera text-secondary" />
//           <span className="text-muted">{t('payroll.snapshotNote')} — {String(period?.month).padStart(2,'0')}/{period?.year}</span>
//         </div>

//         <div className="row g-3 align-items-start">
//           {/* Avatar + Name */}
//           <div className="col-12 col-md-auto d-flex align-items-center gap-3">
//             <div className="rounded-circle bg-primary d-flex align-items-center justify-content-center text-muted fw-bold flex-shrink-0"
//               style={{ width: 60, height: 60, fontSize: 20 }}>
//               {initials}
//             </div>
//             <div>
//               <div className="d-flex align-items-center gap-2 flex-wrap">
//                 <h5 className="mb-0 fw-bold">{snap.name}</h5>
//                 <span className={`badge bg-${statusCfg.color} bg-opacity-10 text-${statusCfg.color} border border-${statusCfg.color} border-opacity-25`}>
//                   {t(`employment.${statusCfg.label}`)}
//                 </span>
//                 <span className={`badge ${isAdmin ? 'bg-warning text-dark' : 'bg-secondary'}`}>
//                   <i className={`fas ${isAdmin ? 'fa-user-shield' : 'fa-user'} me-1`} />
//                   {isAdmin ? (isGlobal ? t('roles.superAdmin') : t('roles.branchAdmin')) : t('roles.staff')}
//                 </span>
//               </div>
//               <div className="text-muted small mt-1"><i className="fas fa-envelope me-1" />{snap.email}</div>
//               {snap.phone && <div className="text-muted small"><i className="fas fa-phone me-1" />{snap.phone}</div>}
//               {startDate && (
//                 <div className="text-muted small">
//                   <i className="fas fa-calendar-alt me-1" />
//                   {t('payroll.employedSince')}: {
//                   // new Date(startDate).toLocaleDateString('en-GB')
                  
//                   formatDisplayDate(startDate, tz)
//                   }
//                 </div>
//               )}
//             </div>
//           </div>

//           <div className="col-auto d-none d-md-flex align-items-center">
//             <div className="vr" style={{ height: 80 }} />
//           </div>

//           {/* Work Info */}
//           <div className="col-12 col-md">
//             <div className="row g-2">
//               <div className="col-6 col-sm-3">
//                 <div className="text-muted small">{t('payroll.baseSalary')}</div>
//                 <div className="fw-bold text-success">
//                   {snap.salary?.toLocaleString() || '—'}
//                   <span className="text-muted small ms-1">{t('common.currency')}</span>
//                 </div>
//               </div>
//               <div className="col-6 col-sm-3">
//                 <div className="text-muted small">{t('payroll.shift')}</div>
//                 <div className="fw-semibold small">{shiftTime}</div>
//               </div>
//               <div className="col-6 col-sm-3">
//                 <div className="text-muted small">{t('payroll.workingDays')}</div>
//                 <div className="fw-semibold small">
//                   {Array.isArray(snap.workingDaysNames) ? snap.workingDaysNames.length : (snap.requiredWorkingDays || '—')} {t('payroll.daysPerWeek')}
//                 </div>
//               </div>
//               <div className="col-6 col-sm-3">
//                 <div className="text-muted small">{t('payroll.period')}</div>
//                 <div className="fw-semibold small">{String(period?.month).padStart(2,'0')}/{period?.year}</div>
//               </div>

//               {/* Branches */}
//               {snap.branches?.length > 0 && (
//                 <div className="col-12">
//                   <div className="text-muted small mb-1"><i className="fas fa-building me-1" />{t('payroll.branches')}:</div>
//                   <div className="d-flex flex-wrap gap-1">
//                     {snap.branches.map((b, i) => (
//                       <span key={i} className="badge bg-info bg-opacity-10 text-info border border-info border-opacity-25 small">
//                         {b.name || b}
//                       </span>
//                     ))}
//                   </div>
//                 </div>
//               )}

//               {/* Departments */}
//               {snap.departments?.length > 0 && (
//                 <div className="col-12">
//                   <div className="text-muted small mb-1"><i className="fas fa-sitemap me-1" />{t('payroll.departments')}:</div>
//                   <div className="d-flex flex-wrap gap-1">
//                     {snap.departments.map((d, i) => (
//                       <span key={i} className="badge bg-warning bg-opacity-10 text-warning border border-warning border-opacity-25 small">
//                         {d.name || d}
//                       </span>
//                     ))}
//                   </div>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// /* ════════════════════════════════════════════════
//    Daily Breakdown Table
// ════════════════════════════════════════════════ */
// const DAY_STATUS_CLASS = {
//   NON_WORKING_DAY:        'table-light text-muted',
//   ABSENT_NO_PERMISSION:   'table-danger',
//   LEAVE_UNPAID:           'table-warning',
//   WORKING:                '',
//   LEAVE_PAID:             'table-success',
//   NOT_EMPLOYED:           'table-secondary',
//   PRE_WORKGUARD: 'table-info',

// };

// function renderDayStatus(d, t) {
//   if (d.decisionType === 'NON_WORKING_DAY') {
//     if (d.nonWorkingReason === 'WEEKLY_OFF') return t('attendance.weeklyOff');
//     if (d.nonWorkingReason === 'HOLIDAY')   return t('attendance.holiday');
//     return t('attendance.nonWorkingDay');
//   }
//   return t(`attendance.${d.decisionType}`, { defaultValue: d.decisionType });
// }

// function DailyTable({ daily, t ,tz}) {
//   if (!daily?.length) return null;
//   return (
//     <div className="card mb-4">
//       <div className="card-header bg-white border-0 py-3">
//        <h5 className="mb-0 fw-semibold d-flex align-items-center flex-wrap gap-2">

//   <div>
//     <i className="fas fa-calendar-alt me-2 text-primary" />
//     {t('payroll.dailyBreakdown')}
//   </div>

//   <span
//     className="badge bg-secondary"
//     style={{ fontSize: 12 }}
//   >
//     {daily.length} {t('payroll.days')}
//   </span>

//   <span
//     className="badge bg-light text-dark border"
//     style={{ fontSize: 11 }}
//   >
//     <i className="fas fa-globe me-1" />
//     {tz}
//   </span>

// </h5>
//       </div>
//       <div className="table-responsive">
//         <table className="table table-sm table-bordered align-middle mb-0">
//           <thead className="table-dark">
//             <tr>
//               <th style={{ width: 100 }}>{t('common.date')}</th>
//               <th>{t('common.status')}</th>
//               {/* <th className="text-center text-warning">{t('payroll.late')}</th>
//               <th className="text-center text-warning">{t('payroll.earlyLeave')}</th>
//               <th className="text-center text-warning">{t('payroll.transit')}</th>
//               <th>Gap (min)</th>
// <th>Gap Rate</th>
//               <th className="text-center text-danger">{t('payroll.absence')}</th> */}

//               <th>{t('payroll.deductions')}</th>
              
//               <th className="text-center text-success">{t('payroll.overtime')}</th>
//               <th className="text-center text-info">{t('payroll.bonus')}</th>
//               <th className="text-end fw-bold">{t('payroll.dayTotalDeduction')}</th>
//             </tr>
//           </thead>
//           <tbody>
//             {daily.map((d, i) => {
//               const rowClass = DAY_STATUS_CLASS[d.decisionType] || '';
//               const ded      = d.deductions || {};
//               const otAmt = d.overtime?.total || 0;
// const bonusAmt = d.bonus?.total || 0;

//               // const otAmt    = d.overtimeAmount  || 0;
//               // const bonusAmt = d.bonusAmount     || 0;
//               const total    = d.total           || 0;
//               return (
//                 <tr key={i} className={rowClass}>

                  
//                   <td className="small fw-semibold">
//                       {formatDisplayDate(d.date, tz)}

                   
//                   </td>
//                   <td>
//                     <span className="small">{renderDayStatus(d, t)}</span>
//                   </td>
//                   {/* <td className="text-center small text-warning">
//                     {ded.late ? (
//                       <span title={fmtMin(d.lateMinutes)}>{fmt(ded.late)}</span>
//                     ) : '—'}
//                   </td>
//                   <td className="text-center small text-warning">
//                     {ded.earlyLeave ? fmt(ded.earlyLeave) : '—'}
//                   </td>
//                   <td className="text-center small text-warning">
//                     {ded.transit ? fmt(ded.transit) : '—'}
//                   </td>
             
// <td className="small text-warning">
//   {d.gap ? (
//     <span
//       title={`${d.gap.minutes} min × rate ${d.gap.rate}`}
//       className="fw-semibold"
//     >
//       {d.gap.minutes}m
//     </span>
//   ) : '—'}
// </td>
// <td className="small text-muted">
//   {d.gap?.rate ?? '—'}
// </td>

//                   <td className="text-center small text-danger fw-semibold">
//                     {ded.absence ? fmt(ded.absence) : '—'}
//                   </td> */}
                  
//            <td className="small">
//   {(
//     ded.late ||
//     ded.earlyLeave ||
//     ded.transit ||
//     ded.gap ||
//     ded.absence ||
//     ded.notEmployed
//   ) ? (
//     <div className="d-flex flex-column gap-1">

//       {ded.late > 0 && (
//         <div className="d-flex justify-content-between text-warning">
// <span className="text-muted small">Late</span>
//           <span>{fmt(ded.late)}</span>
//         </div>
//       )}

//       {ded.earlyLeave > 0 && (
//         <div className="d-flex justify-content-between text-warning">
//           <span>Early</span>
//           <span>{fmt(ded.earlyLeave)}</span>
//         </div>
//       )}

//       {ded.transit > 0 && (
//         <div className="d-flex justify-content-between text-warning">
//           <span>Transit</span>
//           <span>{fmt(ded.transit)}</span>
//         </div>
//       )}

//       {d.gap && (
//         <div
//           className="d-flex justify-content-between text-warning"
//           title={`${d.gap.minutes} min × rate ${d.gap.rate}`}
//         >
//           <span>Gap ({d.gap.minutes}m)</span>
//           <span>{fmt(d.gap.amount)}</span>
//         </div>
//       )}

//       {ded.absence > 0 && (
//         <div className="d-flex justify-content-between text-danger">
//           <span>Absence</span>
//           <span>{fmt(ded.absence)}</span>
//         </div>
//       )}
//   {ded.notEmployed > 0 && (
//         <div className="d-flex justify-content-between text-secondary">
//           <span>Not Employed</span>
//           <span>{fmt(ded.notEmployed)}</span>
//         </div>
//       )}

//     </div>
//   ) : '—'}
// </td>


//                   <td className="text-center small text-success">
//                     {otAmt > 0 ? <strong>+{fmt(otAmt)}</strong> : '—'}
//                   </td>
//                   <td className="text-center small text-info">
//                     {bonusAmt > 0 ? <strong>+{fmt(bonusAmt)}</strong> : '—'}
//                   </td>
//                   <td className={`text-end small fw-bold ${total < 0 ? 'text-danger' : total > 0 ? 'text-success' : ''}`}>
//                     {total !== 0 ? fmt(total) : '—'}
//                   </td>
//                 </tr>
//               );
//             })}
//           </tbody>
//           {/* Footer totals */}
//           <tfoot className="table-secondary fw-bold">
//             <tr>
//               {/* <td colSpan={2}>{t('payroll.totals')}</td>
//               <td className="text-center text-warning">{fmt(daily.reduce((s,d)=>s+(d.deductions?.late||0),0))}</td>
//               <td className="text-center text-warning">{fmt(daily.reduce((s,d)=>s+(d.deductions?.earlyLeave||0),0))}</td>
//               <td className="text-center text-warning">{fmt(daily.reduce((s,d)=>s+(d.deductions?.transit||0),0))}</td>
//               <td className="text-center text-danger">{fmt(daily.reduce((s,d)=>s+(d.deductions?.absence||0),0))}</td>
//           <td className="text-center text-success">
//   +{fmt(daily.reduce((s,d)=>s+(d.overtime?.total||0),0))}
// </td>
//               <td className="text-center text-info">
//   +{fmt(daily.reduce((s,d)=>s+(d.bonus?.total||0),0))}
// </td>
//               <td className="text-end">{fmt(daily.reduce((s,d)=>s+(d.total||0),0))}</td> */}
          
//     <td colSpan={2}>{t('payroll.totals')}</td>

//     <td>
//   <div className="d-flex flex-column small">

//     <div className="d-flex justify-content-between text-warning">
//       <span className="text-muted small">Late</span>

//       {/* <span>Late</span> */}
//       <span>{fmt(daily.reduce((s,d)=>s+(d.deductions?.late||0),0))}</span>
//     </div>

//     <div className="d-flex justify-content-between text-warning">
//       <span className="text-muted small">Early</span>
//       <span>{fmt(daily.reduce((s,d)=>s+(d.deductions?.earlyLeave||0),0))}</span>
//     </div>

//     <div className="d-flex justify-content-between text-warning">
//       <span className="text-muted small">Transit</span>
//       <span>{fmt(daily.reduce((s,d)=>s+(d.deductions?.transit||0),0))}</span>
//     </div>

//     <div className="d-flex justify-content-between text-warning">
//       <span className="text-muted small">Gap</span>
//       <span>{fmt(daily.reduce((s,d)=>s+(d.deductions?.gap||0),0))}</span>
//     </div>

//     <div className="d-flex justify-content-between text-danger">
//       <span className="text-muted small">Absence</span>
//       <span>{fmt(daily.reduce((s,d)=>s+(d.deductions?.absence||0),0))}</span>
//     </div>
// <div className="d-flex justify-content-between text-secondary">
//       <span className="text-muted small">Not Employed</span>
//       <span>{fmt(daily.reduce((s,d)=>s+(d.deductions?.notEmployed||0),0))}</span>
//     </div>
//   </div>
// </td>

//     <td className="text-center text-success">
//       +{fmt(daily.reduce((s,d)=>s+(d.overtime?.total||0),0))}
//     </td>

//     <td className="text-center text-info">
//       +{fmt(daily.reduce((s,d)=>s+(d.bonus?.total||0),0))}
//     </td>

//     <td className="text-end">
//       {fmt(daily.reduce((s,d)=>s+(d.total||0),0))}
//     </td>
//   </tr>
// </tfoot>
//         </table>
//       </div>
//     </div>
//   );
// }

// /* ════════════════════════════════════════════════
//    Policy Scope Badge
// ════════════════════════════════════════════════ */
// function PolicyScopeBadge({ p, t }) {
//   const map = {
//     global:     { color: 'primary',   icon: 'fa-globe',      label: 'Global' },
//     branch:     { color: 'info',      icon: 'fa-building',   label: p.branchName || 'Branch' },
//     role:       { color: 'warning',   icon: 'fa-user-shield',label: p.role === 'admin' ? 'Admin' : 'Staff' },
//     user:       { color: 'success',   icon: 'fa-user',       label: t('payroll.userSpecific') },
//     department: { color: 'secondary', icon: 'fa-sitemap',    label: 'Department' },
//   };
//   const cfg = map[p.scope] || { color: 'secondary', icon: 'fa-circle', label: '—' };
//   return (
//     <span className={`badge bg-${cfg.color}`}>
//       <i className={`fas ${cfg.icon} me-1`} />{cfg.label}
//     </span>
//   );
// }

// /* ════════════════════════════════════════════════
//    OT Badge
// ════════════════════════════════════════════════ */
// function OtBadge({ entry, t }) {
//   const cfg      = OT_TYPE_CONFIG[entry.type] || { color: 'secondary', icon: 'fa-circle' };
//   const isPurple = cfg.color === 'purple';
//   if (isPurple) return (
//     <span className="badge border" style={{ background: '#f3e8ff', color: '#7c3aed', borderColor: '#c4b5fd' }}>
//       <i className={`fas ${cfg.icon} me-1`} />{t(`overtimeEntry.types.${entry.type}`)}
//     </span>
//   );
//   return (
//     <span className={`badge bg-${cfg.color} bg-opacity-10 text-${cfg.color} border border-${cfg.color} border-opacity-25`}>
//       <i className={`fas ${cfg.icon} me-1`} />{t(`overtimeEntry.types.${entry.type}`)}
//     </span>
//   );
// }

// /* ════════════════════════════════════════════════
//    Main Page
// ════════════════════════════════════════════════ */
// const PayrollRunDetailsPage = () => {
//   const { t }    = useTranslation("Payroll");
//   const { id }   = useParams();
//   const navigate = useNavigate();

//   const [loading,       setLoading]       = useState(true);
//   // const [dailyLoading,  setDailyLoading]  = useState(false);
//   const [approving,     setApproving]     = useState(false);
//   const [run,           setRun]           = useState(null);
//   // const [daily,         setDaily]         = useState(null);
//   const [toast,         setToast]         = useState(null);
//   const [confirmAction, setConfirmAction] = useState(null);
// const [adjustAmount, setAdjustAmount] = useState('');
//   const [adjustReason, setAdjustReason] = useState('');
//   const [savingAdjustment, setSavingAdjustment] = useState(false);
//   const [editingAdjustment, setEditingAdjustment] = useState(false);
//   const loadRun = useCallback(async () => {
//     try {
//       setLoading(true);
//       const res = await getPayrollRunById(id);
//       setRun(res.payrollRun);
//     } catch (err) {
//       setToast({ type: 'error', message: err.response?.data?.message || t('payroll.loadError') });
//     } finally {
//       setLoading(false);
//     }
//   }, [id]);

//   // ── Load daily breakdown from preview API ──
//   // const loadDaily = useCallback(async (userId, year, month) => {
//   //   try {
//   //     setDailyLoading(true);
//   //     const res = await previewPayroll({ userId, year, month });
//   //     setDaily(res.payroll?.audit?.daily || []);
//   //   } catch {
//   //     setDaily([]);
//   //   } finally {
//   //     setDailyLoading(false);
//   //   }
//   // }, []);

//   useEffect(() => { loadRun(); }, [loadRun]);
// useEffect(() => {
//     if (run?.manualAdjustment?.amount) {
//       setAdjustAmount(String(run.manualAdjustment.amount));
//       setAdjustReason(run.manualAdjustment.reason || '');
//     } else {
//       setAdjustAmount('');
//       setAdjustReason('');
//     }
//   }, [run?._id, run?.manualAdjustment?.amount]);

//   // useEffect(() => {
//   //   if (run?.user?._id && run?.period) {
//   //     loadDaily(run.user._id, run.period.year, run.period.month);
//   //   }
//   // }, [run]);

//   const handleApprove = () => {
//     const hasMultiPolicy = (run?.policyTimeline?.length || 0) > 1;
//     setConfirmAction({
//       message: hasMultiPolicy ? t('payroll.confirmApproveMultiplePolicies') : t('payroll.confirmApprove'),
//       action: async () => {
//         try {
//           setApproving(true);
//           await approvePayroll(run._id);
//           await loadRun();
//           setToast({ type: 'success', message: t('payroll.approved') });
//         } catch (err) {
//           setToast({ type: 'error', message: err.response?.data?.message || t('payroll.approveError') });
//         } finally {
//           setApproving(false);
//         }
//       },
//     });
//   };

// const handleSaveAdjustment = async () => {
//     const amount = Number(adjustAmount) || 0;
//     if (amount !== 0 && !adjustReason.trim()) {
//       setToast({ type: 'error', message: t('payroll.adjustmentReasonRequired') });
//       return;
//     }
//     try {
//       setSavingAdjustment(true);
//       const res = await updateManualAdjustment(run._id, { amount, reason: adjustReason.trim() });
//       setRun(res.payrollRun);
//       setEditingAdjustment(false);
//       setToast({ type: 'success', message: t('payroll.adjustmentSaved') });
//     } catch (err) {
//       setToast({ type: 'error', message: err.response?.data?.message || t('payroll.adjustmentError') });
//     } finally {
//       setSavingAdjustment(false);
//     }
//   };

//   const handleClearAdjustment = async () => {
//     try {
//       setSavingAdjustment(true);
//       const res = await updateManualAdjustment(run._id, { amount: 0, reason: '' });
//       setRun(res.payrollRun);
//       setAdjustAmount(''); setAdjustReason('');
//       setEditingAdjustment(false);
//       setToast({ type: 'success', message: t('payroll.adjustmentCleared') });
//     } catch (err) {
//       setToast({ type: 'error', message: err.response?.data?.message || t('payroll.adjustmentError') });
//     } finally {
//       setSavingAdjustment(false);
//     }
//   };

//   if (loading) return (
//     <div className="text-center py-5">
//       <span className="spinner-border text-primary" />
//     </div>
//   );
// if (!run) return null;

// const tz = run?.timezone || 'UTC';
// const daily = run?.audit?.daily || [];
 
//   const isApproved  = run.status === 'approved';
//   const overtime    = run.overtime || { total: 0, breakdown: [] };
//   const bonus       = run.bonus    || { total: 0, breakdown: [] };
//   // ✅ بنستخدم الـ snapshot لو موجود، fallback للـ populate
//   const empData     = run.employeeSnapshot || run.user;

//   return (
//     <div className="container-fluid payroll-page">

//       {/* Header */}
//       <div className="d-flex justify-content-between align-items-center mb-4">
//         <h3 className="mb-0">
//           <i className="fas fa-file-invoice-dollar me-2 text-primary" />
//           {t('payroll.detailsTitle')}
//         </h3>
//         <div className="d-flex align-items-center gap-2">
//           <span className={`badge fs-6 ${isApproved ? 'bg-success' : 'bg-warning text-dark'}`}>
//             {isApproved ? `✓ ${t('payroll.statusApproved')}` : `⏳ ${t('payroll.statusDraft')}`}
//           </span>
        
//           <button className="btn btn-sm btn-outline-secondary" onClick={() => navigate(-1)}>
//             <i className="fas fa-arrow-left me-1" />{t('common.back')}
//           </button>
//         </div>
//       </div>

//       {/* Employee Card — from snapshot */}

//       <EmployeeCard snap={empData} period={run.period} t={t} tz={tz} />

//       {/* <EmployeeCard snap={empData} period={run.period} t={t} /> */}

//       {/* Salary Summary */}
//       <div className="card mb-4">
//         <div className="card-body">
//           <h5 className="mb-3 fw-semibold">{t('payroll.summary')}</h5>
//           <div className="row g-3">
//             {[
//               { label: t('payroll.baseSalary'),    value: fmt(run.baseSalary),    color: '' },
//               { label: t('payroll.dailySalary'),   value: fmt(run.dailySalary),   color: '' },
//               { label: t('payroll.hourlySalary'),  value: fmt(run.hourlySalary),  color: '' },
//               { label: t('payroll.netSalary'),     value: fmt(run.netSalary),     color: 'text-success fs-5 fw-bold' },
//             ].map(({ label, value, color }) => (
//               <div className="col-6 col-md-3" key={label}>
//                 <div className="text-muted small">{label}</div>
//                 <div className={`fw-semibold ${color}`}>{value}</div>
//               </div>
//             ))}
//           </div>

//           {/* System Formula */}
//           <div className="alert alert-light border mt-3 mb-0 small font-monospace">
//             <i className="fas fa-calculator me-2 text-primary" />
//             <strong>{t('payroll.systemCalculated')}:</strong>{' '}
//             {fmt(run.baseSalary)}
//             {' − '}<span className="text-danger">{fmt(run.deductions?.total)}</span>
//             {overtime.total > 0 && <> + <span className="text-success">{fmt(overtime.total)} OT</span></>}
//             {bonus.total > 0    && <> + <span className="text-info">{fmt(bonus.total)} Bonus</span></>}
//             {' = '}<strong>{fmt(run.netSalaryBeforeAdjustment ?? run.netSalary)}</strong>
//           </div>

//           {/* Adjustment line — تظهر بس لو فيه تعديل مطبّق */}
//           {run.manualAdjustment?.amount ? (
//             <div className="alert alert-light border mt-2 mb-0 small font-monospace">
//               <i className="fas fa-user-edit me-2 text-warning" />
//               <strong>{t('payroll.manualAdjustment')}:</strong>{' '}
//               <span className={run.manualAdjustment.amount > 0 ? 'text-success' : 'text-danger'}>
//                 {run.manualAdjustment.amount > 0 ? '+' : ''}{fmt(run.manualAdjustment.amount)}
//               </span>
//             </div>
//           ) : null}

//           {/* Final */}
//           <div className="alert alert-success bg-opacity-10 border-success border-opacity-25 mt-2 mb-0 small font-monospace d-flex justify-content-between align-items-center">
//             <span><i className="fas fa-flag-checkered me-2 text-success" /><strong>{t('payroll.finalNet')}:</strong></span>
//             <strong className="text-success fs-6">{fmt(run.netSalary)}</strong>
//           </div>
//         </div>
//       </div>

//       {/* Manual Adjustment Card — قبل approve بس */}
//       {!isApproved && (
//         <div className="card mb-4 border-warning border-opacity-50">
//           <div className="card-header bg-warning bg-opacity-10 d-flex align-items-center justify-content-between">
//             <h5 className="mb-0 text-warning-emphasis">
//               <i className="fas fa-user-edit me-2" />{t('payroll.manualAdjustment')}
//               <span className="badge bg-secondary ms-2" style={{ fontSize: 10 }}>{t('common.optional')}</span>
//             </h5>
//             {run.manualAdjustment?.amount && !editingAdjustment ? (
//               <button className="btn btn-sm btn-outline-secondary" onClick={() => setEditingAdjustment(true)}>
//                 <i className="fas fa-edit me-1" />{t('common.edit')}
//               </button>
//             ) : null}
//           </div>
//           <div className="card-body">

//             {/* حالة عرض — فيه تعديل مطبّق بالفعل ومش في وضع التعديل */}
//             {run.manualAdjustment?.amount && !editingAdjustment ? (
//               <div className="row g-3 align-items-center">
//                 <div className="col-md-3">
//                   <div className="text-muted small">{t('payroll.adjustmentAmount')}</div>
//                   <div className={`fw-bold fs-5 ${run.manualAdjustment.amount > 0 ? 'text-success' : 'text-danger'}`}>
//                     {run.manualAdjustment.amount > 0 ? '+' : ''}{fmt(run.manualAdjustment.amount)}
//                   </div>
//                 </div>
//                 <div className="col-md-6">
//                   <div className="text-muted small">{t('payroll.adjustmentReason')}</div>
//                   <div className="small">{run.manualAdjustment.reason || '—'}</div>
//                 </div>
//                 <div className="col-md-3">
//                   <div className="text-muted small">{t('payroll.adjustmentBy')}</div>
//                   <div className="small">
//                     {run.manualAdjustment.appliedBy?.name || '—'}
//                     <div className="text-muted" style={{ fontSize: 11 }}>
//                       {run.manualAdjustment.appliedAt ? formatDisplayDate(run.manualAdjustment.appliedAt, tz) : ''}
//                     </div>
//                   </div>
//                 </div>
//                 <div className="col-12">
//                   <button className="btn btn-sm btn-outline-danger" disabled={savingAdjustment} onClick={handleClearAdjustment}>
//                     <i className="fas fa-times me-1" />{t('payroll.removeAdjustment')}
//                   </button>
//                 </div>
//               </div>
//             ) : (
//               /* حالة الإدخال/التعديل */
//               <div className="row g-3">
//                 <div className="col-md-3">
//                   <label className="form-label small fw-semibold">{t('payroll.adjustmentAmount')}</label>
//                   <input
//                     type="number" step="0.01" className="form-control"
//                     placeholder={t('payroll.adjustmentAmountPlaceholder')}
//                     value={adjustAmount}
//                     onChange={e => setAdjustAmount(e.target.value)}
//                   />
//                   <div className="form-text">{t('payroll.adjustmentAmountHint')}</div>
//                 </div>
//                 <div className="col-md-6">
//                   <label className="form-label small fw-semibold">{t('payroll.adjustmentReason')}</label>
//                   <input
//                     type="text" className="form-control"
//                     placeholder={t('payroll.adjustmentReasonPlaceholder')}
//                     value={adjustReason}
//                     onChange={e => setAdjustReason(e.target.value)}
//                   />
//                 </div>
//                 <div className="col-md-3 d-flex align-items-end gap-2">
//                   <button className="btn btn-warning flex-grow-1" disabled={savingAdjustment || !adjustAmount} onClick={handleSaveAdjustment}>
//                     {savingAdjustment ? <span className="spinner-border spinner-border-sm me-1" /> : <i className="fas fa-check me-1" />}
//                     {t('payroll.applyAdjustment')}
//                   </button>
//                   {editingAdjustment && (
//                     <button className="btn btn-outline-secondary" onClick={() => {
//                       setEditingAdjustment(false);
//                       setAdjustAmount(run.manualAdjustment?.amount ? String(run.manualAdjustment.amount) : '');
//                       setAdjustReason(run.manualAdjustment?.reason || '');
//                     }}>
//                       {t('common.cancel')}
//                     </button>
//                   )}
//                 </div>

//                 {/* Live preview */}
//                 {adjustAmount && Number(adjustAmount) !== 0 && (
//                   <div className="col-12">
//                     <div className="alert alert-light border small font-monospace mb-0">
//                       {fmt(run.netSalaryBeforeAdjustment ?? run.netSalary)}
//                       {' '}
//                       <span className={Number(adjustAmount) > 0 ? 'text-success' : 'text-danger'}>
//                         {Number(adjustAmount) > 0 ? '+' : ''}{fmt(Number(adjustAmount))}
//                       </span>
//                       {' = '}
//                       <strong className="text-success">
//                         {fmt((run.netSalaryBeforeAdjustment ?? run.netSalary) + Number(adjustAmount))}
//                       </strong>
//                     </div>
//                   </div>
//                 )}
//               </div>
//             )}
//           </div>
//         </div>
//       )}

//       {/* Details row */}
//       {run.details && (
//         <div className="row g-3 mb-4">
//           {[
//             { label: t('payroll.paidLeaveDays'),      value: run.details.paidLeaveDays,      icon: 'fa-umbrella-beach', color: 'success' },
//             { label: t('payroll.approvedUnpaidDays'),  value: run.details.approvedUnpaidDays, icon: 'fa-calendar-times', color: 'warning' },
//             { label: t('payroll.absences'),            value: run.details.absences,           icon: 'fa-user-times',    color: 'danger'  },
//             { label: t('payroll.lateDeductionDays'),   value: run.details.lateDeductionDays,  icon: 'fa-clock',         color: 'warning' },
//           ].map(({ label, value, icon, color }) => (
//             <div className="col-6 col-md-3" key={label}>
//               <div className={`card border-${color} border-opacity-25 h-100`}>
//                 <div className="card-body py-2 text-center">
//                   <i className={`fas ${icon} text-${color} mb-1`} />
//                   <div className={`fw-bold fs-5 text-${color}`}>{value ?? '—'}</div>
//                   <div className="text-muted" style={{ fontSize: 11 }}>{label}</div>
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>
//       )}

//       {/* Deductions */}
//       <div className="card mb-4">
//         <div className="card-body">
//           <h5 className="mb-3 fw-semibold">{t('payroll.deductions')}</h5>
//           <div className="table-responsive">
//           <table className="table table-bordered mb-0">
//             <tbody>
//               {[
//                 [t('payroll.absence'),    run.deductions?.absence],
//                 [t('payroll.late'),       run.deductions?.late],
//                 [t('payroll.earlyLeave'), run.deductions?.earlyLeave],
//                 [t('payroll.transit'),    run.deductions?.transit],
//                 [t('payroll.gap'), run.deductions?.gap],
//                 [t('payroll.notEmployed'), run.deductions?.notEmployed],
//               ].map(([label, val]) => (
//                 <tr key={label}>
//                   <td>{label}</td>
//                   <td className="text-end text-danger">{fmt(val)}</td>
//                 </tr>
//               ))}
//               <tr className="table-light fw-bold">
//                 <td>{t('payroll.totalDeductions')}</td>
//                 <td className="text-end text-danger">{fmt(run.deductions?.total)}</td>
//               </tr>
//             </tbody>
//           </table>
//           </div>
//         </div>
//       </div>

//       {/* Overtime */}
//       {overtime.total > 0 && (
//         <div className="card mb-4 border-success border-opacity-50">
//           <div className="card-header bg-success bg-opacity-10 d-flex align-items-center justify-content-between">
//             <h5 className="mb-0 text-success">
//               <i className="fas fa-clock me-2" />{t('payroll.overtime')}
//             </h5>
//             <span className="badge bg-success fs-6">+ {fmt(overtime.total)}</span>
//           </div>
//           <div className="card-body p-0">
//             <div className="table-responsive">
//               <table className="table table-hover align-middle mb-0">
//                 <thead className="table-light">
//                   <tr>
//                     <th>{t('payroll.otDate')}</th>
//                     <th>{t('payroll.otType')}</th>
//                     <th>{t('payroll.otSource')}</th>
//                     <th className="text-center">{t('payroll.otMinutes')}</th>
//                     <th className="text-center">{t('payroll.otRate')}</th>
//                     <th className="text-end">{t('payroll.otAmount')}</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {overtime.breakdown.map((entry, i) => (
//                     <tr key={i}>
//                       {/* <td className="small">
                        
                  

//   {formatDisplayDate(entry.date, tz)}

//                       </td> */}

//                       <td className="small">

//   <div>
//     {formatDisplayDate(entry.date, tz)}
//   </div>

//   <span className="badge bg-light text-dark border small mt-1">
//     {tz}
//   </span>

// </td>

//                       {/* <td><OtBadge entry={entry} t={t} /></td> */}

// <td>

//   <OtBadge entry={entry} t={t} />

//   {entry.policySnapshot?.name && (
//     <div className="small text-muted mt-1">

//       <i className="fas fa-file-contract me-1" />

//       {entry.policySnapshot.name}

//     </div>
//   )}

// </td>
//                       <td>
//                         <span className="badge bg-light text-secondary border small">
//                           {t(`overtimeEntry.sources.${entry.source || 'auto'}`)}
//                         </span>
//                       </td>
//                       <td className="text-center small">
//                         {entry.type === 'EXCEPTIONAL' ? '—' : `${entry.minutes}m`}
//                       </td>
//                       <td className="text-center small">
//                         {entry.type === 'EXCEPTIONAL' ? '—'
//                           : entry.rateType === 'fixed'
//                             ? <span className="badge bg-light text-dark border">fixed</span>
//                             : `${entry.multiplier}x`}
//                       </td>
//                       <td className="text-end fw-semibold text-success">+ {fmt(entry.amount)}</td>
//                     </tr>
//                   ))}
//                 </tbody>
//                 <tfoot className="table-light">
//                   <tr>
//                     <td colSpan={5} className="text-end fw-bold">{t('payroll.totalOT')}</td>
//                     <td className="text-end fw-bold text-success">+ {fmt(overtime.total)}</td>
//                   </tr>
//                 </tfoot>
//               </table>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Bonus */}
//       {bonus.total > 0 && (
//         <div className="card mb-4 border-info border-opacity-50">
//           <div className="card-header bg-info bg-opacity-10 d-flex align-items-center justify-content-between">
//             <h5 className="mb-0 text-info">
//               <i className="fas fa-gift me-2" />{t('payroll.bonus')}
//             </h5>
//             <span className="badge bg-info fs-6">+ {fmt(bonus.total)}</span>
//           </div>
//           <div className="card-body p-0">
//             <div className="table-responsive">
//               <table className="table table-hover align-middle mb-0">
//                 <thead className="table-light">
//                   <tr>
//                     <th>{t('payroll.bonusType')}</th>
//                     <th>{t('payroll.bonusNotes')}</th>
//                     <th className="text-end">{t('payroll.bonusAmount')}</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {bonus.breakdown.map((entry, i) => {
//                     const cfg = BONUS_TYPE_CONFIG[entry.type] || { color: 'secondary', icon: 'fa-circle' };
//                     return (
//                       <tr key={i}>
//                         <td>
//                           <span className={`badge bg-${cfg.color} bg-opacity-10 text-${cfg.color} border border-${cfg.color} border-opacity-25`}>
//                             <i className={`fas ${cfg.icon} me-1`} />{t(`payroll.bonusTypes.${entry.type}`)}
//                           </span>
//                         </td>
//                         {/* <td className="small text-muted">
//                           {entry.notes || (
//                             entry.date ? formatDisplayDate(entry.date, tz) : '—'
                        
                        
//                         )}
//                         </td> */}

// <td className="small text-muted">

//   {entry.notes || (
//     entry.date ? (
//       <>
//         <div>
//           {formatDisplayDate(entry.date, tz)}
//         </div>

//         <span className="badge bg-light text-dark border small mt-1">
//           {tz}
//         </span>
//       </>
//     ) : '—'
//   )}

// </td>
//                         <td className="text-end fw-semibold text-info">+ {fmt(entry.amount)}</td>
//                       </tr>
//                     );
//                   })}
//                 </tbody>
//                 <tfoot className="table-light">
//                   <tr>
//                     <td colSpan={2} className="text-end fw-bold">{t('payroll.totalBonus')}</td>
//                     <td className="text-end fw-bold text-info">+ {fmt(bonus.total)}</td>
//                   </tr>
//                 </tfoot>
//               </table>
//             </div>
//           </div>
//         </div>
//       )}



// {/* Policy Timeline */}
// {run.policyTimeline?.length > 0 && (
//   <div className="card mb-4">
//     <div className="card-header bg-white border-0 py-3 d-flex align-items-center justify-content-between">
//       <h5 className="mb-0 fw-semibold">
//         <i className="fas fa-history me-2 text-primary" />{t('payroll.policyTimeline')}
//       </h5>
//       {run.policyTimeline.length > 1 && (
//         <span className="badge bg-warning text-dark">{t('payroll.multiplePolicies')}</span>
//       )}
//     </div>

//     {/* ── Grace Table ── */}
//     <div className="px-3 pt-3">
//       <h6 className="text-muted mb-2">{t('payroll.allowedMinutes')}</h6>
//     </div>
//     <div className="table-responsive px-3">
//       <table className="table table-sm table-bordered mb-3">
//         <thead className="table-light">
//           <tr>
//             <th>{t('payroll.policyScope')}</th>
//             <th>{t('payroll.from')}</th>
//             <th>{t('payroll.to')}</th>
//             <th>{t('payroll.LateGrace')}</th>
//             <th>{t('payroll.EarlyGrace')}</th>
//             <th>{t('payroll.GapGrace')}</th>
//           </tr>
//         </thead>
//         <tbody>
//           {run.policyTimeline.map((p, idx) => {
//             const policyTZ = tz;
//             return (
//               <tr key={idx}>
//                 <td><PolicyScopeBadge p={p} t={t} /></td>
//                 <td className="small">
//                   <div>{formatDisplayDate(p.from, policyTZ)}</div>
//                   <span className="badge bg-light text-dark border small mt-1">{policyTZ}</span>
//                 </td>
//                 <td className="small">
//                   <div>{formatDisplayDate(p.to, policyTZ)}</div>
//                   <span className="badge bg-light text-dark border small mt-1">{policyTZ}</span>
//                 </td>
//                 <td>{p.late?.grace ?? p.grace?.lateMinutes ?? 0} min</td>
//                 <td>{p.earlyLeave?.grace ?? p.grace?.earlyLeaveMinutes ?? 0} min</td>
//                 <td>{p.gap?.minutes ?? p.grace?.gapMinutes ?? 0} min</td>
//               </tr>
//             );
//           })}
//         </tbody>
//       </table>
//     </div>

//     {/* ── Rates Table ── */}
//     <div className="px-3">
//       <h6 className="text-muted mb-2">{t('payroll.deductionsRates')}</h6>
//     </div>
//     <div className="table-responsive px-3 pb-3">
//       <table className="table table-sm table-bordered mb-0">
//         <thead className="table-light">
//           <tr>
//             <th>{t('payroll.policyScope')}</th>
//             <th>{t('payroll.from')}</th>
//             <th>{t('payroll.to')}</th>
//             <th>{t('payroll.lateRate')}</th>
//             <th>{t('payroll.earlyRate')}</th>
//             <th>{t('payroll.transitRate')}</th>
//             <th>{t('payroll.GapRate')}</th>
//             <th>{t('payroll.Absence')}</th>
//           </tr>
//         </thead>
//         <tbody>
//           {run.policyTimeline.map((p, idx) => {
//             const policyTZ = tz;
//             return (
//               <tr key={idx}>
//                 <td><PolicyScopeBadge p={p} t={t} /></td>
//                 <td className="small">
//                   <div>{formatDisplayDate(p.from, policyTZ)}</div>
//                   <span className="badge bg-light text-dark border small mt-1">{policyTZ}</span>
//                 </td>
//                 <td className="small">
//                   <div>{formatDisplayDate(p.to, policyTZ)}</div>
//                   <span className="badge bg-light text-dark border small mt-1">{policyTZ}</span>
//                 </td>
//                 <td>{p.late?.rate ?? p.rates?.latePerMinute ?? 0}</td>
//                 <td>{p.earlyLeave?.rate ?? p.rates?.earlyLeavePerMinute ?? 0}</td>
//                 <td>{p.transit?.rate ?? p.rates?.transitPerMinute ?? 0}</td>
//                 <td>{p.gap?.rate ?? p.rates?.gapPerMinute ?? 0}</td>
//                 <td className="small">
//                   {p.absence?.deductSalary === false
//                     ? t('payroll.noDeduction')
//                     : p.absence?.paid
//                       ? t('payroll.paidAbsence')
//                       : `${((p.absence?.dayRate ?? 1) * 100).toFixed(0)}%`}
//                 </td>
//               </tr>
//             );
//           })}
//         </tbody>
//       </table>
//     </div>
//   </div>
// )}
//       {/* Daily Breakdown */}
//       {/* {dailyLoading ? (
//         <div className="card mb-4">
//           <div className="card-body text-center py-4">
//             <span className="spinner-border spinner-border-sm text-primary me-2" />
//             {t('payroll.loadingDaily')}
//           </div>
//         </div>
//       ) : (
//         <DailyTable daily={daily} t={t} tz={tz} />

//         // <DailyTable daily={daily} t={t} />
//       )} */}

//     {/* Daily Breakdown — frozen PayrollRun snapshot */}
// <DailyTable daily={daily} t={t} tz={tz} />

//       {/* Audit */}
//       <div className="card mb-4">
//         <div className="card-body">
//           <h5 className="mb-3 fw-semibold">{t('payroll.audit')}</h5>
//           <div className="row g-3">
//             <div className="col-md-3">
//               <div className="text-muted small">{t('payroll.generatedAt')}</div>
//               <div className="small">{
              
//               // new Date(run.regeneratedAt || run.generatedAt || run.createdAt).toLocaleString()
//               formatDisplayDate(run.regeneratedAt || run.generatedAt || run.createdAt, tz)
              
//               }</div>
//             </div>
//             <div className="col-md-3">
//               <div className="text-muted small">{t('payroll.generatedBy')}</div>
//               <div className="small">{run.generatedBy?.name || (run.audit?.source === 'system' ? t('payroll.system') : '—')}</div>
//             </div>
//             {run.regeneratedAt && (
//               <div className="col-md-3">
//                 <div className="text-muted small">{t('payroll.regeneratedAt')}</div>
//                 <div className="small">
//                   {/* {new Date(run.regeneratedAt).toLocaleString()} */}


//                   {formatDisplayDate(run.regeneratedAt, tz
//            )}
//                 </div>
//               </div>
//             )}
//             {isApproved && (
//               <div className="col-md-3">
//                 <div className="text-muted small">{t('payroll.approvedAt')}</div>
//                 <div className="small">
                  
//                   {/* {new Date(run.approvedAt).toLocaleString()} */}


//                   {formatDisplayDate(run.approvedAt, tz
// )}
//                 </div>
//               </div>
//             )}
//             {isApproved && run.approvedBy?.name && (
//               <div className="col-md-3">
//                 <div className="text-muted small">{t('payroll.approvedBy')}</div>
//                 <div className="small">{run.approvedBy.name}</div>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>

//       {/* Multiple policies warning */}
//       {(run.policyTimeline?.length || 0) > 1 && (
//         <div className="alert alert-warning mb-4">
//           <i className="fas fa-exclamation-triangle me-2" />
//           {t('payroll.multiplePoliciesWarning')}
//         </div>
//       )}

//       {/* Actions */}
//       {!isApproved && (
//         <div className="d-flex justify-content-end gap-2 mb-4">
//           <button className="btn btn-success" disabled={approving} onClick={handleApprove}>
//             {approving
//               ? <span className="spinner-border spinner-border-sm me-1" />
//               : <i className="fas fa-lock me-1" />}
//             {t('payroll.approve')}
//           </button>
//         </div>
//       )}

//       {/* Confirm Toast */}
//       {confirmAction && (
//         <Toast
//           show={true}
//           type="warning"
//           message={confirmAction.message}
//           confirmText={t('common.confirm')}
//           cancelText={t('common.cancel')}
//           onConfirm={async () => { await confirmAction.action(); setConfirmAction(null); }}
//           onClose={() => setConfirmAction(null)}
//         />
//       )}

//       {/* Notification Toast */}
//       {toast && (
//         <Toast show={true} type={toast.type} message={toast.message} onClose={() => setToast(null)} />
//       )}
//     </div>
//   );
// };

// export default PayrollRunDetailsPage;

// src/pages/payroll/PayrollRunDetailsPage.jsx
import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate }           from 'react-router-dom';
import { useTranslation }                   from 'react-i18next';
import { getPayrollRunById, approvePayroll, updateManualAdjustment,generatePayroll } from '../../services/payroll.api';
import Toast from '../../components/ui/Toast';
import ProfileAvatar from '../../components/common/ProfileAvatar';
import AdvancesBreakdownCard from '../../components/payroll/advances/AdvancesBreakdownCard';
import AllowancesBreakdownCard from '../../components/payroll/allowances/AllowancesBreakdownCard';
import StatutoryBreakdownCard from '../../components/payroll/statutory/StatutoryBreakdownCard';


import AttachmentPanel from '../../components/attachments/AttachmentPanel'
import { formatDisplayDate } from '../../helpers/timezone';
import '../../style/payroll-mobile.css';

/* ── OT / Bonus configs ── */
const OT_TYPE_CONFIG = {
  BEFORE_SHIFT:      { color: 'warning', icon: 'fa-sun'           },
  AFTER_SHIFT_DAY:   { color: 'primary', icon: 'fa-cloud-sun'     },
  AFTER_SHIFT_NIGHT: { color: 'info',    icon: 'fa-moon'          },
  WEEKLY_OFF:        { color: 'success', icon: 'fa-calendar-times' },
  HOLIDAY:           { color: 'danger',  icon: 'fa-umbrella-beach' },
  EXCEPTIONAL:       { color: 'purple',  icon: 'fa-star'           },
};
const BONUS_TYPE_CONFIG = {
  ATTENDANCE_BONUS: { color: 'success', icon: 'fa-user-check' },
  FIXED_BONUS:      { color: 'info',    icon: 'fa-coins'      },
  EXCEPTIONAL:      { color: 'warning', icon: 'fa-star'       },
};
const STATUS_COLORS = {
  active:     { color: 'success',   label: 'active'     },
  resigned:   { color: 'warning',   label: 'resigned'   },
  terminated: { color: 'danger',    label: 'terminated' },
  suspended:  { color: 'secondary', label: 'suspended'  },
};
const fmt   = (n) => n == null ? '—' : Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtMin = (m) => m ? `${Math.floor(m/60)}h ${m%60}m` : '—';

/* ════════════════════════════════════════════════
   Employee Card — from snapshot (frozen at generate time)
════════════════════════════════════════════════ */
function EmployeeCard({ snap, period, t ,tz,avatarSrc, userId, currency}) {
  if (!snap) return null;

  const latestHistory = snap.employmentHistory?.length
    ? [...snap.employmentHistory].sort((a,b) => new Date(b.startDate) - new Date(a.startDate))[0]
    : null;
  const statusCfg = STATUS_COLORS[latestHistory?.status] || { color: 'secondary', label: 'unknown' };
  const startDate  = latestHistory?.startDate || snap.employmentStartDate;
  
  const shiftTime  = snap.workStartTime && snap.workEndTime
    ? `${snap.workStartTime} → ${snap.workEndTime}${snap.isNightShift ? ' 🌙' : ''}`
    : '—';
  const isAdmin   = snap.role === 'admin';
  const isGlobal  = snap.adminScope?.type === 'GLOBAL';

  return (
    <div className="card mb-4 border-0 shadow-sm">
      <div className="card-body">
        {/* snapshot notice */}
        <div className="alert alert-light py-1 px-3 mb-3 d-flex align-items-center gap-2" style={{ fontSize: 12 }}>
          <i className="fas fa-camera text-secondary" />
          <span className="text-muted">{t('payroll.snapshotNote')} — {String(period?.month).padStart(2,'0')}/{period?.year}</span>
        </div>

        <div className="row g-3 align-items-start">
          {/* Avatar + Name */}
          <div className="col-12 col-md-auto d-flex align-items-center gap-3">
            <ProfileAvatar name={snap.name} src={avatarSrc} userId={userId} size={60} />
            <div>
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <h5 className="mb-0 fw-bold">{snap.name}</h5>
                <span className={`badge bg-${statusCfg.color} bg-opacity-10 text-${statusCfg.color} border border-${statusCfg.color} border-opacity-25`}>
                  {t(`employment.${statusCfg.label}`)}
                </span>
                <span className={`badge ${isAdmin ? 'bg-warning text-dark' : 'bg-secondary'}`}>
                  <i className={`fas ${isAdmin ? 'fa-user-shield' : 'fa-user'} me-1`} />
                  {isAdmin ? (isGlobal ? t('roles.superAdmin') : t('roles.branchAdmin')) : t('roles.staff')}
                </span>
              </div>
              <div className="text-muted small mt-1"><i className="fas fa-envelope me-1" />{snap.email}</div>
              {snap.phone && <div className="text-muted small"><i className="fas fa-phone me-1" />{snap.phone}</div>}
              {startDate && (
                <div className="text-muted small">
                  <i className="fas fa-calendar-alt me-1" />
                  {t('payroll.employedSince')}: {
                  // new Date(startDate).toLocaleDateString('en-GB')
                  
                  formatDisplayDate(startDate, tz)
                  }
                </div>
              )}
            </div>
          </div>

          <div className="col-auto d-none d-md-flex align-items-center">
            <div className="vr" style={{ height: 80 }} />
          </div>

          {/* Work Info */}
          <div className="col-12 col-md">
            <div className="row g-2">
              <div className="col-6 col-sm-3">
                <div className="text-muted small">{t('payroll.baseSalary')}</div>
                <div className="fw-bold text-success">
                  {snap.salary?.toLocaleString() || '—'}
                  {/* <span className="text-muted small ms-1">{t('common.currency')}</span> */}

                  <span className="text-muted small ms-1">{currency || ''}</span>
                </div>
              </div>
              <div className="col-6 col-sm-3">
                <div className="text-muted small">{t('payroll.shift')}</div>
                <div className="fw-semibold small">{shiftTime}</div>
              </div>
              <div className="col-6 col-sm-3">
                <div className="text-muted small">{t('payroll.workingDays')}</div>
                <div className="fw-semibold small">
                  {Array.isArray(snap.workingDaysNames) ? snap.workingDaysNames.length : (snap.requiredWorkingDays || '—')} {t('payroll.daysPerWeek')}
                </div>
              </div>
              <div className="col-6 col-sm-3">
                <div className="text-muted small">{t('payroll.period')}</div>
                <div className="fw-semibold small">{String(period?.month).padStart(2,'0')}/{period?.year}</div>
              </div>

              {/* Branches */}
              {snap.branches?.length > 0 && (
                <div className="col-12">
                  <div className="text-muted small mb-1"><i className="fas fa-building me-1" />{t('payroll.branches')}:</div>
                  <div className="d-flex flex-wrap gap-1">
                    {snap.branches.map((b, i) => (
                      <span key={i} className="badge bg-info bg-opacity-10 text-info border border-info border-opacity-25 small">
                        {b.name || b}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Departments */}
              {snap.departments?.length > 0 && (
                <div className="col-12">
                  <div className="text-muted small mb-1"><i className="fas fa-sitemap me-1" />{t('payroll.departments')}:</div>
                  <div className="d-flex flex-wrap gap-1">
                    {snap.departments.map((d, i) => (
                      <span key={i} className="badge bg-warning bg-opacity-10 text-warning border border-warning border-opacity-25 small">
                        {d.name || d}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════
   Daily Breakdown Table
════════════════════════════════════════════════ */
const DAY_STATUS_CLASS = {
  NON_WORKING_DAY:        'table-light text-muted',
  ABSENT_NO_PERMISSION:   'table-danger',
  LEAVE_UNPAID:           'table-warning',
  WORKING:                '',
  LEAVE_PAID:             'table-success',
  NOT_EMPLOYED:           'table-secondary',
  PRE_WORKGUARD: 'table-info',

};

function renderDayStatus(d, t) {
  if (d.decisionType === 'NON_WORKING_DAY') {
    if (d.nonWorkingReason === 'WEEKLY_OFF') return t('attendance.weeklyOff');
    if (d.nonWorkingReason === 'HOLIDAY')   return t('attendance.holiday');
    return t('attendance.nonWorkingDay');
  }
  return t(`attendance.${d.decisionType}`, { defaultValue: d.decisionType });
}

function DailyTable({ daily, t ,tz}) {
  if (!daily?.length) return null;
  return (
    <div className="card mb-4">
      <div className="card-header bg-white border-0 py-3">
       <h5 className="mb-0 fw-semibold d-flex align-items-center flex-wrap gap-2">

  <div>
    <i className="fas fa-calendar-alt me-2 text-primary" />
    {t('payroll.dailyBreakdown')}
  </div>

  <span
    className="badge bg-secondary"
    style={{ fontSize: 12 }}
  >
    {daily.length} {t('payroll.days')}
  </span>

  <span
    className="badge bg-light text-dark border"
    style={{ fontSize: 11 }}
  >
    <i className="fas fa-globe me-1" />
    {tz}
  </span>

</h5>
      </div>
      <div className="table-responsive">
        <table className="table table-sm table-bordered align-middle mb-0 pr-cards pr-daily">
          <thead className="table-dark">
            <tr>
              <th style={{ width: 100 }}>{t('common.date')}</th>
              <th>{t('common.status')}</th>
              {/* <th className="text-center text-warning">{t('payroll.late')}</th>
              <th className="text-center text-warning">{t('payroll.earlyLeave')}</th>
              <th className="text-center text-warning">{t('payroll.transit')}</th>
              <th>Gap (min)</th>
<th>Gap Rate</th>
              <th className="text-center text-danger">{t('payroll.absence')}</th> */}

              <th>{t('payroll.deductions')}</th>
              
              <th className="text-center text-success">{t('payroll.overtime')}</th>
              <th className="text-center text-info">{t('payroll.bonus')}</th>
              <th className="text-end fw-bold">{t('payroll.dayTotalDeduction')}</th>
            </tr>
          </thead>
          <tbody>
            {daily.map((d, i) => {
              const rowClass = DAY_STATUS_CLASS[d.decisionType] || '';
              const ded      = d.deductions || {};
              const otAmt = d.overtime?.total || 0;
const bonusAmt = d.bonus?.total || 0;

              // const otAmt    = d.overtimeAmount  || 0;
              // const bonusAmt = d.bonusAmount     || 0;
              const total    = d.total           || 0;
              return (
                <tr key={i} className={rowClass}>

                  
                  <td className="small fw-semibold" data-label={t('common.date')}>
                      {formatDisplayDate(d.date, tz)}

                   
                  </td>
                  <td data-label={t('common.status')}>
                    <span className="small">{renderDayStatus(d, t)}</span>
                  </td>
                  {/* <td className="text-center small text-warning">
                    {ded.late ? (
                      <span title={fmtMin(d.lateMinutes)}>{fmt(ded.late)}</span>
                    ) : '—'}
                  </td>
                  <td className="text-center small text-warning">
                    {ded.earlyLeave ? fmt(ded.earlyLeave) : '—'}
                  </td>
                  <td className="text-center small text-warning">
                    {ded.transit ? fmt(ded.transit) : '—'}
                  </td>
             
<td className="small text-warning">
  {d.gap ? (
    <span
      title={`${d.gap.minutes} min × rate ${d.gap.rate}`}
      className="fw-semibold"
    >
      {d.gap.minutes}m
    </span>
  ) : '—'}
</td>
<td className="small text-muted">
  {d.gap?.rate ?? '—'}
</td>

                  <td className="text-center small text-danger fw-semibold">
                    {ded.absence ? fmt(ded.absence) : '—'}
                  </td> */}
                  
           <td className="small" data-label={t('payroll.deductions')}>
  {(
    ded.late ||
    ded.earlyLeave ||
    ded.transit ||
    ded.gap ||
    ded.absence ||
    ded.notEmployed
  ) ? (
    <div className="d-flex flex-column gap-1">

      {ded.late > 0 && (
        <div className="d-flex justify-content-between text-warning">
<span className="text-muted small">Late</span>
          <span>{fmt(ded.late)}</span>
        </div>
      )}

      {ded.earlyLeave > 0 && (
        <div className="d-flex justify-content-between text-warning">
          <span>Early</span>
          <span>{fmt(ded.earlyLeave)}</span>
        </div>
      )}

      {ded.transit > 0 && (
        <div className="d-flex justify-content-between text-warning">
          <span>Transit</span>
          <span>{fmt(ded.transit)}</span>
        </div>
      )}

      {d.gap && (
        <div
          className="d-flex justify-content-between text-warning"
          title={`${d.gap.minutes} min × rate ${d.gap.rate}`}
        >
          <span>Gap ({d.gap.minutes}m)</span>
          <span>{fmt(d.gap.amount)}</span>
        </div>
      )}

      {ded.absence > 0 && (
        <div className="d-flex justify-content-between text-danger">
          <span>Absence</span>
          <span>{fmt(ded.absence)}</span>
        </div>
      )}
  {ded.notEmployed > 0 && (
        <div className="d-flex justify-content-between text-secondary">
          <span>Not Employed</span>
          <span>{fmt(ded.notEmployed)}</span>
        </div>
      )}

    </div>
  ) : '—'}
</td>


                  <td className="text-center small text-success" data-label={t('payroll.overtime')}>
                    {otAmt > 0 ? <strong>+{fmt(otAmt)}</strong> : '—'}
                  </td>
                  <td className="text-center small text-info" data-label={t('payroll.bonus')}>
                    {bonusAmt > 0 ? <strong>+{fmt(bonusAmt)}</strong> : '—'}
                  </td>
                  <td className={`text-end small fw-bold ${total < 0 ? 'text-danger' : total > 0 ? 'text-success' : ''}`} data-label={t('payroll.dayTotalDeduction')}>
                    {total !== 0 ? fmt(total) : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
          {/* Footer totals */}
          <tfoot className="table-secondary fw-bold pr-tfoot-card">
            <tr>
              {/* <td colSpan={2}>{t('payroll.totals')}</td>
              <td className="text-center text-warning">{fmt(daily.reduce((s,d)=>s+(d.deductions?.late||0),0))}</td>
              <td className="text-center text-warning">{fmt(daily.reduce((s,d)=>s+(d.deductions?.earlyLeave||0),0))}</td>
              <td className="text-center text-warning">{fmt(daily.reduce((s,d)=>s+(d.deductions?.transit||0),0))}</td>
              <td className="text-center text-danger">{fmt(daily.reduce((s,d)=>s+(d.deductions?.absence||0),0))}</td>
          <td className="text-center text-success">
  +{fmt(daily.reduce((s,d)=>s+(d.overtime?.total||0),0))}
</td>
              <td className="text-center text-info">
  +{fmt(daily.reduce((s,d)=>s+(d.bonus?.total||0),0))}
</td>
              <td className="text-end">{fmt(daily.reduce((s,d)=>s+(d.total||0),0))}</td> */}
          
    <td colSpan={2}>{t('payroll.totals')}</td>

    <td data-label={t('payroll.deductions')}>
  <div className="d-flex flex-column small">

    <div className="d-flex justify-content-between text-warning">
      <span className="text-muted small">Late</span>

      {/* <span>Late</span> */}
      <span>{fmt(daily.reduce((s,d)=>s+(d.deductions?.late||0),0))}</span>
    </div>

    <div className="d-flex justify-content-between text-warning">
      <span className="text-muted small">Early</span>
      <span>{fmt(daily.reduce((s,d)=>s+(d.deductions?.earlyLeave||0),0))}</span>
    </div>

    <div className="d-flex justify-content-between text-warning">
      <span className="text-muted small">Transit</span>
      <span>{fmt(daily.reduce((s,d)=>s+(d.deductions?.transit||0),0))}</span>
    </div>

    <div className="d-flex justify-content-between text-warning">
      <span className="text-muted small">Gap</span>
      <span>{fmt(daily.reduce((s,d)=>s+(d.deductions?.gap||0),0))}</span>
    </div>

    <div className="d-flex justify-content-between text-danger">
      <span className="text-muted small">Absence</span>
      <span>{fmt(daily.reduce((s,d)=>s+(d.deductions?.absence||0),0))}</span>
    </div>
<div className="d-flex justify-content-between text-secondary">
      <span className="text-muted small">Not Employed</span>
      <span>{fmt(daily.reduce((s,d)=>s+(d.deductions?.notEmployed||0),0))}</span>
    </div>
  </div>
</td>

    <td className="text-center text-success" data-label={t('payroll.overtime')}>
      +{fmt(daily.reduce((s,d)=>s+(d.overtime?.total||0),0))}
    </td>

    <td className="text-center text-info" data-label={t('payroll.bonus')}>
      +{fmt(daily.reduce((s,d)=>s+(d.bonus?.total||0),0))}
    </td>

    <td className="text-end" data-label={t('payroll.dayTotalDeduction')}>
      {fmt(daily.reduce((s,d)=>s+(d.total||0),0))}
    </td>
  </tr>
</tfoot>
        </table>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════
   Policy Scope Badge
════════════════════════════════════════════════ */
function PolicyScopeBadge({ p, t }) {
  const map = {
    global:     { color: 'primary',   icon: 'fa-globe',      label: 'Global' },
    branch:     { color: 'info',      icon: 'fa-building',   label: p.branchName || 'Branch' },
    role:       { color: 'warning',   icon: 'fa-user-shield',label: p.role === 'admin' ? 'Admin' : 'Staff' },
    user:       { color: 'success',   icon: 'fa-user',       label: t('payroll.userSpecific') },
    department: { color: 'secondary', icon: 'fa-sitemap',    label: 'Department' },
  };
  const cfg = map[p.scope] || { color: 'secondary', icon: 'fa-circle', label: '—' };
  return (
    <span className={`badge bg-${cfg.color}`}>
      <i className={`fas ${cfg.icon} me-1`} />{cfg.label}
    </span>
  );
}

/* ════════════════════════════════════════════════
   OT Badge
════════════════════════════════════════════════ */
function OtBadge({ entry, t }) {
  const cfg      = OT_TYPE_CONFIG[entry.type] || { color: 'secondary', icon: 'fa-circle' };
  const isPurple = cfg.color === 'purple';
  if (isPurple) return (
    <span className="badge border" style={{ background: '#f3e8ff', color: '#7c3aed', borderColor: '#c4b5fd' }}>
      <i className={`fas ${cfg.icon} me-1`} />{t(`overtimeEntry.types.${entry.type}`)}
    </span>
  );
  return (
    <span className={`badge bg-${cfg.color} bg-opacity-10 text-${cfg.color} border border-${cfg.color} border-opacity-25`}>
      <i className={`fas ${cfg.icon} me-1`} />{t(`overtimeEntry.types.${entry.type}`)}
    </span>
  );
}

/* ════════════════════════════════════════════════
   Main Page
════════════════════════════════════════════════ */
const PayrollRunDetailsPage = () => {
  const { t }    = useTranslation("Payroll");
  const { id }   = useParams();
  const navigate = useNavigate();

  const [loading,       setLoading]       = useState(true);
  // const [dailyLoading,  setDailyLoading]  = useState(false);
  const [approving,     setApproving]     = useState(false);
  const [run,           setRun]           = useState(null);
  // const [daily,         setDaily]         = useState(null);
  const [toast,         setToast]         = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustReason, setAdjustReason] = useState('');
  const [savingAdjustment, setSavingAdjustment] = useState(false);
  const [editingAdjustment, setEditingAdjustment] = useState(false);

  const REGISTER_ROUTE = '/admin/reports';   // ← غيّريه لمسار صفحة الـ Register عندك

  const loadRun = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getPayrollRunById(id);
      setRun(res.payrollRun);
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.message || t('payroll.loadError') });
    } finally {
      setLoading(false);
    }
  }, [id]);

  // ── Load daily breakdown from preview API ──
  // const loadDaily = useCallback(async (userId, year, month) => {
  //   try {
  //     setDailyLoading(true);
  //     const res = await previewPayroll({ userId, year, month });
  //     setDaily(res.payroll?.audit?.daily || []);
  //   } catch {
  //     setDaily([]);
  //   } finally {
  //     setDailyLoading(false);
  //   }
  // }, []);

  useEffect(() => { loadRun(); }, [loadRun]);
useEffect(() => {
    if (run?.manualAdjustment?.amount) {
      setAdjustAmount(String(run.manualAdjustment.amount));
      setAdjustReason(run.manualAdjustment.reason || '');
    } else {
      setAdjustAmount('');
      setAdjustReason('');
    }
  }, [run?._id, run?.manualAdjustment?.amount]);

  // useEffect(() => {
  //   if (run?.user?._id && run?.period) {
  //     loadDaily(run.user._id, run.period.year, run.period.month);
  //   }
  // }, [run]);

const handleApprove = () => {
  const hasMultiPolicy = (run?.policyTimeline?.length || 0) > 1;

  setConfirmAction({
    message: hasMultiPolicy
      ? t('payroll.confirmApproveMultiplePolicies')
      : t('payroll.confirmApprove'),

    action: async () => {
      try {
        setApproving(true);

        await approvePayroll(run._id);
        await loadRun();

        setToast({
          type: 'success',
          message: t('payroll.approved'),
        });

      } catch (err) {
        const code = err.response?.data?.code;

        // Refresh payroll data if advances changed during approval
        if (
          code === 'ADVANCES_REFRESHED' ||
          code === 'ADVANCES_CHANGED'|| 
          code === 'STATUTORY_STALE'
        ) {
          await loadRun();
        }

        setToast({
          type: code === 'ADVANCES_REFRESHED' ? 'warning' : 'error',
          message:
            err.response?.data?.message ||
            t('payroll.approveError'),
        });

      } finally {
        setApproving(false);
      }
    },
  });
};

const handleSaveAdjustment = async () => {
    const amount = Number(adjustAmount) || 0;
    if (amount !== 0 && !adjustReason.trim()) {
      setToast({ type: 'error', message: t('payroll.adjustmentReasonRequired') });
      return;
    }
    try {
      setSavingAdjustment(true);
      const res = await updateManualAdjustment(run._id, { amount, reason: adjustReason.trim() });
      setRun(res.payrollRun);
      setEditingAdjustment(false);
      setToast({ type: 'success', message: t('payroll.adjustmentSaved') });
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.message || t('payroll.adjustmentError') });
    } finally {
      setSavingAdjustment(false);
    }
  };

  const handleClearAdjustment = async () => {
    try {
      setSavingAdjustment(true);
      const res = await updateManualAdjustment(run._id, { amount: 0, reason: '' });
      setRun(res.payrollRun);
      setAdjustAmount(''); setAdjustReason('');
      setEditingAdjustment(false);
      setToast({ type: 'success', message: t('payroll.adjustmentCleared') });
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.message || t('payroll.adjustmentError') });
    } finally {
      setSavingAdjustment(false);
    }
  };

  if (loading) return (
    <div className="text-center py-5">
      <span className="spinner-border text-primary" />
    </div>
  );
if (!run) return null;

const tz = run?.timezone || 'UTC';
const daily = run?.audit?.daily || [];
 
  const isApproved  = run.status === 'approved';
  const overtime    = run.overtime || { total: 0, breakdown: [] };
  const bonus       = run.bonus    || { total: 0, breakdown: [] };
  // ✅ بنستخدم الـ snapshot لو موجود، fallback للـ populate
  const advances = run.advances || { total: 0, breakdown: [] };

  const allowances = run.allowances || { total: 0, breakdown: [] };

  const empData     = run.employeeSnapshot || run.user;

  return (
    <div className="container-fluid payroll-page">

      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="mb-0">
          <i className="fas fa-file-invoice-dollar me-2 text-primary" />
          {t('payroll.detailsTitle')}
        </h3>
        <div className="d-flex align-items-center gap-2">
          <span className={`badge fs-6 ${isApproved ? 'bg-success' : 'bg-warning text-dark'}`}>
            {isApproved ? `✓ ${t('payroll.statusApproved')}` : `⏳ ${t('payroll.statusDraft')}`}
          </span>
        
          <button className="btn btn-sm btn-outline-secondary" onClick={() => navigate(-1)}>
            <i className="fas fa-arrow-left me-1" />{t('common.back')}
          </button>
        </div>
      </div>

      {/* Employee Card — from snapshot */}

      <EmployeeCard snap={empData} period={run.period} t={t} tz={tz}  avatarSrc={run.user?.avatar?.lg}
  userId={run.user?._id}
  
    currency={run.currency || empData?.currency}
  />

      {/* <EmployeeCard snap={empData} period={run.period} t={t} /> */}

      {/* Salary Summary */}
      <div className="card mb-4">
        <div className="card-body">
          <h5 className="mb-3 fw-semibold">{t('payroll.summary')}</h5>
          <div className="row g-3">
            {[
              { label: t('payroll.baseSalary'),    value: fmt(run.baseSalary),    color: '' },
              { label: t('payroll.dailySalary'),   value: fmt(run.dailySalary),   color: '' },
              { label: t('payroll.hourlySalary'),  value: fmt(run.hourlySalary),  color: '' },
              { label: t('payroll.netSalary'),     value: fmt(run.netSalary),     color: 'text-success fs-5 fw-bold' },
            ].map(({ label, value, color }) => (
              <div className="col-6 col-md-3" key={label}>
                <div className="text-muted small">{label}</div>
                <div className={`fw-semibold ${color}`}>{value}</div>
              </div>
            ))}
          </div>

          {/* System Formula */}
          <div className="alert alert-light border mt-3 mb-0 small font-monospace">
            <i className="fas fa-calculator me-2 text-primary" />
            <strong>{t('payroll.systemCalculated')}:</strong>{' '}
            {fmt(run.baseSalary)}
            {' − '}<span className="text-danger">{fmt(run.deductions?.total)}</span>
            {overtime.total > 0 && <> + <span className="text-success">{fmt(overtime.total)} OT</span></>}
            {bonus.total > 0    && <> + <span className="text-info">{fmt(bonus.total)} Bonus</span></>}

            {/* <AllowancesBreakdownCard allowances={allowances} /> */}
{allowances.total > 0 && <> + {fmt(allowances.total)} Allowances</>}
{!!run.statutory?.employeeTotal && <> − <span className="text-danger">{fmt(run.statutory.employeeTotal)} Tax & insurance</span></>}

            {advances.total > 0 && <> − <span className="text-primary">{fmt(advances.total)} Advances</span></>}

            {' = '}<strong>{fmt(run.netSalaryBeforeAdjustment ?? run.netSalary)}</strong>
          </div>

          {/* Adjustment line — تظهر بس لو فيه تعديل مطبّق */}
          {run.manualAdjustment?.amount ? (
            <div className="alert alert-light border mt-2 mb-0 small font-monospace">
              <i className="fas fa-user-edit me-2 text-warning" />
              <strong>{t('payroll.manualAdjustment')}:</strong>{' '}
              <span className={run.manualAdjustment.amount > 0 ? 'text-success' : 'text-danger'}>
                {run.manualAdjustment.amount > 0 ? '+' : ''}{fmt(run.manualAdjustment.amount)}
              </span>
            </div>
          ) : null}

          {/* Final */}
          <div className="alert alert-success bg-opacity-10 border-success border-opacity-25 mt-2 mb-0 small font-monospace d-flex justify-content-between align-items-center">
            <span><i className="fas fa-flag-checkered me-2 text-success" /><strong>{t('payroll.finalNet')}:</strong></span>
            <strong className="text-success fs-6">{fmt(run.netSalary)}</strong>
          </div>
        </div>
      </div>

      {/* Manual Adjustment Card — قبل approve بس */}
      {!isApproved && (
        <div className="card mb-4 border-warning border-opacity-50">
          <div className="card-header bg-warning bg-opacity-10 d-flex align-items-center justify-content-between">
            <h5 className="mb-0 text-warning-emphasis">
              <i className="fas fa-user-edit me-2" />{t('payroll.manualAdjustment')}
              <span className="badge bg-secondary ms-2" style={{ fontSize: 10 }}>{t('common.optional')}</span>
            </h5>
            {run.manualAdjustment?.amount && !editingAdjustment ? (
              <button className="btn btn-sm btn-outline-secondary" onClick={() => setEditingAdjustment(true)}>
                <i className="fas fa-edit me-1" />{t('common.edit')}
              </button>
            ) : null}
          </div>
          <div className="card-body">

            {/* حالة عرض — فيه تعديل مطبّق بالفعل ومش في وضع التعديل */}
            {run.manualAdjustment?.amount && !editingAdjustment ? (
              <div className="row g-3 align-items-center">
                <div className="col-md-3">
                  <div className="text-muted small">{t('payroll.adjustmentAmount')}</div>
                  <div className={`fw-bold fs-5 ${run.manualAdjustment.amount > 0 ? 'text-success' : 'text-danger'}`}>
                    {run.manualAdjustment.amount > 0 ? '+' : ''}{fmt(run.manualAdjustment.amount)}
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="text-muted small">{t('payroll.adjustmentReason')}</div>
                  <div className="small">{run.manualAdjustment.reason || '—'}</div>
                </div>
                <div className="col-md-3">
                  <div className="text-muted small">{t('payroll.adjustmentBy')}</div>
                  <div className="small">
                    {run.manualAdjustment.appliedBy?.name || '—'}
                    <div className="text-muted" style={{ fontSize: 11 }}>
                      {run.manualAdjustment.appliedAt ? formatDisplayDate(run.manualAdjustment.appliedAt, tz) : ''}
                    </div>
                  </div>
                </div>
                <div className="col-12">
                  <button className="btn btn-sm btn-outline-danger" disabled={savingAdjustment} onClick={handleClearAdjustment}>
                    <i className="fas fa-times me-1" />{t('payroll.removeAdjustment')}
                  </button>
                </div>
              </div>
            ) : (
              /* حالة الإدخال/التعديل */
              <div className="row g-3">
                <div className="col-md-3">
                  <label className="form-label small fw-semibold">{t('payroll.adjustmentAmount')}</label>
                  <input
                    type="number" step="0.01" className="form-control"
                    placeholder={t('payroll.adjustmentAmountPlaceholder')}
                    value={adjustAmount}
                    onChange={e => setAdjustAmount(e.target.value)}
                  />
                  <div className="form-text">{t('payroll.adjustmentAmountHint')}</div>
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">{t('payroll.adjustmentReason')}</label>
                  <input
                    type="text" className="form-control"
                    placeholder={t('payroll.adjustmentReasonPlaceholder')}
                    value={adjustReason}
                    onChange={e => setAdjustReason(e.target.value)}
                  />
                </div>
                <div className="col-md-3 d-flex align-items-end gap-2">
                  <button className="btn btn-warning flex-grow-1" disabled={savingAdjustment || !adjustAmount} onClick={handleSaveAdjustment}>
                    {savingAdjustment ? <span className="spinner-border spinner-border-sm me-1" /> : <i className="fas fa-check me-1" />}
                    {t('payroll.applyAdjustment')}
                  </button>
                  {editingAdjustment && (
                    <button className="btn btn-outline-secondary" onClick={() => {
                      setEditingAdjustment(false);
                      setAdjustAmount(run.manualAdjustment?.amount ? String(run.manualAdjustment.amount) : '');
                      setAdjustReason(run.manualAdjustment?.reason || '');
                    }}>
                      {t('common.cancel')}
                    </button>
                  )}
                </div>

                {/* Live preview */}
                {adjustAmount && Number(adjustAmount) !== 0 && (
                  <div className="col-12">
                    <div className="alert alert-light border small font-monospace mb-0">
                      {fmt(run.netSalaryBeforeAdjustment ?? run.netSalary)}
                      {' '}
                      <span className={Number(adjustAmount) > 0 ? 'text-success' : 'text-danger'}>
                        {Number(adjustAmount) > 0 ? '+' : ''}{fmt(Number(adjustAmount))}
                      </span>
                      {' = '}
                      <strong className="text-success">
                        {fmt((run.netSalaryBeforeAdjustment ?? run.netSalary) + Number(adjustAmount))}
                      </strong>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Details row */}
      {run.details && (
        <div className="row g-3 mb-4">
          {[
            { label: t('payroll.paidLeaveDays'),      value: run.details.paidLeaveDays,      icon: 'fa-umbrella-beach', color: 'success' },
            { label: t('payroll.approvedUnpaidDays'),  value: run.details.approvedUnpaidDays, icon: 'fa-calendar-times', color: 'warning' },
            { label: t('payroll.absences'),            value: run.details.absences,           icon: 'fa-user-times',    color: 'danger'  },
            { label: t('payroll.lateDeductionDays'),   value: run.details.lateDeductionDays,  icon: 'fa-clock',         color: 'warning' },
          ].map(({ label, value, icon, color }) => (
            <div className="col-6 col-md-3" key={label}>
              <div className={`card border-${color} border-opacity-25 h-100`}>
                <div className="card-body py-2 text-center">
                  <i className={`fas ${icon} text-${color} mb-1`} />
                  <div className={`fw-bold fs-5 text-${color}`}>{value ?? '—'}</div>
                  <div className="text-muted" style={{ fontSize: 11 }}>{label}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Deductions */}
      <div className="card mb-4">
        <div className="card-body">
          <h5 className="mb-3 fw-semibold">{t('payroll.deductions')}</h5>
          <div className="table-responsive">
          <table className="table table-bordered mb-0">
            <tbody>
              {[
                [t('payroll.absence'),    run.deductions?.absence],
                [t('payroll.late'),       run.deductions?.late],
                [t('payroll.earlyLeave'), run.deductions?.earlyLeave],
                [t('payroll.transit'),    run.deductions?.transit],
                [t('payroll.gap'), run.deductions?.gap],
                [t('payroll.notEmployed'), run.deductions?.notEmployed],
              ].map(([label, val]) => (
                <tr key={label}>
                  <td>{label}</td>
                  <td className="text-end text-danger">{fmt(val)}</td>
                </tr>
              ))}
              <tr className="table-light fw-bold">
                <td>{t('payroll.totalDeductions')}</td>
                <td className="text-end text-danger">{fmt(run.deductions?.total)}</td>
              </tr>
            </tbody>
          </table>
          </div>
        </div>
      </div>

      {/* Overtime */}
      {overtime.total > 0 && (
        <div className="card mb-4 border-success border-opacity-50">
          <div className="card-header bg-success bg-opacity-10 d-flex align-items-center justify-content-between">
            <h5 className="mb-0 text-success">
              <i className="fas fa-clock me-2" />{t('payroll.overtime')}
            </h5>
            <span className="badge bg-success fs-6">+ {fmt(overtime.total)}</span>
          </div>
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 pr-cards pr-ot">
                <thead className="table-light">
                  <tr>
                    <th>{t('payroll.otDate')}</th>
                    <th>{t('payroll.otType')}</th>
                    <th>{t('payroll.otSource')}</th>
                    <th className="text-center">{t('payroll.otMinutes')}</th>
                    <th className="text-center">{t('payroll.otRate')}</th>
                    <th className="text-end">{t('payroll.otAmount')}</th>
                  </tr>
                </thead>
                <tbody>
                  {overtime.breakdown.map((entry, i) => (
                    <tr key={i}>
                      {/* <td className="small">
                        
                  

  {formatDisplayDate(entry.date, tz)}

                      </td> */}

                      <td className="small" data-label={t('payroll.otDate')}>

  <div>
    {formatDisplayDate(entry.date, tz)}
  </div>

  <span className="badge bg-light text-dark border small mt-1">
    {tz}
  </span>

</td>

                      {/* <td><OtBadge entry={entry} t={t} /></td> */}

<td data-label={t('payroll.otType')}>

  <OtBadge entry={entry} t={t} />

  {entry.policySnapshot?.name && (
    <div className="small text-muted mt-1">

      <i className="fas fa-file-contract me-1" />

      {entry.policySnapshot.name}

    </div>
  )}

</td>
                      <td data-label={t('payroll.otSource')}>
                        <span className="badge bg-light text-secondary border small">
                          {t(`overtimeEntry.sources.${entry.source || 'auto'}`)}
                        </span>
                      </td>
                      <td className="text-center small" data-label={t('payroll.otMinutes')}>
                        {entry.type === 'EXCEPTIONAL' ? '—' : `${entry.minutes}m`}
                      </td>
                      <td className="text-center small" data-label={t('payroll.otRate')}>
                        {entry.type === 'EXCEPTIONAL' ? '—'
                          : entry.rateType === 'fixed'
                            ? <span className="badge bg-light text-dark border">fixed</span>
                            : `${entry.multiplier}x`}
                      </td>
                      <td className="text-end fw-semibold text-success" data-label={t('payroll.otAmount')}>+ {fmt(entry.amount)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="table-light pr-tfoot-row">
                  <tr>
                    <td colSpan={5} className="text-end fw-bold">{t('payroll.totalOT')}</td>
                    <td className="text-end fw-bold text-success">+ {fmt(overtime.total)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Bonus */}
      {bonus.total > 0 && (
        <div className="card mb-4 border-info border-opacity-50">
          <div className="card-header bg-info bg-opacity-10 d-flex align-items-center justify-content-between">
            <h5 className="mb-0 text-info">
              <i className="fas fa-gift me-2" />{t('payroll.bonus')}
            </h5>
            <span className="badge bg-info fs-6">+ {fmt(bonus.total)}</span>
          </div>
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 pr-cards pr-bonus">
                <thead className="table-light">
                  <tr>
                    <th>{t('payroll.bonusType')}</th>
                    <th>{t('payroll.bonusNotes')}</th>
                    <th className="text-end">{t('payroll.bonusAmount')}</th>
                  </tr>
                </thead>
                <tbody>
                  {bonus.breakdown.map((entry, i) => {
                    const cfg = BONUS_TYPE_CONFIG[entry.type] || { color: 'secondary', icon: 'fa-circle' };
                    return (
                      <tr key={i}>
                        <td data-label={t('payroll.bonusType')}>
                          <span className={`badge bg-${cfg.color} bg-opacity-10 text-${cfg.color} border border-${cfg.color} border-opacity-25`}>
                            <i className={`fas ${cfg.icon} me-1`} />{t(`payroll.bonusTypes.${entry.type}`)}
                          </span>
                        </td>
                        {/* <td className="small text-muted">
                          {entry.notes || (
                            entry.date ? formatDisplayDate(entry.date, tz) : '—'
                        
                        
                        )}
                        </td> */}

<td className="small text-muted" data-label={t('payroll.bonusNotes')}>

  {entry.notes || (
    entry.date ? (
      <>
        <div>
          {formatDisplayDate(entry.date, tz)}
        </div>

        <span className="badge bg-light text-dark border small mt-1">
          {tz}
        </span>
      </>
    ) : '—'
  )}

</td>
                        <td className="text-end fw-semibold text-info" data-label={t('payroll.bonusAmount')}>+ {fmt(entry.amount)}</td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot className="table-light pr-tfoot-row">
                  <tr>
                    <td colSpan={2} className="text-end fw-bold">{t('payroll.totalBonus')}</td>
                    <td className="text-end fw-bold text-info">+ {fmt(bonus.total)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}
      
<AllowancesBreakdownCard allowances={run.allowances} />
<StatutoryBreakdownCard statutory={run.statutory} />

<AdvancesBreakdownCard advances={advances} />


{/* Policy Timeline */}
{run.policyTimeline?.length > 0 && (
  <div className="card mb-4">
    <div className="card-header bg-white border-0 py-3 d-flex align-items-center justify-content-between">
      <h5 className="mb-0 fw-semibold">
        <i className="fas fa-history me-2 text-primary" />{t('payroll.policyTimeline')}
      </h5>
      {run.policyTimeline.length > 1 && (
        <span className="badge bg-warning text-dark">{t('payroll.multiplePolicies')}</span>
      )}
    </div>

    {/* ── Grace Table ── */}
    <div className="px-3 pt-3">
      <h6 className="text-muted mb-2">{t('payroll.allowedMinutes')}</h6>
    </div>
    <div className="table-responsive px-3">
      <table className="table table-sm table-bordered mb-3 pr-cards pr-policy pr-policy-grace">
        <thead className="table-light">
          <tr>
            <th>{t('payroll.policyScope')}</th>
            <th>{t('payroll.from')}</th>
            <th>{t('payroll.to')}</th>
            <th>{t('payroll.LateGrace')}</th>
            <th>{t('payroll.EarlyGrace')}</th>
            <th>{t('payroll.GapGrace')}</th>
          </tr>
        </thead>
        <tbody>
          {run.policyTimeline.map((p, idx) => {
            const policyTZ = tz;
            return (
              <tr key={idx}>
                <td data-label={t('payroll.policyScope')}><PolicyScopeBadge p={p} t={t} /></td>
                <td className="small" data-label={t('payroll.from')}>
                  <div>{formatDisplayDate(p.from, policyTZ)}</div>
                  <span className="badge bg-light text-dark border small mt-1">{policyTZ}</span>
                </td>
                <td className="small" data-label={t('payroll.to')}>
                  <div>{formatDisplayDate(p.to, policyTZ)}</div>
                  <span className="badge bg-light text-dark border small mt-1">{policyTZ}</span>
                </td>
                <td data-label={t('payroll.LateGrace')}>{p.late?.grace ?? p.grace?.lateMinutes ?? 0} min</td>
                <td data-label={t('payroll.EarlyGrace')}>{p.earlyLeave?.grace ?? p.grace?.earlyLeaveMinutes ?? 0} min</td>
                <td data-label={t('payroll.GapGrace')}>{p.gap?.minutes ?? p.grace?.gapMinutes ?? 0} min</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>

    {/* ── Rates Table ── */}
    <div className="px-3">
      <h6 className="text-muted mb-2">{t('payroll.deductionsRates')}</h6>
    </div>
    <div className="table-responsive px-3 pb-3">
      <table className="table table-sm table-bordered mb-0 pr-cards pr-policy pr-policy-rates">
        <thead className="table-light">
          <tr>
            <th>{t('payroll.policyScope')}</th>
            <th>{t('payroll.from')}</th>
            <th>{t('payroll.to')}</th>
            <th>{t('payroll.lateRate')}</th>
            <th>{t('payroll.earlyRate')}</th>
            <th>{t('payroll.transitRate')}</th>
            <th>{t('payroll.GapRate')}</th>
            <th>{t('payroll.Absence')}</th>
          </tr>
        </thead>
        <tbody>
          {run.policyTimeline.map((p, idx) => {
            const policyTZ = tz;
            return (
              <tr key={idx}>
                <td data-label={t('payroll.policyScope')}><PolicyScopeBadge p={p} t={t} /></td>
                <td className="small" data-label={t('payroll.from')}>
                  <div>{formatDisplayDate(p.from, policyTZ)}</div>
                  <span className="badge bg-light text-dark border small mt-1">{policyTZ}</span>
                </td>
                <td className="small" data-label={t('payroll.to')}>
                  <div>{formatDisplayDate(p.to, policyTZ)}</div>
                  <span className="badge bg-light text-dark border small mt-1">{policyTZ}</span>
                </td>
                <td data-label={t('payroll.lateRate')}>{p.late?.rate ?? p.rates?.latePerMinute ?? 0}</td>
                <td data-label={t('payroll.earlyRate')}>{p.earlyLeave?.rate ?? p.rates?.earlyLeavePerMinute ?? 0}</td>
                <td data-label={t('payroll.transitRate')}>{p.transit?.rate ?? p.rates?.transitPerMinute ?? 0}</td>
                <td data-label={t('payroll.GapRate')}>{p.gap?.rate ?? p.rates?.gapPerMinute ?? 0}</td>
                <td className="small" data-label={t('payroll.Absence')}>
                  {p.absence?.deductSalary === false
                    ? t('payroll.noDeduction')
                    : p.absence?.paid
                      ? t('payroll.paidAbsence')
                      : `${((p.absence?.dayRate ?? 1) * 100).toFixed(0)}%`}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  </div>
)}
      {/* Daily Breakdown */}
      {/* {dailyLoading ? (
        <div className="card mb-4">
          <div className="card-body text-center py-4">
            <span className="spinner-border spinner-border-sm text-primary me-2" />
            {t('payroll.loadingDaily')}
          </div>
        </div>
      ) : (
        <DailyTable daily={daily} t={t} tz={tz} />

        // <DailyTable daily={daily} t={t} />
      )} */}

    {/* Daily Breakdown — frozen PayrollRun snapshot */}
<DailyTable daily={daily} t={t} tz={tz} />

      {/* Audit */}
      <div className="card mb-4">
        <div className="card-body">
          <h5 className="mb-3 fw-semibold">{t('payroll.audit')}</h5>
          <div className="row g-3">
            <div className="col-md-3">
              <div className="text-muted small">{t('payroll.generatedAt')}</div>
              <div className="small">{
              
              // new Date(run.regeneratedAt || run.generatedAt || run.createdAt).toLocaleString()
              formatDisplayDate(run.regeneratedAt || run.generatedAt || run.createdAt, tz)
              
              }</div>
            </div>
            <div className="col-md-3">
              <div className="text-muted small">{t('payroll.generatedBy')}</div>
              <div className="small">{run.generatedBy?.name || (run.audit?.source === 'system' ? t('payroll.system') : '—')}</div>
            </div>
            {run.regeneratedAt && (
              <div className="col-md-3">
                <div className="text-muted small">{t('payroll.regeneratedAt')}</div>
                <div className="small">
                  {/* {new Date(run.regeneratedAt).toLocaleString()} */}


                  {formatDisplayDate(run.regeneratedAt, tz
           )}
                </div>
              </div>
            )}
            {isApproved && (
              <div className="col-md-3">
                <div className="text-muted small">{t('payroll.approvedAt')}</div>
                <div className="small">
                  
                  {/* {new Date(run.approvedAt).toLocaleString()} */}


                  {formatDisplayDate(run.approvedAt, tz
)}
                </div>
              </div>
            )}
            {isApproved && run.approvedBy?.name && (
              <div className="col-md-3">
                <div className="text-muted small">{t('payroll.approvedBy')}</div>
                <div className="small">{run.approvedBy.name}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Multiple policies warning */}
      {(run.policyTimeline?.length || 0) > 1 && (
        <div className="alert alert-warning mb-4">
          <i className="fas fa-exclamation-triangle me-2" />
          {t('payroll.multiplePoliciesWarning')}
        </div>
      )}

{isApproved && (
  <div className="alert alert-info d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
    <span className="small">
      <i className="fas fa-receipt me-2" />
      {t('payroll.proofHint', { defaultValue: 'Paid this salary? Export the payroll register and attach the payment proof to its batch (optional).' })}
    </span>
    <button className="btn btn-sm btn-info"
      onClick={() => navigate(`${REGISTER_ROUTE}?tab=payrollRegister&year=${run.period.year}&month=${run.period.month}`)}>
      <i className="fas fa-file-export me-1" />
      {t('payroll.openRegister', { defaultValue: 'Open payroll register' })}
    </button>
  </div>
)}
{isApproved && (
  <AttachmentPanel subjectType="payrollRun" subjectId={run._id} categories={['payroll_run_proof']}
    title={t('payroll.paymentProof', { defaultValue: 'Payment proof' })} />
)}


      {/* Actions */}
      {!isApproved && (
        <div className="d-flex justify-content-end gap-2 mb-4">

          {run.statutory?.stale && (
  <button className="btn btn-warning" disabled={approving} onClick={() => setConfirmAction({
    message: 'Regenerate this payroll? Any manual adjustment will be reset.',
    action: async () => {
      try {
        await generatePayroll({ userId: run.user?._id, year: run.period.year, month: run.period.month });
        await loadRun();
      } catch (err) {
        setToast({ type: 'error', message: err.response?.data?.message || 'Failed to regenerate' });
      }
    },
  })}>Regenerate</button>
)}
          <button className="btn btn-success" disabled={approving} onClick={handleApprove}>
            {approving
              ? <span className="spinner-border spinner-border-sm me-1" />
              : <i className="fas fa-lock me-1" />}
            {t('payroll.approve')}
          </button>
        </div>
      )}

      {/* Confirm Toast */}
      {confirmAction && (
        <Toast
          show={true}
          type="warning"
          message={confirmAction.message}
          confirmText={t('common.confirm')}
          cancelText={t('common.cancel')}
          onConfirm={async () => { await confirmAction.action(); setConfirmAction(null); }}
          onClose={() => setConfirmAction(null)}
        />
      )}

      {/* Notification Toast */}
      {toast && (
        <Toast show={true} type={toast.type} message={toast.message} onClose={() => setToast(null)} />
      )}
    </div>
  );
};

export default PayrollRunDetailsPage;