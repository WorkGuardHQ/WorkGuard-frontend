

/* ============================================================
   src/components/payroll/MyPayrollDailyModal.jsx
   Employee Daily Payroll Breakdown
   ============================================================ */

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getMyPayrollDaily } from '../../services/payroll.api';

import { describeBasis } from '../../helpers/allowanceHelpers';

import '../../style/my-payroll-daily-modal.css';

import { useSt } from '../../components/payroll/statutory/shared';
function IncomeTaxLabel() { const tr = useSt(); return tr('Income tax'); }

const amount = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

const money = (value) =>
  amount(value).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const mins = (value) => {
  const total = Math.round(amount(value));

  if (!total) return null;

  const hours = Math.floor(total / 60);
  const minutes = total % 60;

  return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
};

const STATUS_STYLE = {
  WORKING_DAY: 'success',
  ABSENT_NO_PERMISSION: 'danger',
  LEAVE_UNPAID: 'warning',
  LEAVE_PAID: 'info',
  NON_WORKING_DAY: 'secondary',
  NO_DATA: 'secondary',
};

const STATUS_LABEL = {
  WORKING_DAY: 'Working day',
  ABSENT_NO_PERMISSION: 'Absent',
  LEAVE_UNPAID: 'Unpaid leave',
  LEAVE_PAID: 'Paid leave',
  NON_WORKING_DAY: 'Non-working day',
  NO_DATA: 'No data',
};

const DEDUCTION_FIELDS = [
  'absenceDeduction',
  'lateDeduction',
  'earlyLeaveDeduction',
  'transitDeduction',
  'gapDeduction',
  'notEmployedDeduction',
];

export default function MyPayrollDailyModal({
  runId,
  monthLabel,
  onClose,
}) {
  const { t } = useTranslation('Payroll');

  const [days, setDays] = useState([]);
  const [monthlyBonus, setMonthlyBonus] = useState({
    total: 0,
    entries: [],
  });

  const [tz, setTz] = useState('UTC');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [monthlyStatutory, setMonthlyStatutory] = useState(null);

const [monthlyAllowances, setMonthlyAllowances] = useState({ total: 0, items: [] });

  // Load approved payroll daily breakdown
  useEffect(() => {
    let cancelled = false;

  const loadDailyPayroll = async () => {
  try {
    setLoading(true);
    setError(false);
    setDays([]);
    setMonthlyBonus({ total: 0, entries: [] });
    setMonthlyAllowances({ total: 0, items: [] });
    setMonthlyStatutory(null);

    const res = await getMyPayrollDaily(runId);
    const body = res?.data ?? res;

    if (cancelled) return;

    setDays(Array.isArray(body?.days) ? body.days : []);
    setMonthlyBonus({
      total: amount(body?.monthlyBonus?.total),
      entries: Array.isArray(body?.monthlyBonus?.entries) ? body.monthlyBonus.entries : [],
    });
    setMonthlyAllowances({
      total: amount(body?.monthlyAllowances?.total),
      items: Array.isArray(body?.monthlyAllowances?.items) ? body.monthlyAllowances.items : [],
    });
    setTz(body?.timezone || 'UTC');
    setMonthlyStatutory(body?.monthlyStatutory || null);

  } catch (err) {
    if (!cancelled) {
      setDays([]);
      setMonthlyBonus({ total: 0, entries: [] });
      setMonthlyAllowances({ total: 0, items: [] });
      setMonthlyStatutory(null);
      setError(true);
    }
  } finally {
    if (!cancelled) setLoading(false);
  }
};

    loadDailyPayroll();

    return () => {
      cancelled = true;
    };
  }, [runId]);

  // Close modal with Escape
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const fmtDate = (iso) => {
    const date = new Date(iso);

    if (Number.isNaN(date.getTime())) return '—';

    return date.toLocaleDateString('en-GB', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      timeZone: tz,
    });
  };

  const getStatusLabel = (status) => {
    if (!status) return '—';

    return t(
      `payroll.dailyStatus.${status}`,
      STATUS_LABEL[status] || status
    );
  };

  // Calculate totals from the returned daily snapshots
  const totals = days.reduce((acc, day) => {
    DEDUCTION_FIELDS.forEach((field) => {
      acc[field] += amount(day[field]);
    });

    acc.deduction += amount(day.totalDeduction);
    acc.overtime += amount(day.overtimeAmount);

    return acc;
  }, {
    absenceDeduction: 0,
    lateDeduction: 0,
    earlyLeaveDeduction: 0,
    transitDeduction: 0,
    gapDeduction: 0,
    notEmployedDeduction: 0,
    deduction: 0,
    overtime: 0,
  });

  const hasMonthlyBonus =
    monthlyBonus.total > 0 || monthlyBonus.entries.length > 0;

      const hasMonthlyAllowances = monthlyAllowances.total > 0 || monthlyAllowances.items.length > 0;

  return (
    <div
      className="modal d-block mpd"
      style={{ background: 'rgba(15,23,42,.55)' }}
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="modal-dialog modal-xl modal-dialog-scrollable"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-content border-0 shadow">

          {/* Header */}
          <div className="modal-header">
            <h6 className="modal-title fw-bold">
              <i className="fas fa-calendar-day me-2 text-primary" />
              {t('payroll.dailyBreakdown', 'Daily Breakdown')}
              {' — '}
              {monthLabel}
            </h6>

            <button
              type="button"
              className="btn-close"
              onClick={onClose}
              aria-label="Close"
            />
          </div>

          {/* Body */}
          <div className="modal-body">

            {loading ? (
              <div className="text-center py-5">
                <span className="spinner-border spinner-border-sm text-primary me-2" />
                <span className="text-muted small">
                  {t('payroll.loading', 'Loading payroll details...')}
                </span>
              </div>
            ) : error ? (
              <div className="text-center text-danger py-5 small">
                {t('common.error', 'Something went wrong')}
              </div>
            ) : (
              <>
                {/* Daily breakdown */}
                {days.length === 0 ? (
                  <div className="text-center text-muted py-4 small">
                    {t('payroll.noDaily', 'No daily details available')}
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table
                      className="table table-sm table-hover align-middle mb-0 mpd-table"
                      style={{ fontSize: 13, minWidth: 1050 }}
                    >
                      <thead className="table-light">
                        <tr>
                          <th>
                            {t('payroll.date', 'Date')}
                          </th>

                          <th>
                            {t('payroll.status', 'Status')}
                          </th>

                          <th>
                            {t('payroll.absence', 'Absence')}
                          </th>

                          <th>
                            {t('payroll.late', 'Late')}
                          </th>

                          <th>
                            {t('payroll.earlyLeave', 'Early leave')}
                          </th>

                          <th>
                            {t('payroll.transit', 'Transit')}
                          </th>

                          <th>
                            {t('payroll.gap', 'Gap')}
                          </th>

                          <th>
                            {t('payroll.notEmployed', 'Not employed')}
                          </th>

                          <th className="text-danger">
                            {t('payroll.deductions', 'Total deductions')}
                          </th>

                          <th className="text-success">
                            {t('payroll.overtimePay', 'Overtime pay')}
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {days.map((day) => {
                          const overtimeEntries =
                            Array.isArray(day.overtimeEntries)
                              ? day.overtimeEntries
                              : [];

                          return (
                            <tr key={day.date}>
                              <td className="fw-semibold text-nowrap" data-label={t('payroll.date', 'Date')}>
                                {fmtDate(day.date)}
                              </td>

                              <td className="text-nowrap" data-label={t('payroll.status', 'Status')}>
                                {day.status ? (
                                  <span
                                    className={`badge bg-${STATUS_STYLE[day.status] || 'secondary'}`}
                                  >
                                    {getStatusLabel(day.status)}
                                  </span>
                                ) : '—'}
                              </td>

                              <td data-label={t('payroll.absence', 'Absence')}>
                                {amount(day.absenceDeduction)
                                  ? money(day.absenceDeduction)
                                  : '—'}
                              </td>

                              {/* Late */}
<td data-label={t('payroll.late', 'Late')}>
  {amount(day.lateDeduction)
    ? money(day.lateDeduction)
    : '—'}

  {mins(day.lateMinutes) && (
    <div className="text-muted small mt-1">
      {mins(day.lateMinutes)}
    </div>
  )}
</td>

{/* Early leave */}
<td data-label={t('payroll.earlyLeave', 'Early leave')}>
  {amount(day.earlyLeaveDeduction)
    ? money(day.earlyLeaveDeduction)
    : '—'}

  {mins(day.earlyLeaveMinutes) && (
    <div className="text-muted small mt-1">
      {mins(day.earlyLeaveMinutes)}
    </div>
  )}
</td>

{/* Transit */}
<td data-label={t('payroll.transit', 'Transit')}>
  {amount(day.transitDeduction)
    ? money(day.transitDeduction)
    : '—'}

  {mins(day.transitMinutes) && (
    <div className="text-muted small mt-1">
      {mins(day.transitMinutes)}
    </div>
  )}
</td>

{/* Gap / Break */}
<td data-label={t('payroll.gap', 'Gap')}>
  {amount(day.gapDeduction)
    ? money(day.gapDeduction)
    : '—'}

{mins(day.gapDeductionMinutes) && (
    <div className="text-muted small mt-1">
      {mins(day.gapDeductionMinutes)}
    </div>
  )}
</td>

                              <td data-label={t('payroll.notEmployed', 'Not employed')}>
                                {amount(day.notEmployedDeduction)
                                  ? money(day.notEmployedDeduction)
                                  : '—'}
                              </td>

                              <td className="text-danger fw-semibold" data-label={t('payroll.deductions', 'Total deductions')}>
                                {amount(day.totalDeduction)
                                  ? `-${money(day.totalDeduction)}`
                                  : '—'}
                              </td>

                              <td className="text-success" data-label={t('payroll.overtimePay', 'Overtime pay')}>
                                {amount(day.overtimeAmount) ? (
                                  <>
                                    <div className="fw-semibold">
                                      +{money(day.overtimeAmount)}
                                    </div>

                                    {overtimeEntries.map((item, index) => (
                                      <div
                                        key={`${day.date}-${index}`}
                                        className="text-muted small text-nowrap"
                                      >
                                        {String(item.type || 'Overtime').replace(/_/g, ' ')}
                                        {mins(item.minutes)
                                          ? ` · ${mins(item.minutes)}`
                                          : ''}
                                        {amount(item.multiplier) > 0
                                          ? ` · ×${item.multiplier}`
                                          : ''}
                                      </div>
                                    ))}
                                  </>
                                ) : '—'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>

                      <tfoot className="table-light fw-bold">
                        <tr>
                          <td colSpan={2}>
                            {t('payroll.total', 'Total')}
                          </td>

                          <td data-label={t('payroll.absence', 'Absence')}>{money(totals.absenceDeduction)}</td>
                          <td data-label={t('payroll.late', 'Late')}>{money(totals.lateDeduction)}</td>
                          <td data-label={t('payroll.earlyLeave', 'Early leave')}>{money(totals.earlyLeaveDeduction)}</td>
                          <td data-label={t('payroll.transit', 'Transit')}>{money(totals.transitDeduction)}</td>
                          <td data-label={t('payroll.gap', 'Gap')}>{money(totals.gapDeduction)}</td>
                          <td data-label={t('payroll.notEmployed', 'Not employed')}>{money(totals.notEmployedDeduction)}</td>

                          <td className="text-danger" data-label={t('payroll.deductions', 'Total deductions')}>
                            -{money(totals.deduction)}
                          </td>

                          <td className="text-success" data-label={t('payroll.overtimePay', 'Overtime pay')}>
                            +{money(totals.overtime)}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                )}

                {/* Monthly bonus - separate from daily amounts */}
                {hasMonthlyBonus && (
                  <div className="card border-0 bg-light mt-4">
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <h6 className="fw-bold mb-0">
                          <i className="fas fa-gift me-2 text-info" />
                          {t('payroll.monthlyBonus', 'Monthly bonuses')}
                        </h6>

                        <span className="text-success fw-bold">
                          +{money(monthlyBonus.total)}
                        </span>
                      </div>

                      {monthlyBonus.entries.map((item, index) => (
                        <div
                          key={`${item.type || 'bonus'}-${index}`}
                          className="d-flex justify-content-between align-items-center border-top py-2 small"
                        >
                          <span className="text-muted">
                            {String(item.type || 'Bonus').replace(/_/g, ' ')}
                            {item.policyName
                              ? ` · ${item.policyName}`
                              : ''}
                          </span>

                          <span className="text-success fw-semibold">
                            +{money(item.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                               {hasMonthlyAllowances && (
                  <div className="card border-0 bg-light mt-4">
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <h6 className="fw-bold mb-0">
                          <i className="fas fa-wallet me-2" style={{ color: '#0f766e' }} />
                          {t('payroll.allowances', 'Allowances')}
                        </h6>
                        <span className="text-success fw-bold">+{money(monthlyAllowances.total)}</span>
                      </div>
                      {monthlyAllowances.items.map((item, index) => (
                        <div key={`${item.code || 'al'}-${index}`}
                          className="d-flex justify-content-between align-items-center border-top py-2 small">
                          <span>
                            <span className="fw-semibold">{item.name}</span>
                            <span className="text-muted ms-2">{describeBasis(item, t)}</span>
                          </span>
                          <span className="text-success fw-semibold">+{money(item.amount)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

{monthlyStatutory?.total ? (
  <div className="card border-0 bg-light mt-4"><div className="card-body">
    <div className="d-flex justify-content-between mb-2">
      <h6 className="fw-bold mb-0">{t('payroll.statutory.title')}</h6>
      <span className="text-danger fw-bold">-{money(monthlyStatutory.total)}</span>
    </div>
    {[...monthlyStatutory.insurance,
      ...(monthlyStatutory.tax ? [{ name: t('payroll.statutory.title'), amount: monthlyStatutory.tax, isTax: true }] : []),
    ].map((i, index) => (
      <div key={index} className="d-flex justify-content-between border-top py-2 small">
        <span>{i.isTax ? <IncomeTaxLabel /> : i.name}</span>
        <span className="text-danger">-{money(i.amount)}</span>
      </div>
    ))}
  </div></div>
) : null}

              </>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}