
// import { useEffect, useState } from 'react';
// import { useParams, useNavigate } from 'react-router-dom';
// import { useTranslation } from 'react-i18next';
// import { formatDisplayDate } from '../../helpers/timezone';
// import {
//   previewPayroll,
//   generatePayroll
// } from '../../services/payroll.api';

// import Toast from '../../components/ui/Toast';
// import '../../style/payroll-mobile.css';

// // const fmtDate = (value, tz = 'UTC') => {
// //   if (!value) return '—';

// //   const formatted = new Date(value).toLocaleDateString('en-GB', {
// //     timeZone: tz
// //   });

// //   return `${formatted} (${tz})`;
// // };
// /* ==============================================
//    OT Type Config (colors + icons)
// ============================================== */
// const OT_TYPE_CONFIG = {
//   BEFORE_SHIFT:      { color: 'warning',  icon: 'fa-sun'            },
//   AFTER_SHIFT_DAY:   { color: 'primary',  icon: 'fa-cloud-sun'      },
//   AFTER_SHIFT_NIGHT: { color: 'info',     icon: 'fa-moon'           },
//   WEEKLY_OFF:        { color: 'success',  icon: 'fa-calendar-times'  },
//   HOLIDAY:           { color: 'danger',   icon: 'fa-umbrella-beach'  },
//   EXCEPTIONAL:       { color: 'purple',   icon: 'fa-star'            }
// };

// const BONUS_TYPE_CONFIG = {
//   ATTENDANCE_BONUS: { color: 'success', icon: 'fa-user-check' },
//   FIXED_BONUS:      { color: 'info',    icon: 'fa-coins'      },
//   EXCEPTIONAL:      { color: 'warning', icon: 'fa-star'       }
// };

// const renderDayStatus = (d) => {
//   if (d.decisionType === 'NON_WORKING_DAY') {
//     if (d.nonWorkingReason === 'WEEKLY_OFF') return 'Weekly Off';
//     if (d.nonWorkingReason === 'HOLIDAY')   return 'Holiday';
//     return 'Non Working Day';
//   }
//   if (d.decisionType === 'NOT_EMPLOYED') return 'Not Employed Yet';
//     if (d.decisionType === 'PRE_WORKGUARD') return 'Before WorkGuard Tracking';

//   return d.decisionType;
// };

// // const renderDayStatus = (d) => {
// //   if (d.decisionType === 'NON_WORKING_DAY') {
// //     if (d.nonWorkingReason === 'WEEKLY_OFF') return 'Weekly Off';
// //     if (d.nonWorkingReason === 'HOLIDAY')   return 'Holiday';
// //     return 'Non Working Day';
// //   }
// //   return d.decisionType;
// // };

// /* ==============================================
//    PayrollPreviewPage
// ============================================== */
// const PayrollPreviewPage = () => {
//   const { t }= useTranslation("Payroll");
//   const navigate = useNavigate();
//   const { userId } = useParams();

//   const now = new Date();
//   const [year,       setYear]       = useState(now.getFullYear());
//   const [month,      setMonth]      = useState(now.getMonth() + 1);
//   const [loading,    setLoading]    = useState(false);
//   const [generating, setGenerating] = useState(false);
//   const [payroll,    setPayroll]    = useState(null);
//   const [toast,      setToast]      = useState(null);

//   /* =========================
//      Load Preview
//   ========================= */
//   const loadPreview = async () => {
//     try {
//       setLoading(true);
//       const res = await previewPayroll({ userId, year, month });
//     //  setPayroll(res.payroll);
//       setPayroll({
//   ...res.payroll,
//   timezone: res.meta?.timezone // 🔥
// });
//     } catch (err) {
//       setToast({
//         type:    'error',
//         message: err.response?.data?.message || t('payroll.previewError')
//       });
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (userId) loadPreview();
//   }, [userId, year, month]);

//   /* =========================
//      Generate
//   ========================= */
//   const policies = payroll?.audit?.policies || [];

//   const handleGenerate = async () => {
//     const msg = policies.length > 1
//       ? t('payroll.confirmGenerateMultiplePolicies')
//       : t('payroll.confirmGenerate');

//     if (!window.confirm(msg)) return;

//     try {
//       setGenerating(true);
//       const res = await generatePayroll({ userId, year, month });
//       navigate(`/payroll/${res.payrollRun._id}`);
//     } catch (err) {
//       setToast({
//         type:    'error',
//         message: err.response?.data?.message || t('payroll.generateError')
//       });
//     } finally {
//       setGenerating(false);
//     }
//   };
//  const tz = payroll?.timezone || 'UTC';

//   return (
//     <div className="container-fluid payroll-page">

//       {/* ── Header ── */}
//       <div className="d-flex justify-content-between align-items-center mb-4">
//         <h3>
//           <i className="fas fa-receipt me-2" />
//           {t('payroll.previewTitle')}
//         </h3>


//         <div className="d-flex gap-2">
//           <select className="form-select" value={month}
//             onChange={e => setMonth(Number(e.target.value))}>
//             {Array.from({ length: 12 }).map((_, i) => (
//               <option key={i + 1} value={i + 1}>{i + 1}</option>
//             ))}
//           </select>

//           <input type="number" className="form-control" value={year}
//             onChange={e => setYear(Number(e.target.value))} />
//         </div>
//       </div>

//       {loading && <div className="text-center py-5">{t('common.loading')}</div>}

//       {!loading && payroll && (() => {
//         // const tz = payroll?.timezone || 'UTC'; 
        
       

//   return (
//   <>
//           {/* ── Salary Summary ── */}
//           <div className="card mb-4">
//             <div className="card-body">
//               <h5 className="mb-3">{t('payroll.summary')}</h5>
//               <div className="row g-3">
//                 <div className="col-6 col-md-3">
//                   <div className="text-muted small">{t('payroll.baseSalary')}</div>
//                   <div className="fw-semibold">{payroll.baseSalary}</div>
//                 </div>
//                 <div className="col-6 col-md-3">
//                   <div className="text-muted small">{t('payroll.dailySalary')}</div>
//                   <div className="fw-semibold">{payroll.dailySalary}</div>
//                 </div>
//                 <div className="col-6 col-md-3">
//                   <div className="text-muted small">{t('payroll.hourlySalary')}</div>
//                   <div className="fw-semibold">{payroll.hourlySalary}</div>
//                 </div>
//                 <div className="col-6 col-md-3">
//                   <div className="text-muted small">{t('payroll.netSalary')}</div>
//                   <div className="fw-bold text-success fs-5">{payroll.netSalary}</div>
//                 </div>
                
//               </div>

//               {/* Net Salary Formula */}
//               <div className="alert alert-light border mt-3 mb-0 small">
//                 <i className="fas fa-calculator me-2 text-primary" />
//                 <strong>{t('payroll.netSalary')}:</strong>{' '}
//                 {payroll.baseSalary}
//                 {' − '}<span className="text-danger">{payroll.deductions?.total ?? 0}</span>
//                 {payroll.overtime?.total > 0 && (
//                   <> + <span className="text-success">{payroll.overtime.total} OT</span></>
//                 )}
//                 {payroll.bonus?.total > 0 && (
//                   <> + <span className="text-info">{payroll.bonus.total} Bonus</span></>
//                 )}
//                 {' = '}<strong className="text-success">{payroll.netSalary}</strong>
//               </div>
//             </div>
//           </div>

//           {/* ── Deductions ── */}
//           <div className="card mb-4">
//             <div className="card-body">
//               <h5 className="mb-3">{t('payroll.deductions')}</h5>
//               <div className="table-responsive">

              
//               <table className="table  table-bordered ">
//                 <tbody>
//                   <tr><td>{t('payroll.absence')}</td><td className="text-danger">{payroll.deductions.absence}</td></tr>
//                   <tr><td>{t('payroll.late')}</td><td className="text-danger">{payroll.deductions.late}</td></tr>
//                   <tr><td>{t('payroll.earlyLeave')}</td><td className="text-danger">{payroll.deductions.earlyLeave}</td></tr>
//                   <tr><td>{t('payroll.transit')}</td><td className="text-danger">{payroll.deductions.transit}</td></tr>
//                   <tr>
//   <td>{t('payroll.gap') || 'Gap'}</td>
//   <td className="text-danger">{payroll.deductions.gap}</td>
// </tr>
// <tr>
//   <td>{t('payroll.gap') || 'Gap'}</td>
//   <td className="text-danger">{payroll.deductions.gap}</td>
// </tr>
// {payroll.deductions.notEmployed > 0 && (
//   <tr>
//     <td>{t('payroll.notEmployed') || 'Not Employed'}</td>
//     <td className="text-danger">{payroll.deductions.notEmployed}</td>
//   </tr>
// )}
//                   <tr className="table-light">
//                     <td><strong>{t('payroll.totalDeductions')}</strong></td>
//                     <td><strong className="text-danger">{payroll.deductions.total}</strong></td>
//                   </tr>
//                 </tbody>
//               </table>
//               </div>
//             </div>
//           </div>

//           {/* ── Overtime ── */}
//           {payroll.overtime?.total > 0 && (
//             <div className="card mb-4 border-success border-opacity-50">
//               <div className="card-header bg-success bg-opacity-10">
//                 <h5 className="mb-0 text-success">
//                   <i className="fas fa-clock me-2" />
//                   {t('payroll.overtime')}
//                   <span className="badge bg-success ms-2 fs-6">
//                     + {payroll.overtime.total}
//                   </span>
//                 </h5>
//               </div>
//               <div className="card-body p-0">
//                 <div className="table-responsive">
//                   <table className="table table-hover align-middle mb-0">
//                     <thead className="table-light">
//                       <tr>
//                         <th>{t('payroll.otDate')}</th>
//                         <th>{t('payroll.otType')}</th>
//                         <th>{t('payroll.otSource')}</th>
//                         <th className="text-center">{t('payroll.otMinutes')}</th>
//                         <th className="text-center">{t('payroll.otRate')}</th>
//                         <th className="text-end">{t('payroll.otAmount')}</th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {payroll.overtime.breakdown.map((entry, i) => {
//                         const cfg = OT_TYPE_CONFIG[entry.type] || { color: 'secondary', icon: 'fa-circle' };
                        
//                         const isCustom = cfg.color === 'purple';

//                         return (
//                           <tr key={i}>
                           
//       {/* <td className="small">
//   {
  
  
//   formatDisplayDate(entry.date, tz)
//   }
// </td>
//                             */}
//                             <td className="small">

//   <div>
//     {formatDisplayDate(entry.date, tz)}
//   </div>

//   <span className="badge bg-light text-dark border small mt-1">
//     {tz}
//   </span>

// </td>
//                    <td>

//   {isCustom ? (
//     <span className="badge border"
//       style={{
//         background: '#f3e8ff',
//         color: '#7c3aed',
//         borderColor: '#c4b5fd'
//       }}>
//       <i className={`fas ${cfg.icon} me-1`} />
//       {t(`overtimeEntry.types.${entry.type}`)}
//     </span>
//   ) : (
//     <span className={`badge bg-${cfg.color} bg-opacity-10 text-${cfg.color} border border-${cfg.color} border-opacity-25`}>
//       <i className={`fas ${cfg.icon} me-1`} />
//       {t(`overtimeEntry.types.${entry.type}`)}
//     </span>
//   )}

//   {entry.policySnapshot?.name && (
//     <div className="small text-muted mt-1">

//       <i className="fas fa-file-contract me-1" />

//       {entry.policySnapshot.name}

//     </div>
//   )}

// </td>
//                             <td>
//                               <span className="badge bg-light text-secondary border small">
//                                 {t(`overtimeEntry.sources.${entry.source || 'auto'}`)}
//                               </span>


                              
//                             </td>
//                             <td className="text-center small">
//                               {entry.type === 'EXCEPTIONAL' ? '—' : `${entry.minutes}m`}
//                             </td>
//                             <td className="text-center small">
//                               {entry.type === 'EXCEPTIONAL' ? '—'
//                                 : entry.rateType === 'fixed'
//                                   ? <span className="badge bg-light text-dark border">fixed</span>
//                                   : `${entry.multiplier}x`}
//                             </td>
//                             <td className="text-end fw-semibold text-success">
//                               + {Number(entry.amount).toFixed(2)}
//                             </td>
//                           </tr>
//                         );
//                       })}
//                     </tbody>
//                     <tfoot className="table-light">
//                       <tr>
//                         <td colSpan="5" className="text-end fw-bold">
//                           {t('payroll.totalOT')}
//                         </td>
//                         <td className="text-end fw-bold text-success">
//                           + {payroll.overtime.total}
//                         </td>
//                       </tr>
//                     </tfoot>
//                   </table>
//                 </div>
//               </div>
//             </div>
//           )}

//           {/* ── Bonus ── */}
//           {payroll.bonus?.total > 0 && (
//             <div className="card mb-4 border-info border-opacity-50">
//               <div className="card-header bg-info bg-opacity-10">
//                 <h5 className="mb-0 text-info">
//                   <i className="fas fa-gift me-2" />
//                   {t('payroll.bonus')}
//                   <span className="badge bg-info ms-2 fs-6">
//                     + {payroll.bonus.total}
//                   </span>
//                 </h5>
//               </div>
//               <div className="card-body p-0">
//                 <div className="table-responsive">
//                   <table className="table table-hover align-middle mb-0">
//                     <thead className="table-light">
//                       <tr>
//                         <th>{t('payroll.bonusType')}</th>
//                         <th>{t('payroll.bonusNotes')}</th>
//                         <th className="text-end">{t('payroll.bonusAmount')}</th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {payroll.bonus.breakdown.map((entry, i) => {
//                         const cfg = BONUS_TYPE_CONFIG[entry.type] || { color: 'secondary', icon: 'fa-circle' };
//                         return (
//                           <tr key={i}>
//                             <td>
//                               <span className={`badge bg-${cfg.color} bg-opacity-10 text-${cfg.color} border border-${cfg.color} border-opacity-25`}>
//                                 <i className={`fas ${cfg.icon} me-1`} />
//                                 {t(`payroll.bonusTypes.${entry.type}`)}
//                               </span>
//                             </td>
//                             {/* <td className="small text-muted">
//                               {entry.notes || (entry.date ? new Date(entry.date).toLocaleDateString('en-GB') : '—')}
//                             </td> */}
//                             {/* <td className="small text-muted">
//   {entry.notes || (entry.date ?
//   // fmtDate(entry.date, tz)
  
//   formatDisplayDate(entry.date, tz): '—')}
// </td> */}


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

//                             <td className="text-end fw-semibold text-info">
//                               + {Number(entry.amount).toFixed(2)}
//                             </td>
//                           </tr>
//                         );
//                       })}
//                     </tbody>
//                     <tfoot className="table-light">
//                       <tr>
//                         <td colSpan="2" className="text-end fw-bold">
//                           {t('payroll.totalBonus')}
//                         </td>
//                         <td className="text-end fw-bold text-info">
//                           + {payroll.bonus.total}
//                         </td>
//                       </tr>
//                     </tfoot>
//                   </table>
//                 </div>
//               </div>
//             </div>
//           )}

//           {/* ── Policy Timeline ── */}
      



// {policies.length > 0 && (
//   <div className="card mb-4">
//     <div className="card-header bg-white border-0 py-3 d-flex align-items-center justify-content-between">
//       <h5 className="mb-0 fw-semibold">
//         <i className="fas fa-history me-2 text-primary" />{t('payroll.policyTimeline')}
//       </h5>
//       {policies.length > 1 && (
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
//           {policies.map((p, idx) => {
//             const policyTZ = tz;
//             return (
//               <tr key={idx}>
//                 <td>
//                   {p.scope === 'global' && <span className="badge bg-primary">Global</span>}
//                   {p.scope === 'branch' && <span className="badge bg-info">{p.branchName || 'Branch'}</span>}
//                   {p.scope === 'role' && <span className="badge bg-warning text-dark">{p.role === 'admin' ? 'Admin' : 'Staff'}</span>}
//                   {p.scope === 'user' && <span className="badge bg-success">User</span>}
//                 </td>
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
//           {policies.map((p, idx) => {
//             const policyTZ = tz;
//             return (
//               <tr key={idx}>
//                 <td>
//                   {p.scope === 'global' && <span className="badge bg-primary">Global</span>}
//                   {p.scope === 'branch' && <span className="badge bg-info">{p.branchName || 'Branch'}</span>}
//                   {p.scope === 'role' && <span className="badge bg-warning text-dark">{p.role === 'admin' ? 'Admin' : 'Staff'}</span>}
//                   {p.scope === 'user' && <span className="badge bg-success">User</span>}
//                 </td>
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

//     {/* Warning */}
//     {policies.length > 1 && (
//       <div className="alert alert-warning mx-3 mb-3">
//         {t('payroll.multiplePoliciesWarning')}
//       </div>
//     )}
//   </div>
// )}


//           {/* ── Daily Breakdown ── */}
//           <div className="card mb-4">
//             <div className="card-body">
//               <h5 className="mb-3">{t('payroll.dailyBreakdown')}<span className="badge bg-light text-dark border small">
//   {tz}
// </span></h5>
//               <div className="table-responsive">
//                 <table className="table table-sm table-bordered">
//                   <thead className="table-light">
//                     <tr>
//                       <th>{t('payroll.date')}</th>
//                       <th>{t('payroll.status')}</th>
                     


//                       <th>{t('payroll.deductions')}</th>

//                       <th className="text-success">{t('payroll.overtime')}</th>
// <th className="text-info">{t('payroll.bonus')}</th>

//                       <th>{t('payroll.deductionTotal')}</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {payroll?.audit?.daily?.map((d, idx) => (
                    

//                       <tr key={idx}
//                         className={
//                           d.decisionType === 'NON_WORKING_DAY' ? 'table-light text-muted' :
//                           d.decisionType === 'ABSENT_NO_PERMISSION' ? 'table-danger' :
//                           d.decisionType === 'LEAVE_UNPAID' ? 'table-warning' :
//                           d.decisionType === 'NOT_EMPLOYED' ? 'table-secondary' :
//                           ''
//                         }>

                      

//                        <td>{formatDisplayDate(d.date, tz)}</td>

// {/* <td>{fmtDate(d.date, tz)}</td> */}
//                         <td>
                          
//                           <span className="small">{renderDayStatus(d)}</span></td>
                      
//                         <td className="small">
//   {(
//     d.deductions?.late ||
//     d.deductions?.earlyLeave ||
//     d.deductions?.transit ||
//     d.deductions?.gap ||
//     d.deductions?.absence||
//     d.deductions?.notEmployed
//   ) ? (
//     <div className="d-flex flex-column gap-1">

//       {d.deductions?.late > 0 && (
//         <div className="d-flex justify-content-between text-warning">
//           <span className="text-muted small">Late</span>
//           <span>{d.deductions.late}</span>
//         </div>
//       )}

//       {d.deductions?.earlyLeave > 0 && (
//         <div className="d-flex justify-content-between text-warning">
//           <span className="text-muted small">Early</span>
//           <span>{d.deductions.earlyLeave}</span>
//         </div>
//       )}

//       {d.deductions?.transit > 0 && (
//         <div className="d-flex justify-content-between text-warning">
//           <span className="text-muted small">Transit</span>
//           <span>{d.deductions.transit}</span>
//         </div>
//       )}

//       {d.deductions?.gap > 0 && (
//         <div className="d-flex justify-content-between text-warning">
//           <span className="text-muted small">Gap</span>
//           <span>{d.deductions.gap}</span>
//         </div>
//       )}

//       {d.deductions?.absence > 0 && (
//         <div className="d-flex justify-content-between text-danger">
//           <span className="text-muted small">Absence</span>
//           <span>{d.deductions.absence}</span>
//         </div>
//       )}



//       {d.deductions?.notEmployed > 0 && (
//         <div className="d-flex justify-content-between text-secondary">
//           <span className="text-muted small">Not Employed</span>
//           <span>{d.deductions.notEmployed}</span>
//         </div>
//       )}


//     </div>
//   ) : '—'}
// </td>
//                         <td className="text-success">
//   {d.overtime?.total > 0 ? `+${d.overtime.total}` : '—'}
// </td>

// <td className="text-info">
//   {d.bonus?.total > 0 ? `+${d.bonus.total}` : '—'}
// </td>

//                         <td className="fw-bold">{d.total || '—'}</td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             </div>
//           </div>

//           {/* ── Warning ── */}
//           {policies.length > 1 && (
//             <div className="alert alert-warning">
//               {t('payroll.multiplePoliciesWarning')}
//             </div>
//           )}

//           {/* ── Actions ── */}
//           <div className="d-flex justify-content-end mt-4">
//             <button className="btn btn-success" disabled={generating} onClick={handleGenerate}>
//               <i className="fas fa-lock me-1" />
//               {t('payroll.generate')}
//             </button>
//           </div>
//         </>
//       );
//     })()}

//       {toast && (
//         <Toast show={true} type={toast.type} message={toast.message} onClose={() => setToast(null)} />
//       )}
//     </div>
// );
// };

// export default PayrollPreviewPage;


import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { formatDisplayDate } from '../../helpers/timezone';
import {
  previewPayroll,
  generatePayroll
} from '../../services/payroll.api';
import StatutoryBreakdownCard from '../../components/payroll/statutory/StatutoryBreakdownCard';

import AdvancesBreakdownCard from '../../components/payroll/advances/AdvancesBreakdownCard';

import AllowancesBreakdownCard from '../../components/payroll/allowances/AllowancesBreakdownCard';

import Toast from '../../components/ui/Toast';
import '../../style/payroll-mobile.css';

// const fmtDate = (value, tz = 'UTC') => {
//   if (!value) return '—';

//   const formatted = new Date(value).toLocaleDateString('en-GB', {
//     timeZone: tz
//   });

//   return `${formatted} (${tz})`;
// };
/* ==============================================
   OT Type Config (colors + icons)
============================================== */
const OT_TYPE_CONFIG = {
  BEFORE_SHIFT:      { color: 'warning',  icon: 'fa-sun'            },
  AFTER_SHIFT_DAY:   { color: 'primary',  icon: 'fa-cloud-sun'      },
  AFTER_SHIFT_NIGHT: { color: 'info',     icon: 'fa-moon'           },
  WEEKLY_OFF:        { color: 'success',  icon: 'fa-calendar-times'  },
  HOLIDAY:           { color: 'danger',   icon: 'fa-umbrella-beach'  },
  EXCEPTIONAL:       { color: 'purple',   icon: 'fa-star'            }
};

const BONUS_TYPE_CONFIG = {
  ATTENDANCE_BONUS: { color: 'success', icon: 'fa-user-check' },
  FIXED_BONUS:      { color: 'info',    icon: 'fa-coins'      },
  EXCEPTIONAL:      { color: 'warning', icon: 'fa-star'       }
};

const renderDayStatus = (d) => {
  if (d.decisionType === 'NON_WORKING_DAY') {
    if (d.nonWorkingReason === 'WEEKLY_OFF') return 'Weekly Off';
    if (d.nonWorkingReason === 'HOLIDAY')   return 'Holiday';
    return 'Non Working Day';
  }
  if (d.decisionType === 'NOT_EMPLOYED') return 'Not Employed Yet';
    if (d.decisionType === 'PRE_WORKGUARD') return 'Before WorkGuard Tracking';

  return d.decisionType;
};

// const renderDayStatus = (d) => {
//   if (d.decisionType === 'NON_WORKING_DAY') {
//     if (d.nonWorkingReason === 'WEEKLY_OFF') return 'Weekly Off';
//     if (d.nonWorkingReason === 'HOLIDAY')   return 'Holiday';
//     return 'Non Working Day';
//   }
//   return d.decisionType;
// };

/* ==============================================
   PayrollPreviewPage
============================================== */
const PayrollPreviewPage = () => {
  const { t }= useTranslation("Payroll");
  const navigate = useNavigate();
  const { userId } = useParams();

  const now = new Date();
  const [year,       setYear]       = useState(now.getFullYear());
  const [month,      setMonth]      = useState(now.getMonth() + 1);
  const [loading,    setLoading]    = useState(false);
  const [generating, setGenerating] = useState(false);
  const [payroll,    setPayroll]    = useState(null);
  const [toast,      setToast]      = useState(null);

  /* =========================
     Load Preview
  ========================= */
  const loadPreview = async () => {
    try {
      setLoading(true);
      const res = await previewPayroll({ userId, year, month });
    //  setPayroll(res.payroll);
      setPayroll({
  ...res.payroll,
  timezone: res.meta?.timezone ,
  locked: !!res.locked,
  payrollRunId: res.payrollRunId || null,
});
    } catch (err) {
      setPayroll(null);

      setToast({
        type:    'error',
        message: err.response?.data?.message || t('payroll.previewError')
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) loadPreview();
  }, [userId, year, month]);

  /* =========================
     Generate
  ========================= */
  const policies = payroll?.audit?.policies || [];

  const handleGenerate = async () => {
    const msg = policies.length > 1
      ? t('payroll.confirmGenerateMultiplePolicies')
      : t('payroll.confirmGenerate');

    if (!window.confirm(msg)) return;

    try {
      setGenerating(true);
      const res = await generatePayroll({ userId, year, month });
      navigate(`/payroll/${res.payrollRun._id}`);
    } catch (err) {
      setToast({
        type:    'error',
        message: err.response?.data?.message || t('payroll.generateError')
      });
    } finally {
      setGenerating(false);
    }
  };
 const tz = payroll?.timezone || 'UTC';

  return (
    <div className="container-fluid payroll-page">

      {/* ── Header ── */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3>
          <i className="fas fa-receipt me-2" />
          {t('payroll.previewTitle')}
        </h3>


        <div className="d-flex gap-2">
          <select className="form-select" value={month}
            onChange={e => setMonth(Number(e.target.value))}>
            {Array.from({ length: 12 }).map((_, i) => (
              <option key={i + 1} value={i + 1}>{i + 1}</option>
            ))}
          </select>

          <input type="number" className="form-control" value={year}
            onChange={e => setYear(Number(e.target.value))} />
        </div>
      </div>

      {loading && <div className="text-center py-5">{t('common.loading')}</div>}

      {!loading && payroll && (() => {
        // const tz = payroll?.timezone || 'UTC'; 
        
       

  return (
  <>

  {payroll.locked && (
  <div className="alert alert-success d-flex justify-content-between align-items-center flex-wrap gap-2">
    <span><i className="fas fa-lock me-2" />
      {t('payroll.alreadyApproved', { defaultValue: 'This month is already approved. Showing the saved payroll.' })}
    </span>
    <button className="btn btn-sm btn-success" onClick={() => navigate(`/payroll/${payroll.payrollRunId}`)}>
      {t('payroll.openRun', { defaultValue: 'Open payroll' })}
    </button>
  </div>
)}

          {/* ── Salary Summary ── */}
          <div className="card mb-4">
            <div className="card-body">
              <h5 className="mb-3">{t('payroll.summary')}</h5>
              <div className="row g-3">
                <div className="col-6 col-md-3">
                  <div className="text-muted small">{t('payroll.baseSalary')}</div>
                  <div className="fw-semibold">{payroll.baseSalary}</div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="text-muted small">{t('payroll.dailySalary')}</div>
                  <div className="fw-semibold">{payroll.dailySalary}</div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="text-muted small">{t('payroll.hourlySalary')}</div>
                  <div className="fw-semibold">{payroll.hourlySalary}</div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="text-muted small">{t('payroll.netSalary')}</div>
                  <div className="fw-bold text-success fs-5">{payroll.netSalary}</div>
                </div>
                
              </div>

              {/* Net Salary Formula */}
              <div className="alert alert-light border mt-3 mb-0 small">
                <i className="fas fa-calculator me-2 text-primary" />
                <strong>{t('payroll.netSalary')}:</strong>{' '}
                {payroll.baseSalary}
                {' − '}<span className="text-danger">{payroll.deductions?.total ?? 0}</span>
                {payroll.overtime?.total > 0 && (
                  <> + <span className="text-success">{payroll.overtime.total} OT</span></>
                )}
                {payroll.bonus?.total > 0 && (
                  <> + <span className="text-info">{payroll.bonus.total} Bonus</span></>
                )}

                                {payroll.allowances?.total > 0 && (
                  <> + <span style={{ color: '#0f766e' }}>{payroll.allowances.total} Allowances</span></>
                )}

{!!payroll.statutory?.employeeTotal && <> − <span className="text-danger">{payroll.statutory.employeeTotal} Tax & insurance</span></>}


                {payroll.advances?.total > 0 && (
  <> − <span className="text-primary">{payroll.advances.total} Advances</span></>
)}
                {' = '}<strong className="text-success">{payroll.netSalary}</strong>
              </div>
            </div>
          </div>

          {/* ── Deductions ── */}
          <div className="card mb-4">
            <div className="card-body">
              <h5 className="mb-3">{t('payroll.deductions')}</h5>
              <div className="table-responsive">

              
              <table className="table  table-bordered ">
                <tbody>
                  <tr><td>{t('payroll.absence')}</td><td className="text-danger">{payroll.deductions.absence}</td></tr>
                  <tr><td>{t('payroll.late')}</td><td className="text-danger">{payroll.deductions.late}</td></tr>
                  <tr><td>{t('payroll.earlyLeave')}</td><td className="text-danger">{payroll.deductions.earlyLeave}</td></tr>
                  <tr><td>{t('payroll.transit')}</td><td className="text-danger">{payroll.deductions.transit}</td></tr>
              
<tr>
  <td>{t('payroll.gap') || 'Gap'}</td>
  <td className="text-danger">{payroll.deductions.gap}</td>
</tr>
{payroll.deductions.notEmployed > 0 && (
  <tr>
    <td>{t('payroll.notEmployed') || 'Not Employed'}</td>
    <td className="text-danger">{payroll.deductions.notEmployed}</td>
  </tr>
)}
                  <tr className="table-light">
                    <td><strong>{t('payroll.totalDeductions')}</strong></td>
                    <td><strong className="text-danger">{payroll.deductions.total}</strong></td>
                  </tr>
                </tbody>
              </table>
              </div>
            </div>
          </div>

          {/* ── Overtime ── */}
          {payroll.overtime?.total > 0 && (
            <div className="card mb-4 border-success border-opacity-50">
              <div className="card-header bg-success bg-opacity-10">
                <h5 className="mb-0 text-success">
                  <i className="fas fa-clock me-2" />
                  {t('payroll.overtime')}
                  <span className="badge bg-success ms-2 fs-6">
                    + {payroll.overtime.total}
                  </span>
                </h5>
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
                      {payroll.overtime.breakdown.map((entry, i) => {
                        const cfg = OT_TYPE_CONFIG[entry.type] || { color: 'secondary', icon: 'fa-circle' };
                        
                        const isCustom = cfg.color === 'purple';

                        return (
                          <tr key={i}>
                           
      {/* <td className="small">
  {
  
  
  formatDisplayDate(entry.date, tz)
  }
</td>
                            */}
                            <td className="small" data-label={t('payroll.otDate')}>

  <div>
    {formatDisplayDate(entry.date, tz)}
  </div>

  <span className="badge bg-light text-dark border small mt-1">
    {tz}
  </span>

</td>
                   <td data-label={t('payroll.otType')}>

  {isCustom ? (
    <span className="badge border"
      style={{
        background: '#f3e8ff',
        color: '#7c3aed',
        borderColor: '#c4b5fd'
      }}>
      <i className={`fas ${cfg.icon} me-1`} />
      {t(`overtimeEntry.types.${entry.type}`)}
    </span>
  ) : (
    <span className={`badge bg-${cfg.color} bg-opacity-10 text-${cfg.color} border border-${cfg.color} border-opacity-25`}>
      <i className={`fas ${cfg.icon} me-1`} />
      {t(`overtimeEntry.types.${entry.type}`)}
    </span>
  )}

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
                            <td className="text-end fw-semibold text-success" data-label={t('payroll.otAmount')}>
                              + {Number(entry.amount).toFixed(2)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot className="table-light pr-tfoot-row">
                      <tr>
                        <td colSpan="5" className="text-end fw-bold">
                          {t('payroll.totalOT')}
                        </td>
                        <td className="text-end fw-bold text-success">
                          + {payroll.overtime.total}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ── Bonus ── */}
          {payroll.bonus?.total > 0 && (
            <div className="card mb-4 border-info border-opacity-50">
              <div className="card-header bg-info bg-opacity-10">
                <h5 className="mb-0 text-info">
                  <i className="fas fa-gift me-2" />
                  {t('payroll.bonus')}
                  <span className="badge bg-info ms-2 fs-6">
                    + {payroll.bonus.total}
                  </span>
                </h5>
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
                      {payroll.bonus.breakdown.map((entry, i) => {
                        const cfg = BONUS_TYPE_CONFIG[entry.type] || { color: 'secondary', icon: 'fa-circle' };
                        return (
                          <tr key={i}>
                            <td data-label={t('payroll.bonusType')}>
                              <span className={`badge bg-${cfg.color} bg-opacity-10 text-${cfg.color} border border-${cfg.color} border-opacity-25`}>
                                <i className={`fas ${cfg.icon} me-1`} />
                                {t(`payroll.bonusTypes.${entry.type}`)}
                              </span>
                            </td>
                            {/* <td className="small text-muted">
                              {entry.notes || (entry.date ? new Date(entry.date).toLocaleDateString('en-GB') : '—')}
                            </td> */}
                            {/* <td className="small text-muted">
  {entry.notes || (entry.date ?
  // fmtDate(entry.date, tz)
  
  formatDisplayDate(entry.date, tz): '—')}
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

                            <td className="text-end fw-semibold text-info" data-label={t('payroll.bonusAmount')}>
                              + {Number(entry.amount).toFixed(2)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot className="table-light pr-tfoot-row">
                      <tr>
                        <td colSpan="2" className="text-end fw-bold">
                          {t('payroll.totalBonus')}
                        </td>
                        <td className="text-end fw-bold text-info">
                          + {payroll.bonus.total}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>
          )}

<AllowancesBreakdownCard allowances={payroll.allowances} />
<StatutoryBreakdownCard statutory={payroll.statutory} />
<AdvancesBreakdownCard advances={payroll.advances} />


          {/* ── Policy Timeline ── */}
      



{policies.length > 0 && (
  <div className="card mb-4">
    <div className="card-header bg-white border-0 py-3 d-flex align-items-center justify-content-between">
      <h5 className="mb-0 fw-semibold">
        <i className="fas fa-history me-2 text-primary" />{t('payroll.policyTimeline')}
      </h5>
      {policies.length > 1 && (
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
          {policies.map((p, idx) => {
            const policyTZ = tz;
            return (
              <tr key={idx}>
                <td data-label={t('payroll.policyScope')}>
                  {p.scope === 'global' && <span className="badge bg-primary">Global</span>}
                  {p.scope === 'branch' && <span className="badge bg-info">{p.branchName || 'Branch'}</span>}
                  {p.scope === 'role' && <span className="badge bg-warning text-dark">{p.role === 'admin' ? 'Admin' : 'Staff'}</span>}
                  {p.scope === 'user' && <span className="badge bg-success">User</span>}
                </td>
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
          {policies.map((p, idx) => {
            const policyTZ = tz;
            return (
              <tr key={idx}>
                <td data-label={t('payroll.policyScope')}>
                  {p.scope === 'global' && <span className="badge bg-primary">Global</span>}
                  {p.scope === 'branch' && <span className="badge bg-info">{p.branchName || 'Branch'}</span>}
                  {p.scope === 'role' && <span className="badge bg-warning text-dark">{p.role === 'admin' ? 'Admin' : 'Staff'}</span>}
                  {p.scope === 'user' && <span className="badge bg-success">User</span>}
                </td>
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

    {/* Warning */}
    {policies.length > 1 && (
      <div className="alert alert-warning mx-3 mb-3">
        {t('payroll.multiplePoliciesWarning')}
      </div>
    )}
  </div>
)}


          {/* ── Daily Breakdown ── */}
          <div className="card mb-4">
            <div className="card-body">
              <h5 className="mb-3">{t('payroll.dailyBreakdown')}<span className="badge bg-light text-dark border small">
  {tz}
</span></h5>
              <div className="table-responsive">
                <table className="table table-sm table-bordered pr-cards pr-daily">
                  <thead className="table-light">
                    <tr>
                      <th>{t('payroll.date')}</th>
                      <th>{t('payroll.status')}</th>
                     


                      <th>{t('payroll.deductions')}</th>

                      <th className="text-success">{t('payroll.overtime')}</th>
<th className="text-info">{t('payroll.bonus')}</th>

                      <th>{t('payroll.deductionTotal')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payroll?.audit?.daily?.map((d, idx) => (
                    

                      <tr key={idx}
                        className={
                          d.decisionType === 'NON_WORKING_DAY' ? 'table-light text-muted' :
                          d.decisionType === 'ABSENT_NO_PERMISSION' ? 'table-danger' :
                          d.decisionType === 'LEAVE_UNPAID' ? 'table-warning' :
                          d.decisionType === 'NOT_EMPLOYED' ? 'table-secondary' :
                          ''
                        }>

                      

                       <td data-label={t('payroll.date')}>{formatDisplayDate(d.date, tz)}</td>

{/* <td>{fmtDate(d.date, tz)}</td> */}
                        <td data-label={t('payroll.status')}>
                          
                          <span className="small">{renderDayStatus(d)}</span></td>
                      
                        <td className="small" data-label={t('payroll.deductions')}>
  {(
    d.deductions?.late ||
    d.deductions?.earlyLeave ||
    d.deductions?.transit ||
    d.deductions?.gap ||
    d.deductions?.absence||
    d.deductions?.notEmployed
  ) ? (
    <div className="d-flex flex-column gap-1">

      {d.deductions?.late > 0 && (
        <div className="d-flex justify-content-between text-warning">
          <span className="text-muted small">Late</span>
          <span>{d.deductions.late}</span>
        </div>
      )}

      {d.deductions?.earlyLeave > 0 && (
        <div className="d-flex justify-content-between text-warning">
          <span className="text-muted small">Early</span>
          <span>{d.deductions.earlyLeave}</span>
        </div>
      )}

      {d.deductions?.transit > 0 && (
        <div className="d-flex justify-content-between text-warning">
          <span className="text-muted small">Transit</span>
          <span>{d.deductions.transit}</span>
        </div>
      )}

      {d.deductions?.gap > 0 && (
        <div className="d-flex justify-content-between text-warning">
          <span className="text-muted small">Gap</span>
          <span>{d.deductions.gap}</span>
        </div>
      )}

      {d.deductions?.absence > 0 && (
        <div className="d-flex justify-content-between text-danger">
          <span className="text-muted small">Absence</span>
          <span>{d.deductions.absence}</span>
        </div>
      )}



      {d.deductions?.notEmployed > 0 && (
        <div className="d-flex justify-content-between text-secondary">
          <span className="text-muted small">Not Employed</span>
          <span>{d.deductions.notEmployed}</span>
        </div>
      )}


    </div>
  ) : '—'}
</td>
                        <td className="text-success" data-label={t('payroll.overtime')}>
  {d.overtime?.total > 0 ? `+${d.overtime.total}` : '—'}
</td>

<td className="text-info" data-label={t('payroll.bonus')}>
  {d.bonus?.total > 0 ? `+${d.bonus.total}` : '—'}
</td>

                        <td className="fw-bold" data-label={t('payroll.deductionTotal')}>{d.total || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* ── Warning ── */}
          {policies.length > 1 && (
            <div className="alert alert-warning">
              {t('payroll.multiplePoliciesWarning')}
            </div>
          )}

          {/* ── Actions ── */}
        {!payroll.locked && (
          <div className="d-flex justify-content-end mt-4">
            <button className="btn btn-success" disabled={generating} onClick={handleGenerate}>
              <i className="fas fa-lock me-1" />
              {t('payroll.generate')}
            </button>
          </div>
          )}
        </>
      );
    })()}

      {toast && (
        <Toast show={true} type={toast.type} message={toast.message} onClose={() => setToast(null)} />
      )}
    </div>
);
};

export default PayrollPreviewPage;