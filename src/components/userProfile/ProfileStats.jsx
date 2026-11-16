

import { useTranslation } from 'react-i18next';
import "../../style/attendanceProfile.css";

/* ===============================
   StatCard
================================ */
function StatCard({ icon, label, value, colorKey = 'blue', suffix }) {
  return (
    <div className="att-stat-card">
      <div className={`att-stat-icon att-stat-icon--${colorKey}`}>
        <i className={`fas ${icon}`} />
      </div>

      <div>
        <div className="att-stat-value">
          {value ?? 0}
          {suffix && <small>{suffix}</small>}
        </div>
        <div className="att-stat-label">{label}</div>
      </div>
    </div>
  );
}

/* ===============================
   UserStats
================================ */
function UserStats({ monthlyReport, showPayroll = false }) {
  const { t } = useTranslation();

  if (!monthlyReport?.totals) {
    return (
      <div className="att-stats-empty">
        <i className="fas fa-calendar-alt" />
        {t('selectMonthToViewStats')}
      </div>
    );
  }

  const { totals, month, year, salary } = monthlyReport;

  return (
    <div className="att-stats-section">

      {/* Header */}
      <div className="att-stats-header">
        <h5>{t('monthlyOverview')}</h5>
        <span className="att-period-badge">
          {t('month')} {month} / {year}
        </span>
      </div>

      {/* Stats */}
      <div className="att-stats-grid">
        <StatCard icon="fa-briefcase"       colorKey="blue"   label={t('workingDays')}            value={totals.workingDays} />
        <StatCard icon="fa-calendar-times"  colorKey="red"    label={t('absentDays')}             value={totals.absentDays} />
        <StatCard icon="fa-plane-departure" colorKey="green"  label={t('paidLeaveDays')}          value={totals.paidLeaveDays} />
        <StatCard icon="fa-user-slash"      colorKey="amber"  label={t('unpaidLeaveDays')}        value={totals.unpaidLeaveDays} />
        <StatCard icon="fa-clock"           colorKey="amber"  label={t('totalLateMinutes')}       value={totals.totalLateMinutes}             suffix={t('min')} />
        <StatCard icon="fa-door-open"       colorKey="sky"    label={t('totalEarlyLeaveMinutes')} value={totals.totalEarlyLeaveMinutes}       suffix={t('min')} />
        <StatCard icon="fa-route"           colorKey="violet" label={t('transitDeduction')}       value={totals.totalTransitDeductionMinutes} suffix={t('min')} />
        <StatCard icon="fa-ban"             colorKey="ink"    label={t('invalidDays')}            value={totals.invalidDays} />
      </div>

      {/* Payroll */}
      {showPayroll && salary && (
        <div className="att-payroll-card">
          <div className="att-payroll-card__header">
            <i className="fas fa-wallet" />
            <h6>{t('salaryDetails')}</h6>
          </div>

          <div className="att-payroll-card__body">

            <div className="att-payroll-row">
              <span className="att-payroll-row__label">{t('baseSalary')}</span>
              <span className="att-payroll-row__value">{salary.base}</span>
            </div>

            <div className="att-deductions-wrap">
              {[
                { key: 'absence', label: t('absence') },
                { key: 'late',    label: t('late') },
                { key: 'early',   label: t('earlyLeave') },
                { key: 'transit', label: t('transit') },
              ].map(({ key, label }) => (
                <div key={key} className="att-deduction-item">
                  <span>
                    <span className="att-deduction-item__dot" />
                    {label}
                  </span>
                  <span>− {salary[key]}</span>
                </div>
              ))}
            </div>

            <div className="att-payroll-net">
              <span className="att-payroll-net__label">{t('netSalary')}</span>
              <span className="att-payroll-net__value">{salary.net}</span>
            </div>

          </div>
        </div>
      )}

      {/* Note */}
      <div className="att-note">
        <i className="fas fa-info-circle" />
        {t('monthlyStatsPreviewNote')}
      </div>
    </div>
  );
}

export default UserStats;