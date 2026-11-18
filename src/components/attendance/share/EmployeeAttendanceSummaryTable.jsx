// share file:
// Fixed version for Employee Profile + Admin
import { useTranslation } from 'react-i18next';
import { formatDisplayTime, formatDisplayDate } from '../../../helpers/timezone';

import ProfileAvatar from '../../common/ProfileAvatar';

import '../../../style/Employeeattendance.css';

// ── Decision Badge ────────────────────────────────────────────────
const DECISION_ICON = {
  WORKING_DAY:           'fa-check-circle',
  LEAVE_PAID:            'fa-umbrella-beach',
  LEAVE_UNPAID:          'fa-calendar-minus',
  ABSENT_NO_PERMISSION:  'fa-user-times',
  NON_WORKING_DAY:       'fa-moon',
  HOLIDAY:               'fa-star-and-crescent',
  WEEKLY_OFF:            'fa-moon',
  NO_DATA:               'fa-question-circle',
};

const getDisplayStatus = (row) => {
  if (row.decisionType === 'NON_WORKING_DAY') {
    return row.nonWorkingReason === 'HOLIDAY' ? 'HOLIDAY' : 'WEEKLY_OFF';
  }
  return row.decisionType;
};

const DecisionBadge = ({ row }) => {
  const { t } = useTranslation('attendance');
  const status = getDisplayStatus(row);
  const icon = DECISION_ICON[status] || 'fa-circle';

  const badgeClass = row.decisionType === 'NON_WORKING_DAY'
    ? 'att-badge-NON_WORKING_DAY'
    : `att-badge-${status || 'NO_DATA'}`;

  return (
    <span className={`att-badge ${badgeClass}`}>
      <i className={`fas ${icon}`} />
      {t(status || 'NO_DATA')}
    </span>
  );
};

// ── Summary Cell (Backend-driven timezone ONLY) ───────────────────
const SummaryCell = ({ row, t }) => {

  const hasPenalty =
    row.totalLateMinutes > 0 ||
    row.totalEarlyLeaveMinutes > 0 ||
    row.totalTransitDeductionMinutes > 0;

  return (
    <>
      {row.firstCheckInTime && (
        <div className="att-sumrow timing">
          <i className="fas fa-sign-in-alt" />
          {t('firstIn')}:{' '}
          {formatDisplayTime(
            row.firstCheckInTime,
            row.firstCheckInTimezone || 'UTC'
          )}
        </div>
      )}

      {row.lastCheckOutTime && (
        <div className="att-sumrow timing">
          <i className="fas fa-sign-out-alt" />
          {t('lastOut')}:{' '}
          {formatDisplayTime(
            row.lastCheckOutTime,
            row.lastCheckOutTimezone || 'UTC'
          )}
        </div>
      )}

      {row.earlyArrivalMinutes > 0 && (
        <div className="att-sumrow bonus">
          <i className="fas fa-star" />
          {t('earlyArrival')}: {row.earlyArrivalMinutes} {t('min')}
        </div>
      )}

      {row.lateDepartureMinutes > 0 && (
        <div className="att-sumrow bonus">
          <i className="fas fa-star-half-alt" />
          {t('lateDeparture')}: {row.lateDepartureMinutes} {t('min')}
        </div>
      )}

      {row.totalLateMinutes > 0 && (
        <div className="att-sumrow penalty">
          <i className="fas fa-clock" />
          {t('late')}: {row.totalLateMinutes} {t('min')}
        </div>
      )}

      {row.totalEarlyLeaveMinutes > 0 && (
        <div className="att-sumrow penalty">
          <i className="fas fa-sign-out-alt" />
          {t('earlyLeave')}: {row.totalEarlyLeaveMinutes} {t('min')}
        </div>
      )}

      {row.totalTransitDeductionMinutes > 0 && (
        <div className="att-sumrow penalty">
          <i className="fas fa-route" />
          {t('transitDeduction')}: {row.totalTransitDeductionMinutes} {t('min')}
        </div>
      )}

      {row.adminNotes?.length > 0 && (
        <div className="att-sumrow note">
          <i className="fas fa-sticky-note" />
          {row.adminNotes.join(', ')}
        </div>
      )}

      {!hasPenalty && !row.firstCheckInTime && (
        <span className="att-no-penalty">
          <i className="fas fa-check" /> {t('noPenalties')}
        </span>
      )}
    </>
  );
};

// ── Main Component ───────────────────────────────────────────────
const EmployeeAttendanceSummaryTable = ({
  rows = [],
  loading = false,
  showEmployeeColumn = true,
  fallbackTZ = 'UTC',
  onOpenDetails,
}) => {
  const { t } = useTranslation('attendance');

  if (loading) {
    return (
      <div className="att-table-card">
        <div className="att-loading">
          <div className="att-spinner" />
          <div className="att-empty-text">{t('loading')}…</div>
        </div>
      </div>
    );
  }

  if (!rows.length) {
    return (
      <div className="att-table-card">
        <div className="att-empty">
          <div className="att-empty-icon">
            <i className="fas fa-calendar-times" />
          </div>
          <div className="att-empty-text">{t('noData')}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="att-table-card">
      <div style={{ overflowX: 'auto' }}>
        <table className="att-table">
          <thead>
            <tr>
              {showEmployeeColumn && <th>{t('employee')}</th>}
              <th>{t('date')}</th>
              <th>{t('branches')}</th>
              <th>{t('dayStatus')}</th>
              <th>{t('summary')}</th>
              <th style={{ textAlign: 'center' }}>{t('details')}</th>
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => {

              // ✅ أهم سطر في الجدول كله
              const displayTZ =
                row.firstCheckInTimezone ||
                row.lastCheckOutTimezone ||
                fallbackTZ ||
                'UTC';

              return (
                <tr
                  key={row._id}
                  className={row.allInvalid ? 'att-row-invalid' : ''}
                  onClick={() => onOpenDetails?.(row)}
                  style={{ cursor: 'pointer' }}
                >
                  {showEmployeeColumn && (
  <td>
    <div className="d-flex align-items-center gap-2">
      <ProfileAvatar name={row.user?.name} src={row.user?.avatar?.sm} userId={row.user?._id}  size={48} />
      <div>
        <div className="att-emp-name">{row.user?.name || t('deletedUser')}</div>
        <div className="att-emp-email">{row.user?.email}</div>
      </div>
    </div>
  </td>
)}

                  <td>
                    <div className="att-date-main">
                      {formatDisplayDate(row.date, displayTZ)}
                    </div>
                    <div className="att-date-day">
                      {formatDisplayDate(row.date, displayTZ, { weekday: 'long' })}
                    </div>
                  </td>

                  <td>
                    {row.branchesVisited?.length ? (
                      row.branchesVisited.map((b, idx) => (
                        <div key={idx} className="att-branch-item">
                          <i className="fas fa-building" />
                          <span>{b.name || b.branch}</span>
                        </div>
                      ))
                    ) : (
                      <span style={{ color: 'var(--att-muted)', fontSize: '.78rem' }}>
                        —
                      </span>
                    )}
                  </td>

                  <td>
                    <DecisionBadge row={row} />
                  </td>

                  <td>
                    <SummaryCell row={row} t={t} />
                  </td>

                  <td style={{ textAlign: 'center' }}>
                    <button
                      className="att-btn-details"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenDetails?.(row);
                      }}
                    >
                      <i className="fas fa-eye" />
                      {t('details')}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EmployeeAttendanceSummaryTable;