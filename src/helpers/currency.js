export const CURRENCIES = typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('currency') : [];

export const currencyLabel = (code, locale = 'en') => {
  try { return `${code} — ${new Intl.DisplayNames([locale], { type: 'currency' }).of(code)}`; }
  catch { return code; }
};

// الكسور العشرية حسب العملة (KWD=3, JPY=0)، بدون جدول
export const formatMoney = (value, currency, locale = 'en') => {
  if (value == null || value === '') return '—';
  try { return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(value); }
  catch { return `${Number(value).toLocaleString()} ${currency || ''}`.trim(); }
};