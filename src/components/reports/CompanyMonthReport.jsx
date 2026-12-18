// src/pages/Reports/components/CompanyMonthReport.jsx
import { useTranslation }  from 'react-i18next';
import { CompanyKpiCards } from './ReportSummaryCards';
import EmployeesTable      from './EmployeesTable';
import AllowancesByType from './AllowancesByType';

import '../../style/Reports.css';

function fmt(v, dec = 2) {
  if (v == null) return '—';
  const n = Number(v);
  if (isNaN(n)) return '—';
  return n.toFixed(dec).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
function fmtMin(m) { if (!m) return '—'; return `${Math.floor(m/60)}h ${m%60}m`; }

/* Rankings */
function Rankings({ rankings = {} }) {
  const { t } = useTranslation('companyReport');
  const defs = [
    { key:'topLate',      valKey:'totalLateMinutes', fmtFn: v=>fmtMin(v), icon:'fa-clock',        color:'#fd7e14' },
    { key:'topAbsent',    valKey:'absentDays',        fmtFn: v=>`${v}d`,  icon:'fa-calendar-xmark',color:'#dc3545' },
    // { key:'topCommitted', valKey:'workingDays',       fmtFn: v=>`${v}d`,  icon:'fa-star',          color:'#198754' },
    { key:'topOvertime',  valKey:'overtimeTotal',     fmtFn: v=>fmt(v),   icon:'fa-bolt',          color:'#6f42c1' },
    { key:'topBonus',     valKey:'bonusTotal',        fmtFn: v=>fmt(v),   icon:'fa-gift',          color:'#0d6efd' },

    {
  key:'topNetSalary',
  valKey:'netSalary',
  fmtFn: v => fmt(v),
  icon:'fa-money-bill-wave',
  color:'#198754'
},
{
  key:'topDeductions',
  valKey:'deductions',
  fmtFn: v => fmt(v),
  icon:'fa-minus-circle',
  color:'#dc3545'
},

  ];
  const medalCls = i => i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : '';

  return (
    <div className="report-section">
      <div className="section-title">
        <i className="fa-solid fa-trophy" /> {t('sections.rankings')}
      </div>
      <div className="rankings-grid">
        {defs.map(({ key, valKey, fmtFn, icon, color }) => {
          const items = rankings[key] || [];
          if (!items.length) return null;
          return (
            <div key={key} className="ranking-card">
              <div className="ranking-card-title">
                <i className={`fa-solid ${icon}`} style={{ color }} />
                {t(`rankings.${key}`)}
              </div>
              {items.slice(0, 5).map((item, i) => (
                <div key={item.userId} className="ranking-item">
                  <span className={`ranking-num ${medalCls(i)}`}>{i + 1}</span>
                  <span className="ranking-name">{item.name}</span>
                  <span className="ranking-value" style={{ color }}>
                    {fmtFn(item[valKey])}
                  </span>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* Skipped notice */
function SkippedList({ skipped = [] }) {
  const { t } = useTranslation('companyReport');
  if (!skipped.length) return null;
  return (
    <div className="report-section">
      <div className="section-title cmr-skipped-title">
        <i className="fa-solid fa-triangle-exclamation cmr-skipped-icon" />
        {t('sections.skipped')}
        <span className="ms-2 badge bg-warning text-dark">{skipped.length}</span>
      </div>
     

            <p className="cmr-skipped-note">
        Employees below were excluded because no approved payroll record exists for this period.
      </p>
      <div className="skipped-cards-grid">
        {skipped.slice(0, 20).map(s => {
          const branchStr = (s.branches || []).map(b => b.name).join(', ') || '—';
          const deptStr   = (s.departments || []).map(d => d.name).join(', ') || '—';
          return (
            <div key={s.userId} className="skipped-card">
              <div className="skipped-card-name">{s.name}</div>
              <div className="skipped-card-meta">
                <i className="fa-solid fa-building" /> {branchStr}
              </div>
              <div className="skipped-card-meta">
                <i className="fa-solid fa-sitemap" /> {deptStr}
              </div>
              <div className="skipped-card-status">
                {s.employmentStatusLabel || s.employmentStatus || '—'}
              </div>
            </div>
          );
        })}
        {skipped.length > 20 && (
          <div className="skipped-card skipped-card--more">
            +{skipped.length - 20} more
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   MAIN — receives full report + pagination handlers
═══════════════════════════════════════════════════════════ */
export default function CompanyMonthReport({
  report,
  onSelectUser,
  onPageChange,   // (page) => void — triggers new API call in parent
}) {
  const { t } = useTranslation('companyReport');
  if (!report) return null;

  const { totals={}, employees=[], rankings={}, skipped=[], meta={}, pagination , advancesSummary, allowancesSummary } = report;
  const { period } = report;

  const periodStr = period
    ? `${t(`months.${period.month}`)} ${period.year}` : '';

  return (
    <div>
      {/* Title bar */}
      <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
        <div>
          <h5 className="cmr-report-title">
            {t('tabs.companyMonth')} — {periodStr}
          </h5>

          <small className="cmr-report-meta">
  {meta.branchName || 'All Branches'}

  {' · '}

  {meta.departmentName || 'All Departments'}

  {' · '}

  {meta.totalUsersIncluded} Employees
{' · '}
TZ: {meta.timezone}

  {meta.totalUsersSkipped > 0 &&
    ` · ${meta.totalUsersSkipped} Skipped`}

  {meta.payrollApprovedOnly &&
    ' · Approved Payroll Only'}
</small>
{meta.generatedBy?.name && (
    <div className="cmr-generated-by">
      Generated by: {meta.generatedBy.name}
    </div>
  )}
        
        </div>
      </div>

<small className="cmr-report-meta d-block mb-2">
  {t('kpi.scopeNote', {
    defaultValue: 'Totals cover all {{n}} employees, not just the current page',
    n: meta.totalUsersIncluded,
  })}
</small>

{meta.mixedCurrencies && (
  <div className="alert alert-warning small py-2 mb-3">
    <i className="fa-solid fa-triangle-exclamation me-2" />
    {t('currencyWarning', {
      defaultValue: 'Totals combine different currencies ({{list}}). Filter by a single currency for accurate figures.',
      list: (meta.currencies || []).join(', '),
    })}
  </div>
)}

      {/* KPI Cards */}
      <CompanyKpiCards totals={totals} empCount={meta.totalUsersIncluded} 
        multiBranch={meta.multibranchEmployees}
          advancesSummary={advancesSummary}

/>

      <AllowancesByType summary={allowancesSummary} />

      
      {/* Rankings */}
      <Rankings rankings={rankings} />

      {/* Employees table */}
      <div className="report-section">
        <div className="section-title">
          <i className="fa-solid fa-users" />
          {t('sections.employeesList')}
          {pagination && (
            <span className="ms-2 cmr-emp-count">
              {pagination.total} {t('meta.employees')}
            </span>
          )}
        </div>
        <EmployeesTable
          employees={employees}
          pagination={pagination}
          period={report.period}
          onPageChange={onPageChange}
          onSelectUser={onSelectUser}
        />
      </div>

      {/* Skipped */}
      <SkippedList skipped={skipped} />
    </div>
  );
}