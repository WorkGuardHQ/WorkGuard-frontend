// src/components/payroll/advances/useAdvanceHooks.js
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Translation helper scoped to `payroll.advance.*`.
 * The English default lives next to each call, so the UI works even before the
 * locale file is merged (add the Arabic keys from payroll.advance.ar.json).
 *
 *   const tr = useAdvanceT();
 *   tr('form.title', 'New salary advance')
 *   tr('toast.draftsUpdated', '{{count}} draft payroll(s) updated.', { count: 3 })
 */
export function useAdvanceT() {
  const { t } = useTranslation('Payroll');
  return useCallback(
    (key, defaultValue, options = {}) =>
      t(`payroll.advance.${key}`, { defaultValue, ...options }),
    [t]
  );
}

export function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}