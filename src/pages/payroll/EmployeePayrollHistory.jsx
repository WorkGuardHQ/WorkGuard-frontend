
/* ============================================================
   src/components/payroll/EmployeePayrollHistory.jsx 
   - prop جديدة: self  → الموظف بيشوف نفسه (من غير userId ومن غير navigation)
   ============================================================ */
import { useEffect, useState } from 'react';
import { useNavigate }         from 'react-router-dom';
import { useTranslation }      from 'react-i18next';
import { getPayrollRuns, getMyPayrollRuns } from '../../services/payroll.api';
  import MyPayrollDailyModal from './MyPayrollDailyModal';
 import MyAdvancesSection from '../../components/payroll/advances/MyAdvancesSection';
import BodyPortal from '../../components/common/BodyPortal';

import '../../style/employee-payroll-history.css';
const fmt = (n) =>
  n == null ? '—' : Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const MONTH_COLORS = ['#3b82f6','#8b5cf6','#ec4899','#f59e0b','#10b981',
                      '#06b6d4','#f97316','#84cc16','#6366f1','#14b8a6','#e11d48','#0ea5e9'];

const EmployeePayrollHistory = ({
  userId,
  self = false,
  employmentStartDate,
  originalEmploymentStartDate,
}) => {
  const { t }    = useTranslation("Payroll");
  const navigate = useNavigate();

  const [runs,    setRuns]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [year,    setYear]    = useState(new Date().getFullYear());

const [dailyRun, setDailyRun] = useState(null); 

 const currentYear = new Date().getFullYear();

const firstEmploymentDate =
  originalEmploymentStartDate ||
  employmentStartDate;

const employmentYear = firstEmploymentDate
  ? new Date(firstEmploymentDate).getFullYear()
  : currentYear;

const firstYear = Math.min(employmentYear, currentYear);

const years = Array.from(
  { length: currentYear - firstYear + 1 },
  (_, i) => currentYear - i
);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const res = self
        ? await getMyPayrollRuns({ year, limit: 12 })              // الهوية من التوكن
        : await getPayrollRuns({ userId, year, limit: 12 });
      setRuns(res.data || []);
    } catch {
      setRuns([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (self || userId) loadHistory(); }, [userId, year, self]);

  // الأدمن بس بيفتح تفاصيل الـ run
const openRun = (run) => {
         if (self) {
           const label = new Date(2000, run.period.month - 1)
             .toLocaleString('en', { month: 'long' }) + ' ' + run.period.year;
           setDailyRun({ id: run._id, label });
         } else {
           navigate(`/payroll/${run._id}`);
         }
       };

  // ── stats ──
  const approved = runs.filter(r => r.status === 'approved');
  const totalNet = approved.reduce((s, r) => s + (r.netSalary || 0), 0);
  const avgNet   = approved.length ? totalNet / approved.length : 0;
  const maxNet   = approved.length ? Math.max(...approved.map(r => r.netSalary || 0)) : 0;

  return (
    <div className="card border-0 shadow-sm mt-4 eph">

      {/* ── Header ── */}
      <div className=" bg-white border-0 pt-4 pb-0 px-4 eph-header">
        <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 eph-head-row">
          <h6 className="mb-0 fw-bold">
            <i className="fas fa-history me-2 text-primary" />
            {t('payroll.historyTitle')}
          </h6>
          <select className="form-select form-select-sm w-auto eph-year"
            value={year} onChange={e => setYear(+e.target.value)}>
            {years.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>

        {!loading && approved.length > 0 && (
          <div className="row g-2 mt-2 mb-3 eph-stats">
            {[
              { label: t('payroll.totalNet'),   value: fmt(totalNet), color: 'success', icon: 'fa-coins'        },
              { label: t('payroll.averageNet'), value: fmt(avgNet),   color: 'primary', icon: 'fa-chart-bar'    },
              { label: t('payroll.highestNet'), value: fmt(maxNet),   color: 'warning', icon: 'fa-arrow-up'     },
              { label: t('payroll.approvedCount'), value: `${approved.length} / ${runs.length}`, color: 'info', icon: 'fa-check-circle' },
            ].map(({ label, value, color, icon }) => (
              <div className="col-6 col-sm-3" key={label}>
                <div className={`rounded-3 p-2 text-center bg-${color} bg-opacity-10 border border-${color} border-opacity-25 eph-stat`}>
                  <i className={`fas ${icon} text-${color} mb-1 eph-stat-icon`} style={{ fontSize: 14 }} />
                  <div className={`fw-bold text-${color} eph-stat-value`} style={{ fontSize: 13 }}>{value}</div>
                  <div className="text-muted eph-stat-label" style={{ fontSize: 10 }}>{label}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Body ── */}
      <div className="card-body px-4 pb-4 pt-2 eph-body">
        {loading ? (
          <div className="text-center py-4">
            <span className="spinner-border spinner-border-sm text-primary me-2" />
            <span className="text-muted small">{t('common.loading')}</span>
          </div>
        ) : runs.length === 0 ? (
          <div className="text-center py-4 text-muted">
            <i className="fas fa-inbox fa-2x mb-2 d-block opacity-25" />
            <div className="small">{t('payroll.noRuns')}</div>
          </div>
        ) : (
          <>
            <div className="row g-2 eph-grid">
              {runs.map((run) => {
                const isApproved = run.status === 'approved';
                const monthColor = MONTH_COLORS[(run.period.month - 1) % 12];
                const monthName  = new Date(2000, run.period.month - 1).toLocaleString('en', { month: 'short' });
                const deduction  = run.deductions?.total || 0;
                const ot         = run.overtime?.total   || 0;
                const bonus      = run.bonus?.total      || 0;

                                const allowances = run.allowances?.total || 0;

                return (
                  <div className="col-6 col-md-4 col-lg-3" key={run._id}>
                    <div
                      className="rounded-3 border h-100 overflow-hidden eph-month"
                     style={{ cursor: 'pointer', transition: 'box-shadow .15s' }}
                      onClick={() => openRun(run)}
                      onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,.12)'}
                      onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}>

                      <div style={{ background: monthColor, height: 4 }} />

                      <div className="p-3">
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <div>
                            <div className="fw-bold eph-month-name" style={{ fontSize: 15, color: monthColor }}>{monthName}</div>
                            <div className="text-muted eph-month-year" style={{ fontSize: 11 }}>{run.period.year}</div>
                          </div>
                          <span className={`badge ${isApproved ? 'bg-success' : 'bg-warning text-dark'} eph-badge`}
                            style={{ fontSize: 10 }}>
                            {isApproved ? '✓' : '⏳'} {t(`common.${run.status}`)}
                          </span>
                        </div>

                        <div className="fw-bold text-success mb-2 eph-net" style={{ fontSize: 16 }}>
                          {fmt(run.netSalary)}
                          <span className="text-muted fw-normal ms-1 eph-cur" style={{ fontSize: 10 }}>
                            
                           {/* {t('common.currency')} */}
                            {run.currency || ''}
                            </span>
                        </div>

                        <div style={{ fontSize: 11 }} className="d-flex flex-column gap-1 eph-lines">
                          {deduction > 0 && (
                            <div className="d-flex justify-content-between text-danger">
                              <span><i className="fas fa-minus-circle me-1" />{t('payroll.deductions')}</span>
                              <span>-{fmt(deduction)}</span>
                            </div>
                          )}
                          {ot > 0 && (
                            <div className="d-flex justify-content-between text-success">
                              <span><i className="fas fa-clock me-1" />{t('payroll.overtime')}</span>
                              <span>+{fmt(ot)}</span>
                            </div>
                          )}
                          {bonus > 0 && (
                            <div className="d-flex justify-content-between text-info">
                              <span><i className="fas fa-gift me-1" />{t('payroll.bonus')}</span>
                              <span>+{fmt(bonus)}</span>
                            </div>
                          )}


                                                  {allowances > 0 && (
                            <div className="d-flex justify-content-between" style={{ color: '#0f766e' }}>
                              <span><i className="fas fa-wallet me-1" />{t('payroll.allowances', 'Allowances')}</span>
                              <span>+{fmt(allowances)}</span>
                            </div>
                          )}

{(run.statutory?.total ?? run.statutory?.employeeTotal ?? 0) !== 0 && (
  <div className="d-flex justify-content-between text-danger">
    <span>{t('payroll.statutory.title')}</span>
    <span>-{fmt(run.statutory.total ?? run.statutory.employeeTotal)}</span>
  </div>
)}


{(run.advances?.total || 0) > 0 && (
  <div className="d-flex justify-content-between text-primary">
    <span><i className="fas fa-hand-holding-usd me-1" />{t('payroll.advance.title', { defaultValue: 'Salary Advances' })}</span>
    <span>-{fmt(run.advances.total)}</span>
  </div>
)}
                          
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {approved.length > 1 && (
              <div className="mt-3 pt-3 border-top eph-trend">
                <div className="text-muted small mb-2">
                  <i className="fas fa-chart-line me-1" />{t('payroll.salaryTrend')}
                </div>
                <div className="d-flex align-items-end gap-1 eph-trend-bars" style={{ height: 48 }}>
                  {runs.map((run) => {
                    const pct        = maxNet > 0 ? ((run.netSalary || 0) / maxNet) * 100 : 0;
                    const isApproved = run.status === 'approved';
                    const monthColor = MONTH_COLORS[(run.period.month - 1) % 12];
                    const label      = new Date(2000, run.period.month - 1).toLocaleString('en', { month: 'short' });
                    return (
                      <div key={run._id}
                        className="flex-grow-1 rounded-top position-relative eph-bar"
                        style={{
                          height: `${Math.max(pct, 8)}%`,
                          background: isApproved ? monthColor : '#e2e8f0',
                          opacity: isApproved ? 1 : 0.5,
                          transition: 'height .3s',
                          cursor: 'pointer',
                        }}
                        title={`${label} — ${fmt(run.netSalary)}`}
                        onClick={() => openRun(run)}>
                        <div className="position-absolute w-100 text-center eph-bar-label"
                          style={{ bottom: '100%', fontSize: 9, color: '#64748b', whiteSpace: 'nowrap' }}>
                          {label}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* {self && <div className="px-4 pb-4"><MyAdvancesSection /></div>} */}
      
        {dailyRun && (
  <BodyPortal>
    <MyPayrollDailyModal
      runId={dailyRun.id}
      monthLabel={dailyRun.label}
      onClose={() => setDailyRun(null)}
    />
  </BodyPortal>
)}
    </div>
  );
};

export default EmployeePayrollHistory;