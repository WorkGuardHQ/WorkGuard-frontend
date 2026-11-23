// src/components/payroll/advances/advanceUi.js
// Constants + pure helpers shared by the salary-advance screens.

export const ADVANCE_STATUS = {
  requested: { color: 'warning',   icon: 'fa-clock',            label: 'Pending review' },
  approved:  { color: 'info',      icon: 'fa-hourglass-half',   label: 'Awaiting disbursement' },
  disbursed: { color: 'primary',   icon: 'fa-hand-holding-usd', label: 'Disbursed' },
  completed: { color: 'success',   icon: 'fa-check-circle',     label: 'Completed' },
  cancelled: { color: 'secondary', icon: 'fa-ban',              label: 'Cancelled' },
  rejected:  { color: 'danger',    icon: 'fa-times-circle',     label: 'Rejected' },
};


export const INSTALLMENT_STATUS = {
  scheduled: { color: 'secondary', label: 'Scheduled' },
  deducted:  { color: 'success',   label: 'Deducted' },
  cancelled: { color: 'danger',    label: 'Cancelled' },
};

export const SETTLEMENT_METHODS = {
  written_off:      'Written off (waived)',
  repaid_cash:      'Repaid in cash',
  final_settlement: 'Settled in the final settlement',
};

export const DISBURSEMENT_METHODS = {
  cash:          'Cash',
  bank_transfer: 'Bank transfer',
  other:         'Other',
};

export const BROWSER_TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;

export const money = (value) => {
  const n = Number(value);
  return Number.isFinite(n)
    ? n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : '—';
};

// السلفة المطلوبة لسه ملهاش فترة → '—' بدل "undefined/undefined"
export const periodLabel = (year, month) =>
  year && month ? `${String(month).padStart(2, '0')}/${year}` : '—';

export const monthName = (month) =>
  new Date(2000, month - 1).toLocaleString('en', { month: 'long' });

export const apiError = (err, fallback) =>
  err?.response?.data?.message || fallback;

/** Next calendar month — the usual first deduction month. */
export const defaultStartPeriod = () => {
  const now = new Date();
  const idx = now.getFullYear() * 12 + now.getMonth() + 1;
  return { year: Math.floor(idx / 12), month: (idx % 12) + 1 };
};

/**
 * Mirrors the backend split (cents math, last installment absorbs the rounding),
 * so the preview always matches what will be stored.
 */
export function buildSchedulePreview(amount, count, startYear, startMonth) {
  const cents = Math.round(Number(amount) * 100);
  if (!Number.isFinite(cents) || cents <= 0) return [];
  if (!Number.isInteger(count) || count < 1) return [];

  const base = Math.floor(cents / count);

  return Array.from({ length: count }, (_, i) => {
    const idx = startYear * 12 + (startMonth - 1) + i;
    const value = i === count - 1 ? cents - base * (count - 1) : base;
    return {
      year: Math.floor(idx / 12),
      month: (idx % 12) + 1,
      amount: value / 100,
    };
  });
}