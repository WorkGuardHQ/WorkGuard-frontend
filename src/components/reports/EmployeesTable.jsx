
// // src/pages/Reports/components/EmployeesTable.jsx


// import React, { useState } from 'react';

// import { useTranslation } from 'react-i18next';
// import '../../style/Reports.css';

// function fmt(v, dec = 0) {
//   if (v == null) return '—';
//   const n = Number(v);
//   if (isNaN(n)) return '—';
//   return n.toFixed(dec).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
// }
// // function fmtMin(m) {
// //   if (!m) return '—';
// //   return `${Math.floor(m / 60)}h ${m % 60}m`;
// // }


// /* ── Deductions breakdown tooltip text — mirrors Excel's
// +   buildDeductionsText() in companyEmployeesSheet.js ────────── */

// function buildDeductionsTooltip(ded) {
//   if (!ded) return '';
//   const lines = [];
//   if ((ded.absence     ?? 0) > 0) lines.push(`Absence: ${fmt(ded.absence, 2)}`);
//   if ((ded.late        ?? 0) > 0) lines.push(`Late: ${fmt(ded.late, 2)}`);
//   if ((ded.earlyLeave  ?? 0) > 0) lines.push(`Early Leave: ${fmt(ded.earlyLeave, 2)}`);
//   if ((ded.transit     ?? 0) > 0) lines.push(`Transit: ${fmt(ded.transit, 2)}`);
//   if ((ded.gap         ?? 0) > 0) lines.push(`Break: ${fmt(ded.gap, 2)}`);
//   if ((ded.notEmployed ?? 0) > 0) lines.push(`Not Employed: ${fmt(ded.notEmployed, 2)}`);
//   return lines.join('\n');
// }

// /* ── Manual adjustment badge — shown next to employee name
// +   when a manual adjustment was applied to their payroll ───── */
// function ManualAdjustmentBadge({ adjustment }) {
//   if (!adjustment?.amount) return null;
//   const isPositive = adjustment.amount > 0;
//   const label = `${isPositive ? '+' : ''}${fmt(adjustment.amount, 2)}`;
//   const reason = adjustment.reason || 'No reason provided';
//   return (
//     <span
//       className={`et-adjustment-badge ${isPositive ? 'et-adjustment-badge--positive' : 'et-adjustment-badge--negative'}`}
//       title={`Manual Adjustment: ${label}\nReason: ${reason}`}
//     >
//       <i className="fa-solid fa-pen" />
//     </span>
//   );
// }
// /* Payroll status mini-badge */
// function PayrollStatusBadge({ status }) {
//   if (!status) return null;
//   const cfg = {
//     approved: {
//   bg:'#d1f5e0',
//   color:'#0a7a3e',
//   label:'✓ Approved'
// },
// draft: {
//   bg:'#fff3cd',
//   color:'#856404',
//   label:'⏳ Draft'
// },
// not_generated: {
//   bg:'#f8d7da',
//   color:'#842029',
//   label:'✗ Missing'
// },
//     // approved:      { bg:'#d1f5e0', color:'#0a7a3e', label:'✓' },
//     // draft:         { bg:'#fff3cd', color:'#856404', label:'⏳' },
//     // not_generated: { bg:'#f8d7da', color:'#842029', label:'✗' },
//   };
//   const c = cfg[status] || cfg.not_generated;
//   const cls = status === 'not_generated' ? 'not-generated' : (status || 'not-generated');
//   return (
//     <span className={`et-payroll-badge et-payroll-badge--${cls}`}>
//       {c.label}
//     </span>
//   );
// }

// /* Sort indicator */
// function SortTh({ label, skey, sortKey, sortAsc, onSort, className }) {
//   return (
//     <th className={`et-sort-th ${className || ''}`} onClick={() => onSort(skey)}>
//       {label}
//       {sortKey === skey && (
//         <i className={`fa-solid fa-sort-${sortAsc ? 'up' : 'down'} ms-1 et-sort-icon`} />
//       )}
//     </th>
//   );
// }

// /* ═══════════════════════════════════════════════════════════
//    EmployeesTable
//    props:
//      employees   — report.employees[]
//      pagination  — { page, limit, total, totalPages, hasMore } from backend
//      onPageChange — (page) => void
//      onSelectUser — (userId) => void
// ═══════════════════════════════════════════════════════════ */
// export default function EmployeesTable({
//   employees   = [],
//   pagination  = null,
//   onPageChange,
//   onSelectUser,
// }) {
//   const { t } = useTranslation('companyReport');

//   // Client-side sort only (data for this page already from backend)
//   const [sortKey, setSortKey] = useState('name');
//   const [sortAsc, setSortAsc] = useState(true);

//   const toggleSort = key => {
//     if (sortKey === key) setSortAsc(p => !p);
//     else { setSortKey(key); setSortAsc(true); }
//   };

//   const sorted = [...employees].sort((a, b) => {
//     let av, bv;
//     if (sortKey === 'name') {
//       av = a.name || ''; bv = b.name || '';
//       return sortAsc ? av.localeCompare(bv) : bv.localeCompare(av);
//     }
//     const metricKeys = ['workingDays','absentDays','paidLeaveDays',
//                         'unpaidLeaveDays','totalLateMinutes'];
//  if (metricKeys.includes(sortKey)) {
//   av = a.metrics?.[sortKey] ?? 0;
//   bv = b.metrics?.[sortKey] ?? 0;
// }
// else if (sortKey === 'deductions') {
//   av = a.payroll?.deductions?.total ?? 0;
//   bv = b.payroll?.deductions?.total ?? 0;
// }
// else if (sortKey === 'bonusTotal') {
//   av = a.payroll?.bonus?.total ?? 0;
//   bv = b.payroll?.bonus?.total ?? 0;
// }
// else if (sortKey === 'overtimeTotal') {
//   av = a.payroll?.overtime?.total ?? 0;
//   bv = b.payroll?.overtime?.total ?? 0;
// }
// else {
//   av = a.payroll?.[sortKey] ?? 0;
//   bv = b.payroll?.[sortKey] ?? 0;
// }
//     return sortAsc ? av - bv : bv - av;
//   });

//   if (!employees.length) {
//     return (
//       <div className="report-empty">
//         <i className="fa-solid fa-users-slash" />
//         <p>{t('empty.noEmployees')}</p>
//       </div>
//     );
//   }

//   const thProps = { sortKey, sortAsc, onSort: toggleSort };

//   return (
//     <div>
//       {/* Table */}
//       <div className="report-table-wrap">
//         <table className="report-table">
//           <thead>
//             <tr>
//               <th className="et-th-num">#</th>
//               <SortTh label={t('table.name')}       skey="name"            {...thProps} className="et-th-name" />
//               <th>{t('table.branch')}</th>
//               <th>{t('table.department')}</th>
//               <th>{t('table.payrollStatus')}</th>
//               {/* <SortTh label={t('table.workDays')}   skey="workingDays"     {...thProps} />
//               <SortTh label={t('table.absent')}     skey="absentDays"      {...thProps} />
//               <SortTh label={t('table.paidLeave')}  skey="paidLeaveDays"   {...thProps} />
//               <SortTh label={t('table.late')}       skey="totalLateMinutes"{...thProps} /> */}
//               <SortTh label={t('table.baseSalary')} skey="baseSalary"      {...thProps} />
//               <SortTh label={t('table.deductions')} skey="deductions"      {...thProps} />
//               <SortTh label={t('table.overtime')}   skey="overtimeTotal"   {...thProps} />
//               <SortTh
//   label={t('table.bonus')}
//   skey="bonusTotal"
//   {...thProps}
// />
//               <SortTh label={t('table.netSalary')}  skey="netSalary"       {...thProps} />
//               {onSelectUser && <th></th>}
//             </tr>
//           </thead>
//           <tbody>
//             {sorted.map((emp, idx) => {
//               // const m  = emp.metrics || {};
//               const p  = emp.payroll || null;
//               const page = pagination?.page ?? 1;
//               const limit= pagination?.limit ?? employees.length;
//               const rowNum = (page - 1) * limit + idx + 1;

//               // const branchStr = (emp.branches    || []).map(b => b.name).join(', ') || '—';
// const branchStr =
//   emp.branches?.length > 1
//     ? `${emp.branches[0].name} (+${emp.branches.length - 1})`
//     : emp.branches?.[0]?.name || '—';

//     const deptStr  =
//   emp.departments?.length > 1
//     ? `${emp.departments[0].name} (+${emp.departments.length - 1})`
//     : emp.departments?.[0]?.name || '—';

//               // const deptStr   = (emp.departments || []).map(d => d.name).join(', ') || '—';

//               return (
//                 <tr key={emp.userId}>
//                   <td className="et-td-num">{rowNum}</td>

//                   <td className="text-start et-td-name">
//                     {emp.name}
//                                        <ManualAdjustmentBadge adjustment={emp.payroll?.manualAdjustment} />

//                   </td>

//                   <td className="et-td-meta">{branchStr}</td>

//                   {/* ✅ Department column */}
//                   <td className="et-td-meta">{deptStr}</td>

//                   {/* Payroll status badge */}
//                   <td>
//                     <PayrollStatusBadge status={emp.payrollStatus} />
//                   </td>

//                   {/* <td>{fmt(m.workingDays)}</td>

//                   <td>
//                     <span style={{
//                       color:      m.absentDays > 0 ? '#dc3545' : 'inherit',
//                       fontWeight: m.absentDays > 0 ? 700 : 400,
//                     }}>
//                       {fmt(m.absentDays)}
//                     </span>
//                   </td>

//                   <td>{fmt(m.paidLeaveDays)}</td>

//                   <td>
//                     <span style={{ color: m.totalLateMinutes > 0 ? '#fd7e14' : 'inherit' }}>
//                       {fmtMin(m.totalLateMinutes)}
//                     </span>
//                   </td> */}

//                   {/* Payroll figures — show '—' if no run */}
//                   <td>{p ? fmt(p.baseSalary, 2) : '—'}</td>

//                   <td>

                    
//                     {/* <span className={(p?.deductions?.total ?? 0) > 0 ? 'et-val-deduction' : ''}> */}

// <span  className={(p?.deductions?.total ?? 0) > 0 ? 'et-val-deduction' : ''} 
//  title={p ? buildDeductionsTooltip(p.deductions) : ''}
//  >

//                       {p ? fmt(p.deductions?.total, 2) : '—'}
//                     </span>
//                   </td>

//                   <td className={(p?.overtime?.total ?? 0) > 0 ? 'et-val-overtime' : ''}>
//                     {p ? fmt(p.overtime?.total, 2) : '—'}
//                   </td>

//                   <td className={(p?.bonus?.total ?? 0) > 0 ? 'et-val-bonus' : ''}>
//                     {p ? fmt(p.bonus?.total, 2) : '—'}
//                   </td>

//                   <td className="et-td-net">
//                     {p ? fmt(p.netSalary, 2) : '—'}
//                   </td>

//                   {onSelectUser && (
//                     <td>
//                       <button
//                         className="btn btn-sm btn-outline-primary py-0 px-2 et-btn-view"
//                         onClick={() => onSelectUser(emp.userId, emp.name)}
//                         title="View Employee Report"
//                       >
//                         <i className="fa-solid fa-arrow-right" />
//                       </button>
//                     </td>
//                   )}
//                 </tr>
//               );
//             })}
//           </tbody>
//         </table>
//       </div>

//       {/* ── Backend Pagination ───────────────────────────── */}
//       {pagination && pagination.totalPages > 1 && (
//         <div className="d-flex align-items-center justify-content-between mt-3 flex-wrap gap-2">
//           <span className="et-pagination-meta">
//             {t('meta.employees')}: {pagination.total} &nbsp;|&nbsp;
//             Page {pagination.page} / {pagination.totalPages}
//           </span>
//           <div className="d-flex gap-1">
//             <button
//               className="btn btn-sm btn-outline-secondary"
//               disabled={pagination.page === 1}
//               onClick={() => onPageChange(1)}
//             >
//               <i className="fa-solid fa-angles-left" />
//             </button>
//             <button
//               className="btn btn-sm btn-outline-secondary"
//               disabled={pagination.page === 1}
//               onClick={() => onPageChange(pagination.page - 1)}
//             >
//               <i className="fa-solid fa-chevron-left" />
//             </button>

//             {/* Page numbers */}
//             {Array.from({ length: Math.min(pagination.totalPages, 5) }, (_, i) => {
//               const start = Math.max(1, pagination.page - 2);
//               const pg    = start + i;
//               if (pg > pagination.totalPages) return null;
//               return (
//                 <button
//                   key={pg}
//                   className={`btn btn-sm ${pg === pagination.page ? 'btn-primary' : 'btn-outline-secondary'}`}
//                   onClick={() => onPageChange(pg)}
//                 >
//                   {pg}
//                 </button>
//               );
//             })}

//             <button
//               className="btn btn-sm btn-outline-secondary"
//               disabled={!pagination.hasMore}
//               onClick={() => onPageChange(pagination.page + 1)}
//             >
//               <i className="fa-solid fa-chevron-right" />
//             </button>
//             <button
//               className="btn btn-sm btn-outline-secondary"
//               disabled={!pagination.hasMore}
//               onClick={() => onPageChange(pagination.totalPages)}
//             >
//               <i className="fa-solid fa-angles-right" />
//             </button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }


// src/pages/Reports/components/EmployeesTable.jsx

import React, { useState } from 'react';

import { useTranslation } from 'react-i18next';
import '../../style/Reports.css';

function fmt(v, dec = 0) {
  if (v == null) return '—';
  const n = Number(v);
  if (isNaN(n)) return '—';
  return n.toFixed(dec).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
// function fmtMin(m) {
//   if (!m) return '—';
//   return `${Math.floor(m / 60)}h ${m % 60}m`;
// }

/* ── Simple date formatter — respects a given timezone ─────── */
function fmtDate(value, tz) {
  if (!value) return '';
  try {
    return new Date(value).toLocaleDateString('en-GB', {
      timeZone: tz || 'UTC',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return new Date(value).toLocaleDateString('en-GB');
  }
}

/* ── Deductions breakdown tooltip text — mirrors Excel's
   buildDeductionsText() in companyEmployeesSheet.js ────────── */
function buildDeductionsTooltip(ded) {
  if (!ded) return '';
  const lines = [];
  if ((ded.absence     ?? 0) > 0) lines.push(`Absence: ${fmt(ded.absence, 2)}`);
  if ((ded.late        ?? 0) > 0) lines.push(`Late: ${fmt(ded.late, 2)}`);
  if ((ded.earlyLeave  ?? 0) > 0) lines.push(`Early Leave: ${fmt(ded.earlyLeave, 2)}`);
  if ((ded.transit     ?? 0) > 0) lines.push(`Transit: ${fmt(ded.transit, 2)}`);
  if ((ded.gap         ?? 0) > 0) lines.push(`Break: ${fmt(ded.gap, 2)}`);
  if ((ded.notEmployed ?? 0) > 0) lines.push(`Not Employed: ${fmt(ded.notEmployed, 2)}`);
  return lines.join('\n');
}

/* ── Manual adjustment badge — shown next to employee name
   when a manual adjustment was applied to their payroll ───── */
function ManualAdjustmentBadge({ adjustment }) {
  if (!adjustment?.amount) return null;
  const isPositive = adjustment.amount > 0;
  const label = `${isPositive ? '+' : ''}${fmt(adjustment.amount, 2)}`;
  const reason = adjustment.reason || 'No reason provided';
  return (
    <span
      className={`et-adjustment-badge ${isPositive ? 'et-adjustment-badge--positive' : 'et-adjustment-badge--negative'}`}
      title={`Manual Adjustment: ${label}\nReason: ${reason}`}
    >
      <i className="fa-solid fa-pen" />
    </span>
  );
}

/* ── Period Activity — lightweight mirror of the Excel
   getPeriodActivity() in companyEmployeesSheet.js. Returns a
   short label for the table cell + a detailed tooltip. ────── */
function isWorkGuardTrackingStartEvent(emp, joinEntry) {
  if (!emp.originalEmploymentStartDate || !joinEntry?.startDate) return false;
  const entryTs    = new Date(joinEntry.startDate).getTime();
  const empStartTs = emp.employmentStartDate ? new Date(emp.employmentStartDate).getTime() : null;
  const origTs     = new Date(emp.originalEmploymentStartDate).getTime();
  return empStartTs === entryTs && origTs < empStartTs;
}

function getPeriodActivity(emp, period) {
  const fallback = { label: period?.month ? 'Full Period' : 'Full Year', tooltip: '', variant: 'neutral' };
  if (!period) return fallback;

  const reportStart = period.month
    ? new Date(Date.UTC(period.year, period.month - 1, 1))
    : new Date(Date.UTC(period.year, 0, 1));
  const reportEnd = period.month
    ? new Date(Date.UTC(period.year, period.month, 0, 23, 59, 59))
    : new Date(Date.UTC(period.year, 11, 31, 23, 59, 59));

  const history = emp.employmentHistory || [];
  if (!history.length) return fallback;

  const changes = history.filter(h => {
    if (!h.startDate) return false;
    const d = new Date(h.startDate);
    return d >= reportStart && d <= reportEnd;
  });

  const joinEvents  = changes.filter(h => h.status === 'active');
  const leaveEvents = changes.filter(h => ['terminated', 'resigned'].includes(h.status));
  const joinCount   = joinEvents.length;
  const leaveCount  = leaveEvents.length;

  if (joinCount === 0 && leaveCount === 0) return fallback;

  if (joinCount >= 2 && leaveCount >= 1 && emp.employmentStatus === 'active') {
    return { label: 'Rejoined', tooltip: 'Employee rejoined during this period.', variant: 'info' };
  }

  if (joinCount + leaveCount >= 3) {
    return { label: 'Multiple Changes', tooltip: 'Multiple status changes occurred during this period.', variant: 'warn' };
  }

  const firstJoin  = [...joinEvents].sort((a, b) => new Date(a.startDate) - new Date(b.startDate))[0];
  const firstLeave = [...leaveEvents].sort((a, b) => new Date(a.startDate) - new Date(b.startDate))[0];

  const firstJoinTz  = firstJoin?.startTimezoneSnapshot  || emp.workTimezone || 'UTC';
  const firstLeaveTz = firstLeave?.startTimezoneSnapshot || emp.workTimezone || 'UTC';

  const isMigration = firstJoin && isWorkGuardTrackingStartEvent(emp, firstJoin);
  const joinLabel   = isMigration ? 'WorkGuard Started' : 'Joined';

  if (joinCount >= 1 && leaveCount >= 1) {
    return {
      label: 'Joined & Left',
      tooltip:
        `${joinLabel} ${fmtDate(firstJoin.startDate, firstJoinTz)} (${firstJoinTz})\n` +
        `Left ${fmtDate(firstLeave.startDate, firstLeaveTz)} (${firstLeaveTz})`,
      variant: 'warn',
    };
  }

  if (joinCount >= 1) {
    const migrationNote = isMigration && emp.originalEmploymentStartDate
      ? `\nOriginally hired ${fmtDate(emp.originalEmploymentStartDate, firstJoinTz)}`
      : '';
    return {
      label: joinLabel,
      tooltip: `${fmtDate(firstJoin.startDate, firstJoinTz)} (${firstJoinTz})${migrationNote}`,
      variant: 'positive',
    };
  }

  if (leaveCount >= 1) {
    return {
      label: 'Left',
      tooltip: `${fmtDate(firstLeave.startDate, firstLeaveTz)} (${firstLeaveTz})`,
      variant: 'negative',
    };
  }

  return fallback;
}

function PeriodActivityBadge({ emp, period }) {
  const { label, tooltip, variant } = getPeriodActivity(emp, period);
  return (
    <span
      className={`et-activity-badge et-activity-badge--${variant}`}
      title={tooltip}
    >
      {label}
    </span>
  );
}

/* Payroll status mini-badge */
function PayrollStatusBadge({ status }) {
  if (!status) return null;
  const cfg = {
    approved: {
      bg:'#d1f5e0',
      color:'#0a7a3e',
      label:'✓ Approved'
    },
    draft: {
      bg:'#fff3cd',
      color:'#856404',
      label:'⏳ Draft'
    },
    not_generated: {
      bg:'#f8d7da',
      color:'#842029',
      label:'✗ Missing'
    },
  };
  const c = cfg[status] || cfg.not_generated;
  const cls = status === 'not_generated' ? 'not-generated' : (status || 'not-generated');
  return (
    <span className={`et-payroll-badge et-payroll-badge--${cls}`}>
      {c.label}
    </span>
  );
}

/* Sort indicator */
function SortTh({ label, skey, sortKey, sortAsc, onSort, className }) {
  return (
    <th className={`et-sort-th ${className || ''}`} onClick={() => onSort(skey)}>
      {label}
      {sortKey === skey && (
        <i className={`fa-solid fa-sort-${sortAsc ? 'up' : 'down'} ms-1 et-sort-icon`} />
      )}
    </th>
  );
}

/* ═══════════════════════════════════════════════════════════
   EmployeesTable
   props:
     employees   — report.employees[]
     pagination  — { page, limit, total, totalPages, hasMore } from backend
     period      — report.period, e.g. { year, month } (month omitted for year reports)
     onPageChange — (page) => void
     onSelectUser — (userId) => void
═══════════════════════════════════════════════════════════ */
export default function EmployeesTable({
  employees   = [],
  pagination  = null,
  period      = null,
  onPageChange,
  onSelectUser,
}) {
  const { t } = useTranslation('companyReport');

  // Client-side sort only (data for this page already from backend)
  const [sortKey, setSortKey] = useState('name');
  const [sortAsc, setSortAsc] = useState(true);

  const toggleSort = key => {
    if (sortKey === key) setSortAsc(p => !p);
    else { setSortKey(key); setSortAsc(true); }
  };

  const sorted = [...employees].sort((a, b) => {
    let av, bv;
    if (sortKey === 'name') {
      av = a.name || ''; bv = b.name || '';
      return sortAsc ? av.localeCompare(bv) : bv.localeCompare(av);
    }
    const metricKeys = ['workingDays','absentDays','paidLeaveDays',
                        'unpaidLeaveDays','totalLateMinutes'];
 if (metricKeys.includes(sortKey)) {
  av = a.metrics?.[sortKey] ?? 0;
  bv = b.metrics?.[sortKey] ?? 0;
}
else if (sortKey === 'deductions') {
  av = a.payroll?.deductions?.total ?? 0;
  bv = b.payroll?.deductions?.total ?? 0;
}
else if (sortKey === 'bonusTotal') {
  av = a.payroll?.bonus?.total ?? 0;
  bv = b.payroll?.bonus?.total ?? 0;
}
else if (sortKey === 'overtimeTotal') {
  av = a.payroll?.overtime?.total ?? 0;
  bv = b.payroll?.overtime?.total ?? 0;
}
else {
  av = a.payroll?.[sortKey] ?? 0;
  bv = b.payroll?.[sortKey] ?? 0;
}
    return sortAsc ? av - bv : bv - av;
  });

  if (!employees.length) {
    return (
      <div className="report-empty">
        <i className="fa-solid fa-users-slash" />
        <p>{t('empty.noEmployees')}</p>
      </div>
    );
  }

  const thProps = { sortKey, sortAsc, onSort: toggleSort };

  return (
    <div>
      {/* Table */}
      <div className="report-table-wrap">
        <table className="report-table">
          <thead>
            <tr>
              <th className="et-th-num">#</th>
              <SortTh label={t('table.name')}       skey="name"            {...thProps} className="et-th-name" />
              <th>{t('table.branch')}</th>
              <th>{t('table.department')}</th>
              <th>Timezone</th>
              <th>Period Activity</th>
              <th>Original Hire Date</th>
              <th>{t('table.payrollStatus')}</th>
              {/* <SortTh label={t('table.workDays')}   skey="workingDays"     {...thProps} />
              <SortTh label={t('table.absent')}     skey="absentDays"      {...thProps} />
              <SortTh label={t('table.paidLeave')}  skey="paidLeaveDays"   {...thProps} />
              <SortTh label={t('table.late')}       skey="totalLateMinutes"{...thProps} /> */}
              <SortTh label={t('table.baseSalary')} skey="baseSalary"      {...thProps} />
              <SortTh label={t('table.deductions')} skey="deductions"      {...thProps} />
              <SortTh label={t('table.overtime')}   skey="overtimeTotal"   {...thProps} />
              <SortTh
  label={t('table.bonus')}
  skey="bonusTotal"
  {...thProps}
/>
              <SortTh label={t('table.netSalary')}  skey="netSalary"       {...thProps} />
              {onSelectUser && <th></th>}
            </tr>
          </thead>
          <tbody>
            {sorted.map((emp, idx) => {
              // const m  = emp.metrics || {};
              const p  = emp.payroll || null;
              const page = pagination?.page ?? 1;
              const limit= pagination?.limit ?? employees.length;
              const rowNum = (page - 1) * limit + idx + 1;

              // const branchStr = (emp.branches    || []).map(b => b.name).join(', ') || '—';
const branchStr =
  emp.branches?.length > 1
    ? `${emp.branches[0].name} (+${emp.branches.length - 1})`
    : emp.branches?.[0]?.name || '—';

    const deptStr  =
  emp.departments?.length > 1
    ? `${emp.departments[0].name} (+${emp.departments.length - 1})`
    : emp.departments?.[0]?.name || '—';

              // const deptStr   = (emp.departments || []).map(d => d.name).join(', ') || '—';

              const hireTz = emp.employmentHistory?.[0]?.startTimezoneSnapshot || emp.workTimezone || 'UTC';

              return (
                <tr key={emp.userId}>
                  <td className="et-td-num">{rowNum}</td>

                  <td className="text-start et-td-name">
                    {emp.name}
                    <ManualAdjustmentBadge adjustment={emp.payroll?.manualAdjustment} />
                    {emp.isSnapshotData && (
                      <span className="et-snapshot-badge" title="Showing frozen data as of this payroll period">
                        <i className="fa-solid fa-camera" />
                      </span>
                    )}
                  </td>

                  <td className="et-td-meta">{branchStr}</td>

                  {/* ✅ Department column */}
                  <td className="et-td-meta">{deptStr}</td>

                  {/* ✅ Work Timezone column */}
                  <td className="et-td-meta">{emp.workTimezone || '—'}</td>

                  {/* ✅ Period Activity column */}
                  <td className="et-td-meta">
                    <PeriodActivityBadge emp={emp} period={period} />
                  </td>

                  {/* ✅ Original Hire Date column — useful for migrated employees */}
                  <td className="et-td-meta">
                    {emp.originalEmploymentStartDate
                      ? (
                        <span title={`Timezone: ${hireTz}`}>
                          {fmtDate(emp.originalEmploymentStartDate, hireTz)}
                        </span>
                      )
                      : '—'}
                  </td>

                  {/* Payroll status badge */}
                  <td>
                    <PayrollStatusBadge status={emp.payrollStatus} />
                  </td>

                  {/* <td>{fmt(m.workingDays)}</td>

                  <td>
                    <span style={{
                      color:      m.absentDays > 0 ? '#dc3545' : 'inherit',
                      fontWeight: m.absentDays > 0 ? 700 : 400,
                    }}>
                      {fmt(m.absentDays)}
                    </span>
                  </td>

                  <td>{fmt(m.paidLeaveDays)}</td>

                  <td>
                    <span style={{ color: m.totalLateMinutes > 0 ? '#fd7e14' : 'inherit' }}>
                      {fmtMin(m.totalLateMinutes)}
                    </span>
                  </td> */}

                  {/* Payroll figures — show '—' if no run */}
                  <td>{p ? fmt(p.baseSalary, 2) : '—'}</td>

                  <td>
                    <span
                      className={(p?.deductions?.total ?? 0) > 0 ? 'et-val-deduction' : ''}
                      title={p ? buildDeductionsTooltip(p.deductions) : ''}
                    >
                      {p ? fmt(p.deductions?.total, 2) : '—'}
                    </span>
                  </td>

                  <td className={(p?.overtime?.total ?? 0) > 0 ? 'et-val-overtime' : ''}>
                    {p ? fmt(p.overtime?.total, 2) : '—'}
                  </td>

                  <td className={(p?.bonus?.total ?? 0) > 0 ? 'et-val-bonus' : ''}>
                    {p ? fmt(p.bonus?.total, 2) : '—'}
                  </td>

                  <td className="et-td-net">
                    {p ? fmt(p.netSalary, 2) : '—'}
                  </td>

                  {onSelectUser && (
                    <td>
                      <button
                        className="btn btn-sm btn-outline-primary py-0 px-2 et-btn-view"
                        onClick={() => onSelectUser(emp.userId, emp.name)}
                        title="View Employee Report"
                      >
                        <i className="fa-solid fa-arrow-right" />
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ── Backend Pagination ───────────────────────────── */}
      {pagination && pagination.totalPages > 1 && (
        <div className="d-flex align-items-center justify-content-between mt-3 flex-wrap gap-2">
          <span className="et-pagination-meta">
            {t('meta.employees')}: {pagination.total} &nbsp;|&nbsp;
            Page {pagination.page} / {pagination.totalPages}
          </span>
          <div className="d-flex gap-1">
            <button
              className="btn btn-sm btn-outline-secondary"
              disabled={pagination.page === 1}
              onClick={() => onPageChange(1)}
            >
              <i className="fa-solid fa-angles-left" />
            </button>
            <button
              className="btn btn-sm btn-outline-secondary"
              disabled={pagination.page === 1}
              onClick={() => onPageChange(pagination.page - 1)}
            >
              <i className="fa-solid fa-chevron-left" />
            </button>

            {/* Page numbers */}
            {Array.from({ length: Math.min(pagination.totalPages, 5) }, (_, i) => {
              const start = Math.max(1, pagination.page - 2);
              const pg    = start + i;
              if (pg > pagination.totalPages) return null;
              return (
                <button
                  key={pg}
                  className={`btn btn-sm ${pg === pagination.page ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => onPageChange(pg)}
                >
                  {pg}
                </button>
              );
            })}

            <button
              className="btn btn-sm btn-outline-secondary"
              disabled={!pagination.hasMore}
              onClick={() => onPageChange(pagination.page + 1)}
            >
              <i className="fa-solid fa-chevron-right" />
            </button>
            <button
              className="btn btn-sm btn-outline-secondary"
              disabled={!pagination.hasMore}
              onClick={() => onPageChange(pagination.totalPages)}
            >
              <i className="fa-solid fa-angles-right" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}