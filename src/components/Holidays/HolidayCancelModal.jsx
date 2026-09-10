import React, {
  useEffect,
  useMemo,
  useState,
} from 'react';

import { useTranslation } from 'react-i18next';

/* ============================================================
   DATE HELPERS
============================================================ */

function toDateInputValue(value) {
  if (!value) return '';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return date.toISOString().slice(0, 10);
}

function formatDisplayDate(value, locale) {
  if (!value) return '—';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/* ============================================================
   COMPONENT
============================================================ */

export default function HolidayCancelModal({
  show,
  target,
  mode = 'holiday',
  onClose,
  onConfirm,
  loading = false,
}) {
  const { t, i18n } =
    useTranslation();

  const [cancelFrom, setCancelFrom] =
    useState('');

  const isPlan =
    mode === 'plan';

  const isRTL =
    i18n.language === 'ar';

  const locale =
    isRTL
      ? 'ar-EG'
      : 'en-GB';

  /* ============================================================
     DEFAULT CANCEL DATE
  ============================================================ */

  useEffect(() => {
    if (!show || !target) {
      return;
    }

    const today =
      new Date()
        .toISOString()
        .slice(0, 10);

    if (isPlan) {
      setCancelFrom(today);
      return;
    }

    const startDate =
      toDateInputValue(
        target.startDate
      );

    setCancelFrom(
      startDate &&
      startDate > today
        ? startDate
        : today
    );
  }, [
    show,
    target,
    isPlan,
  ]);

  /* ============================================================
     MIN DATE
  ============================================================ */

  const minDate =
    useMemo(() => {
      return new Date()
        .toISOString()
        .slice(0, 10);
    }, [show]);

  /* ============================================================
     MAX DATE
  ============================================================ */

  const maxDate =
    useMemo(() => {
      if (isPlan) {
        return undefined;
      }

      return (
        toDateInputValue(
          target?.endDate
        ) || undefined
      );
    }, [
      target,
      isPlan,
    ]);

  /* ============================================================
     SUBMIT
  ============================================================ */

  const handleSubmit = () => {
    if (!cancelFrom) {
      return;
    }

    onConfirm(cancelFrom);
  };

  if (
    !show ||
    !target
  ) {
    return null;
  }

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
      dir={isRTL ? 'rtl' : 'ltr'}
      style={{
        backgroundColor:
          'rgba(15, 23, 42, 0.48)',
        zIndex: 1055,
      }}
    >
      <div
        className="modal-dialog modal-dialog-centered"
        role="document"
      >
        <div className="modal-content border-0 shadow-lg">

          {/* ==================================================
              HEADER
          ================================================== */}

          <div className="modal-header">
            <div>
              <h5 className="modal-title mb-1">

                <i
                  className="fas fa-calendar-xmark me-2"
                />

                {isPlan
                  ? t(
                      'holidays.cancelHolidayPlan'
                    )
                  : t(
                      'holidays.cancelHoliday'
                    )}
              </h5>

              <div
                className="text-muted"
                style={{
                  fontSize:
                    '0.85rem',
                }}
              >
                {t(
                  'holidays.cancelFromDescription'
                )}
              </div>
            </div>

            <button
              type="button"
              className="btn-close"
              onClick={onClose}
              disabled={loading}
              aria-label={t(
                'holidays.close'
              )}
            />
          </div>

          {/* ==================================================
              BODY
          ================================================== */}

          <div className="modal-body">

            {/* Holiday / Plan Summary */}
            <div
              className="rounded-3 border p-3 mb-3"
              style={{
                background:
                  '#f8fafc',
              }}
            >

              <div
                className="fw-semibold mb-1"
                style={{
                  color:
                    '#172554',
                }}
              >
                {target.name ||
                  t(
                    'holidays.holiday'
                  )}
              </div>

              <div
                className="text-muted"
                style={{
                  fontSize:
                    '0.88rem',
                }}
              >
                {formatDisplayDate(
                  target.startDate,
                  locale
                )}

                {' → '}

                {formatDisplayDate(
                  target.endDate,
                  locale
                )}
              </div>

              {/* Individual Holiday Timezone */}
              {!isPlan &&
                target.timezone && (
                  <div
                    className="mt-2"
                    style={{
                      fontSize:
                        '0.8rem',
                      color:
                        '#64748b',
                    }}
                  >
                    <i className="fas fa-globe me-1" />

                    {t(
                      'holidays.timezone'
                    )}

                    :{' '}

                    {target.timezone}
                  </div>
                )}

              {/* Plan Timezone Information */}
              {isPlan && (
                <div
                  className="mt-2"
                  style={{
                    fontSize:
                      '0.8rem',
                    color:
                      '#64748b',
                  }}
                >
                  <i className="fas fa-info-circle me-1" />

                  {t(
                    'holidays.planTimezoneNote'
                  )}
                </div>
              )}
            </div>

            {/* Cancel From */}
            <div className="hm-form-group">

              <label
                className="hm-form-label"
              >
                {t(
                  'holidays.cancelFrom'
                )}
              </label>

              <input
                type="date"
                className="hm-form-input"
                value={cancelFrom}
                min={minDate}
                max={maxDate}
                onChange={(e) =>
                  setCancelFrom(
                    e.target.value
                  )
                }
                disabled={loading}
              />

              <div
                className="text-muted mt-2"
                style={{
                  fontSize:
                    '0.78rem',
                  lineHeight: 1.5,
                }}
              >
                {t(
                  'holidays.cancelFromHelp'
                )}
              </div>
            </div>

            {/* Warning */}
            <div
              className="alert alert-warning mb-0 mt-3"
              style={{
                fontSize:
                  '0.82rem',
              }}
            >
              <i className="fas fa-triangle-exclamation me-2" />

              {t(
                'holidays.cancelPastWarning'
              )}
            </div>

          </div>

          {/* ==================================================
              FOOTER
          ================================================== */}

          <div className="modal-footer">

            <button
              type="button"
              className="hm-btn hm-btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              {t(
                'holidays.cancel'
              )}
            </button>

            <button
              type="button"
              className="hm-btn hm-btn-danger"
              onClick={handleSubmit}
              disabled={
                loading ||
                !cancelFrom
              }
            >
              {loading ? (
                <>
                  <i className="fas fa-spinner fa-spin me-2" />

                  {t(
                    'holidays.processing'
                  )}
                </>
              ) : (
                <>
                  <i className="fas fa-calendar-xmark me-2" />

                  {t(
                    'holidays.confirmCancellation'
                  )}
                </>
              )}
            </button>

          </div>

        </div>
      </div>
    </div>
  );
}