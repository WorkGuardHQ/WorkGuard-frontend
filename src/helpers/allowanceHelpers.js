// src/helpers/allowanceHelpers.js
// الشهور في نظام البدلات = رقم YYYYMM (مثلاً 202611) — مفيش timezone ولا Date objects.

export const currentYM = () => {
  const d = new Date();
  return d.getFullYear() * 100 + (d.getMonth() + 1);
};

export const splitYM = (ym) => ({ year: Math.floor(ym / 100), month: ym % 100 });

export const prevYM = (ym) => {
  const { year, month } = splitYM(ym);
  return month === 1 ? (year - 1) * 100 + 12 : ym - 1;
};

export const formatYM = (ym) => {
  if (!ym) return '—';
  const { year, month } = splitYM(ym);
  return `${new Date(2000, month - 1).toLocaleString('en', { month: 'short' })} ${year}`;
};

export const fmtMoney = (n) =>
  n == null ? '—' : Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// قيمة البدل بشكل مقروء حسب الطريقة
export const describeValue = (calcMethod, value, perDayLabel = '/ day') => {
  if (calcMethod === 'percent_of_base') return `${Number(value)}%`;
  if (calcMethod === 'per_day') return `${fmtMoney(value)} ${perDayLabel}`;
  return fmtMoney(value);
};

// بيوحّد شكل سطر البدل: الأدمن (inputs.*) والموظف (حقول مسطّحة)
export const normalizeLine = (l = {}) => ({
  factor:     l.inputs?.factor     ?? l.prorationFactor ?? 1,
  days:       l.inputs?.days       ?? l.days ?? null,
  unpaidDays: l.inputs?.unpaidDays ?? l.unpaidDays ?? 0,
  fullAmount: l.inputs?.fullAmount ?? l.fullAmount ?? l.amount ?? 0,
});

// "إزاي اتحسب" — سطر واحد مفهوم
export const describeBasis = (line, t) => {
  const { factor, days, unpaidDays } = normalizeLine(line);
  if (line.calcMethod === 'per_day') {
    return t('allowance.basis.days', { defaultValue: '{{count}} working day(s)', count: days ?? 0 });
  }
  const parts = [
    factor < 1
      ? t('allowance.basis.prorated', { defaultValue: 'Prorated {{pct}}%', pct: Math.round(factor * 100) })
      : t('allowance.basis.fullMonth', 'Full month'),
  ];
  if (unpaidDays > 0) {
    parts.push(t('allowance.basis.unpaid', { defaultValue: '− {{count}} unpaid/absent day(s)', count: unpaidDays }));
  }
  return parts.join(' · ');
};

export const apiError = (err, fallback) => ({
  code:    err?.response?.data?.code || null,
  message: err?.response?.data?.message || fallback,
});