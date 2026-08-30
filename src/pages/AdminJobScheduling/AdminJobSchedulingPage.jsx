import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { useTranslation } from 'react-i18next';

import {
  getJobScheduling,
  updateJobScheduling,
} from '../../services/admin.api';

import Toast from '../../components/ui/Toast';

import { isGlobalAdmin as checkIsGlobalAdmin } from '../../helpers/auth';

import '../../style/adminJobScheduling.css';

/* =========================================================
   Constants
========================================================= */

const JOB_KEYS = [
  'dailyAttendanceSummary',
  'autoPayroll',
  'yearlyLeaveReset',
];

const CLOSE_ATTENDANCE_KEY = 'closeOpenAttendances';


const EMPTY_FORM = {
  dailyAttendanceSummary: '',
  autoPayroll: '',
  yearlyLeaveReset: '',

  closeOpenAttendances: {
    gracePeriodMinutes: '',
    warningMinutes: '',
  },
};

/* =========================================================
   Helpers
========================================================= */

/**
 * Frontend validation only.
 *
 * IMPORTANT:
 * The backend remains the source of truth.
 * This only prevents obviously invalid input
 * before sending the request.
 */
const normalizeHour = (value) => {
  if (
    value === null ||
    value === undefined ||
    value === ''
  ) {
    return '';
  }

  const hour = Number(value);

  if (
    !Number.isInteger(hour) ||
    hour < 0 ||
    hour > 23
  ) {
    return '';
  }

  return hour;
};



const normalizeMinutes = (value) => {
  if (
    value === null ||
    value === undefined ||
    value === ''
  ) {
    return '';
  }

  const minutes = Number(value);

  if (
    !Number.isInteger(minutes) ||
    minutes < 0
  ) {
    return '';
  }

  return minutes;
};

/**
 * Format an hour returned by the backend.
 *
 * The backend already decides the timezone.
 * We only present the returned hour.
 */
const formatHour = (hour) => {
  const normalized = normalizeHour(hour);

  if (normalized === '') {
    return '—';
  }

  return `${String(normalized).padStart(2, '0')}:00`;
};

/**
 * Extract a useful API error message.
 */
const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    'Unable to complete the request.'
  );
};

/**
 * Safely unwrap API response.
 */
const unwrapApiPayload = (response) => {
  return (
    response?.data?.data ??
    response?.data ??
    response
  );
};

/**
 * Build editable form ONLY from the persisted server state.
 *
 * customized = true
 *   → input contains storedHour
 *
 * customized = false
 *   → input remains empty
 *   → effectiveHour is shown as the server-side default
 *
 * This is important because:
 *
 * null !== "3"
 *
 * Sending 3 back would accidentally create
 * a tenant customization.
 */
const buildFormFromServer = (payload) => {
  const nextForm = {
    ...EMPTY_FORM,
  };

  for (const key of JOB_KEYS) {
    const job = payload?.jobs?.[key];

    if (!job) {
      continue;
    }

    nextForm[key] = job.customized
      ? normalizeHour(job.storedHour)
      : '';
  }


  const closeAttendance =
  payload?.jobs?.closeOpenAttendances;

if (closeAttendance) {
  nextForm.closeOpenAttendances = {
    gracePeriodMinutes:
      closeAttendance.customized
        ? normalizeMinutes(
            closeAttendance.storedGracePeriodMinutes
          )
        : '',

    warningMinutes:
      closeAttendance.customized
        ? normalizeMinutes(
            closeAttendance.storedWarningMinutes
          )
        : '',
  };
}
  return nextForm;
};

/**
 * Return a human-readable processing-period label.
 *
 * IMPORTANT:
 * No date calculation happens here.
 *
 * The actual date/value always comes from:
 * job.processingPeriod
 */
const getProcessingPeriodValue = (job) => {
  const period = job?.processingPeriod;

  if (!period?.type) {
    return null;
  }

  switch (period.type) {
    case 'PREVIOUS_BUSINESS_DAY':
      return period.date || null;

    case 'PREVIOUS_MONTH':
      return period.period || null;

    case 'CURRENT_YEAR':
      return period.year
        ? String(period.year)
        : null;

    default:
      return (
        period.date ||
        period.period ||
        (period.year
          ? String(period.year)
          : null)
      );
  }
};

/**
 * Translate the processing period type.
 *
 * This does NOT determine the business meaning.
 * The type comes directly from the backend.
 */
const getProcessingTypeTranslationKey = (type) => {
  switch (type) {
    case 'PREVIOUS_BUSINESS_DAY':
      return 'processing.previousBusinessDay';

    case 'PREVIOUS_MONTH':
      return 'processing.previousMonth';

    case 'CURRENT_YEAR':
      return 'processing.currentYear';

    default:
      return 'processing.period';
  }
};

/**
 * Translate schedule frequency.
 *
 * The actual frequency comes from the backend.
 */
const getFrequencyTranslationKey = (frequency) => {
  switch (frequency) {
    case 'daily':
      return 'frequency.daily';

    case 'monthly':
      return 'frequency.monthly';

    case 'yearly':
      return 'frequency.yearly';

    default:
      return 'frequency.other';
  }
};



/* =========================================================
   Component
========================================================= */

export default function JobSchedulingPage() {
  const { t } = useTranslation(
    'AdminJobScheduling'
  );

  /* -------------------------------------------------------
     Server state
  ------------------------------------------------------- */

  const [serverData, setServerData] =
    useState(null);

  const [form, setForm] =
    useState(EMPTY_FORM);

  /* -------------------------------------------------------
     Request state
  ------------------------------------------------------- */

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState('');

  /* -------------------------------------------------------
     Toast
  ------------------------------------------------------- */

 const [toast, setToast] = useState({
  show: false,
  message: '',
  type: 'success',
  onConfirm: null,
  confirmText: 'Confirm',
  cancelText: 'Cancel',
});

  const showToast = useCallback(
  (
    message,
    type = 'success',
    options = {}
  ) => {
    setToast({
      show: true,
      message,
      type,
      onConfirm: options.onConfirm || null,
      confirmText: options.confirmText || 'Confirm',
      cancelText: options.cancelText || 'Cancel',
    });
  },
  []
);

  const closeToast = useCallback(() => {
  setToast({
    show: false,
    message: '',
    type: 'success',
    onConfirm: null,
    confirmText: 'Confirm',
    cancelText: 'Cancel',
  });
}, []);

  /* =======================================================
     Load scheduling
  ======================================================= */

  const loadScheduling =
    useCallback(async () => {
      try {
        setLoading(true);
        setError('');

        const response =
          await getJobScheduling();

        const payload =
          unwrapApiPayload(response);

        /*
         * Backend = Source of Truth
         */
        setServerData(payload);

        /*
         * Form is built ONLY from persisted
         * server customization.
         */
        setForm(
          buildFormFromServer(payload)
        );
      } catch (err) {
        console.error(
          '[JobSchedulingPage] Failed to load scheduling:',
          err
        );

        const message =
          getErrorMessage(err);

        setError(message);

        showToast(
          message,
          'error'
        );
      } finally {
        setLoading(false);
      }
    }, [showToast]);

  useEffect(() => {
    loadScheduling();
  }, [loadScheduling]);

  /* =======================================================
     Derived server state
  ======================================================= */

  const tenant =
    serverData?.tenant || {};

  const jobs =
    serverData?.jobs || {};

  const tenantName =
    tenant.companyName ||
    tenant.name ||
    '—';

  const tenantTimezone =
    tenant.timezone ||
    'UTC';

  /*
   * UI permission:
   *
   * Global Admin + backend canModify
   *
   * Backend remains the real security boundary.
   */
  const isGlobalAdmin =
    checkIsGlobalAdmin() &&
    serverData?.permissions?.canModify === true;

  const isReadOnly =
    !isGlobalAdmin;

  /* =======================================================
     Change detection
  ======================================================= */

 const hasChanges = useMemo(() => {
  const jobChanges = JOB_KEYS.some((key) => {
    const job = jobs?.[key];

    if (!job) {
      return false;
    }

    const currentValue = normalizeHour(form[key]);

    const serverValue = job.customized
      ? normalizeHour(job.storedHour)
      : '';

    return currentValue !== serverValue;
  });

  const closeAttendance = jobs?.[CLOSE_ATTENDANCE_KEY];

  const closeAttendanceChanges = closeAttendance
    ? (
        normalizeMinutes(
          form.closeOpenAttendances.gracePeriodMinutes
        ) !== (
          closeAttendance.customized
            ? normalizeMinutes(
                closeAttendance.storedGracePeriodMinutes
              )
            : ''
        )
        ||
        normalizeMinutes(
          form.closeOpenAttendances.warningMinutes
        ) !== (
          closeAttendance.customized
            ? normalizeMinutes(
                closeAttendance.storedWarningMinutes
              )
            : ''
        )
      )
    : false;

  return jobChanges || closeAttendanceChanges;
}, [form, jobs]);

  /* =======================================================
     Validation
  ======================================================= */

  const validateForm =
    useCallback(() => {
      for (const key of JOB_KEYS) {
        const value = form[key];

        /*
         * Empty means:
         *
         * Restore server-side Production Default.
         */
        if (
          value === '' ||
          value === null ||
          value === undefined
        ) {
          continue;
        }

        const hour =
          Number(value);

        if (
          !Number.isInteger(hour) ||
          hour < 0 ||
          hour > 23
        ) {
          return t(
            'validation.invalidHour',
            'Each job hour must be between 0 and 23.'
          );
        }
      }
const gracePeriod =
  normalizeMinutes(
    form.closeOpenAttendances.gracePeriodMinutes
  );

const warningMinutes =
  normalizeMinutes(
    form.closeOpenAttendances.warningMinutes
  );

if (
  gracePeriod !== '' &&
  gracePeriod < 0
) {
  return t(
    'validation.invalidMinutes',
    'Minutes must be zero or greater.'
  );
}

if (
  warningMinutes !== '' &&
  warningMinutes < 0
) {
  return t(
    'validation.invalidMinutes',
    'Minutes must be zero or greater.'
  );
}

if (
  gracePeriod !== '' &&
  warningMinutes !== '' &&
  warningMinutes > gracePeriod
) {
  return t(
    'validation.invalidWarningMinutes',
    'Warning time cannot be greater than the grace period.'
  );
}
      return null;
    }, [form, t]);

  /* =======================================================
     Change handler
  ======================================================= */
const handleChange = (key, value) => {
  if (isReadOnly || saving) {
    return;
  }

  // ---------------------------------------------
  // Attendance invalidation settings
  // ---------------------------------------------
  if (key === CLOSE_ATTENDANCE_KEY) {
    setForm((previous) => ({
      ...previous,
      closeOpenAttendances: {
        ...previous.closeOpenAttendances,
        ...value,
      },
    }));

    return;
  }

  // ---------------------------------------------
  // Job schedule hours
  // ---------------------------------------------

  // Empty input = remove customization.
  if (value === '') {
    setForm((previous) => ({
      ...previous,
      [key]: '',
    }));

    return;
  }

  // Only numeric characters for hours.
  if (!/^\d{0,2}$/.test(value)) {
    return;
  }

  const hour = Number(value);

  if (hour > 23) {
    return;
  }

  setForm((previous) => ({
    ...previous,
    [key]: value,
  }));
};

  /* =======================================================
     Save
  ======================================================= */

  const executeSave = async () => {
  try {
    setSaving(true);

    const payload = {};

    for (const key of JOB_KEYS) {
      const value = form[key];

      payload[key] = {
        hour:
          value === '' ||
          value === null ||
          value === undefined
            ? null
            : Number(value),
      };
    }


    payload.closeOpenAttendances = {
  gracePeriodMinutes:
    form.closeOpenAttendances.gracePeriodMinutes === '' ||
    form.closeOpenAttendances.gracePeriodMinutes === null ||
    form.closeOpenAttendances.gracePeriodMinutes === undefined
      ? null
      : Number(
          form.closeOpenAttendances.gracePeriodMinutes
        ),

  warningMinutes:
    form.closeOpenAttendances.warningMinutes === '' ||
    form.closeOpenAttendances.warningMinutes === null ||
    form.closeOpenAttendances.warningMinutes === undefined
      ? null
      : Number(
          form.closeOpenAttendances.warningMinutes
        ),
};


    const response = await updateJobScheduling(payload);

    const updated = unwrapApiPayload(response);

    setServerData(updated);

    setForm(buildFormFromServer(updated));

    showToast(
      t(
        'messages.saved',
        'Job scheduling updated successfully.'
      ),
      'success'
    );
  } catch (err) {
    console.error(
      '[JobSchedulingPage] Failed to update scheduling:',
      err
    );

    showToast(
      getErrorMessage(err),
      'error'
    );
  } finally {
    setSaving(false);
  }
};

//   const handleSave = async () => {
//     if (
//       isReadOnly ||
//       saving
//     ) {
//       return;
//     }

//     const validationError =
//       validateForm();

//     if (validationError) {
//       showToast(
//         validationError,
//         'error'
//       );

//       return;
//     }

//     if (!hasChanges) {
//       showToast(
//         t(
//           'messages.noChanges',
//           'No changes to save.'
//         ),
//         'warning'
//       );

//       return;
//     }

//     const confirmed =
//       window.confirm(
//         t(
//           'confirm.save',
//           'Are you sure you want to update the automated job schedule?'
//         )
//       );

//     if (!confirmed) {
//       return;
//     }

//     try {
//       setSaving(true);

//       /*
//        * IMPORTANT:
//        *
//        * We send ONLY the user's selected hour.
//        *
//        * We DO NOT send:
//        * - timezone
//        * - nextRun
//        * - processingPeriod
//        * - frequency
//        * - scheduleType
//        *
//        * The backend owns all of those decisions.
//        */
//       const payload = {};

//       for (const key of JOB_KEYS) {
//         const value =
//           form[key];

//         payload[key] = {
//           hour:
//             value === '' ||
//             value === null ||
//             value === undefined
//               ? null
//               : Number(value),
//         };
//       }

//       const response =
//         await updateJobScheduling(
//           payload
//         );

//       /*
//        * The PATCH response is now the
//        * new server source of truth.
//        */
//       const updated =
//         unwrapApiPayload(response);

//       setServerData(
//         updated
//       );

//       setForm(
//         buildFormFromServer(
//           updated
//         )
//       );

//       showToast(
//         t(
//           'messages.saved',
//           'Job scheduling updated successfully.'
//         ),
//         'success'
//       );
//     } catch (err) {
//       console.error(
//         '[JobSchedulingPage] Failed to update scheduling:',
//         err
//       );

//       showToast(
//         getErrorMessage(err),
//         'error'
//       );
//     } finally {
//       setSaving(false);
//     }
//   };
const handleSave = () => {
  if (isReadOnly || saving) {
    return;
  }

  const validationError = validateForm();

  if (validationError) {
    showToast(
      validationError,
      'error'
    );

    return;
  }

  if (!hasChanges) {
    showToast(
      t(
        'messages.noChanges',
        'No changes to save.'
      ),
      'warning'
    );

    return;
  }

  showToast(
    t(
      'confirm.save',
      'Are you sure you want to update the automated job schedule?'
    ),
    'warning',
    {
      confirmText: t(
        'actions.confirm',
        'Confirm'
      ),
      cancelText: t(
        'actions.cancel',
        'Cancel'
      ),
      onConfirm: executeSave,
    }
  );
};
  /* =======================================================
     Restore Production Defaults
  ======================================================= */

  const executeRestoreDefaults = async () => {
  try {
    setSaving(true);

    const payload = {};

    for (const key of JOB_KEYS) {
      payload[key] = {
        hour: null,
      };
    }


    payload.closeOpenAttendances = {
  gracePeriodMinutes: null,
  warningMinutes: null,
};
    const response =
      await updateJobScheduling(payload);

    const updated =
      unwrapApiPayload(response);

    setServerData(updated);

    setForm(
      buildFormFromServer(updated)
    );

    showToast(
      t(
        'messages.restored',
        'Production Default schedule restored successfully.'
      ),
      'success'
    );

  } catch (err) {
    console.error(
      '[JobSchedulingPage] Failed to restore defaults:',
      err
    );

    showToast(
      getErrorMessage(err),
      'error'
    );

  } finally {
    setSaving(false);
  }
};



 const handleRestoreDefaults = () => {
  if (isReadOnly || saving) {
    return;
  }

  showToast(
    t(
      'confirm.restore',
      'Restore all automated jobs to the Production Default schedule?'
    ),
    'warning',
    {
      confirmText: t(
        'actions.restore',
        'Restore Defaults'
      ),
      cancelText: t(
        'actions.cancel',
        'Cancel'
      ),
      onConfirm: executeRestoreDefaults,
    }
  );
};

  /* =======================================================
     Loading
  ======================================================= */

  if (loading) {
    return (
      <div className="admin-job-scheduling-page">
        <div className="admin-job-scheduling-container">
          <div className="job-scheduling-loading">
            <div
              className="spinner-border"
              role="status"
            >
              <span className="visually-hidden">
                {t(
                  'loading',
                  'Loading job scheduling...'
                )}
              </span>
            </div>

            <p>
              {t(
                'loading',
                'Loading job scheduling...'
              )}
            </p>
          </div>
        </div>
      </div>
    );
  }

  /* =======================================================
     Render
  ======================================================= */

  return (
    <div className="admin-job-scheduling-page">
      <div className="admin-job-scheduling-container">

        {/* =================================================
            Header
        ================================================= */}

        <div className="job-scheduling-header">

          <div className="job-scheduling-header-content">

            <div className="job-scheduling-header-icon">
              <i className="fas fa-clock" />
            </div>

            <div>
              <h1>
                {t(
                  'title',
                  'Automated Job Scheduling'
                )}
              </h1>

              <p>
                {t(
                  'subtitle',
                  'Configure when WorkGuard automated background jobs run for this company.'
                )}
              </p>
            </div>

          </div>

          <div
            className={`job-scheduling-permission-badge ${
              isGlobalAdmin
                ? 'is-global'
                : 'is-readonly'
            }`}
          >
            <i
              className={`fas ${
                isGlobalAdmin
                  ? 'fa-shield-alt'
                  : 'fa-eye'
              }`}
            />

            {isGlobalAdmin
              ? t(
                  'permissions.globalAdmin',
                  'Global Admin'
                )
              : t(
                  'permissions.readOnly',
                  'View Only'
                )}
          </div>

        </div>

        {/* =================================================
            Error
        ================================================= */}

        {error && (
          <div className="job-scheduling-alert error">

            <i className="fas fa-exclamation-circle" />

            <div className="flex-grow-1">

              <strong>
                {t(
                  'errors.title',
                  'Unable to load scheduling'
                )}
              </strong>

              <div>
                {error}
              </div>

            </div>

            <button
              type="button"
              className="btn btn-sm btn-outline-danger"
              onClick={loadScheduling}
              disabled={loading}
            >
              {t(
                'actions.retry',
                'Retry'
              )}
            </button>

          </div>
        )}

        {/* =================================================
            Tenant Context
        ================================================= */}

        <div className="tenant-context-card">

          <div className="tenant-context-main">

            <div className="tenant-context-icon">
              <i className="fas fa-building" />
            </div>

            <div>
              <span className="tenant-context-label">
                {t(
                  'tenant.company',
                  'Company'
                )}
              </span>

              <strong>
                {tenantName}
              </strong>
            </div>

          </div>

          <div className="tenant-context-timezone">

            <div className="timezone-icon">
              <i className="fas fa-globe" />
            </div>

            <div>
              <span className="tenant-context-label">
                {t(
                  'tenant.timezone',
                  'Tenant Timezone'
                )}
              </span>

              <strong>
                {tenantTimezone}
              </strong>

              <small>
                {t(
                  'tenant.timezoneHelp',
                  'Custom schedules are interpreted in this timezone.'
                )}
              </small>
            </div>

          </div>

        </div>

        {/* =================================================
            Backend Authority Notice
        ================================================= */}

        <div className="job-scheduling-alert info">

          <i className="fas fa-server" />

          <div>

            <strong>
              {t(
                'notices.serverAuthorityTitle',
                'Server-controlled scheduling'
              )}
            </strong>

            <p>
              {t(
                'notices.serverAuthorityBody',
                'The server determines the effective execution time, timezone, next run, and processing period. This page only displays the values returned by the server and allows Global Admins to change the configured hour.'
              )}
            </p>

          </div>

        </div>

        {/* =================================================
            Jobs
        ================================================= */}

        <div className="job-scheduling-section">

          <div className="section-heading">

            <div>
              <h2>
                {t(
                  'section.jobs',
                  'Automated Jobs'
                )}
              </h2>

              <p>
                {t(
                  'section.jobsDescription',
                  'Review when each automated process will run and exactly which period it will process.'
                )}
              </p>
            </div>

          </div>

          <div className="job-scheduling-grid">

            {JOB_KEYS.map((key) => {
              const job =
                jobs?.[key];

              if (!job) {
                return null;
              }

              const customized =
                job.customized === true;

              const effectiveHour =
                normalizeHour(
                  job.effectiveHour
                );

              const storedHour =
                normalizeHour(
                  job.storedHour
                );

              const nextRun =
                job.nextRun || null;

              const processingPeriod =
                job.processingPeriod || null;

              const processingValue =
                getProcessingPeriodValue(
                  job
                );

              const processingTypeKey =
                getProcessingTypeTranslationKey(
                  processingPeriod?.type
                );

              const frequencyKey =
                getFrequencyTranslationKey(
                  job.frequency
                );

              /*
               * IMPORTANT:
               *
               * Everything below is displayed
               * directly from the backend.
               *
               * No frontend scheduling calculation.
               */

              return (
                <div
                  key={key}
                  className={`job-card ${
                    customized
                      ? 'is-customized'
                      : 'is-legacy'
                  }`}
                >

                  {/* ---------------------------------------
                      Card Header
                  --------------------------------------- */}

                  <div className="job-card-header">

                    <div className="job-card-title">

                      <div className="job-card-icon">
                        <i
                          className={`fas ${
                            key === 'autoPayroll'
                              ? 'fa-money-bill-wave'
                              : key === 'yearlyLeaveReset'
                              ? 'fa-calendar-check'
                              : 'fa-user-clock'
                          }`}
                        />
                      </div>

                      <div>

                        <h3>
                          {t(
                            `jobs.${key}.title`,
                            key
                          )}
                        </h3>

                        <p>
                          {t(
                            `jobs.${key}.description`,
                            ''
                          )}
                        </p>

                      </div>

                    </div>

                    <span
                      className={`job-mode-badge ${
                        customized
                          ? 'custom'
                          : 'legacy'
                      }`}
                    >
                      <i
                        className={`fas ${
                          customized
                            ? 'fa-sliders-h'
                            : 'fa-server'
                        }`}
                      />

                      {customized
                        ? t(
                            'status.custom',
                            'Custom'
                          )
                        : t(
                            'status.productionDefault',
                            'Production Default'
                          )}
                    </span>

                  </div>

                  {/* ---------------------------------------
                      Effective Schedule
                  --------------------------------------- */}

                  <div className="job-current-schedule">

                    <div className="schedule-stat">

                      <span>
                        {t(
                          'fields.effectiveTime',
                          'Effective Time'
                        )}
                      </span>

                      <strong>
                        {formatHour(
                          effectiveHour
                        )}
                      </strong>

                      <small>
                        {job.timezone ||
                          'UTC'}
                      </small>

                    </div>

                    <div className="schedule-stat">

                      <span>
                        {t(
                          'fields.frequency',
                          'Frequency'
                        )}
                      </span>

                      <strong>
                        {t(
                          frequencyKey,
                          job.frequency || '—'
                        )}
                      </strong>

                      <small>
                        {job.scheduleType ||
                          '—'}
                      </small>

                    </div>

                    <div className="schedule-stat next-run-stat">

                      <span>
                        {t(
                          'fields.nextRun',
                          'Next Run'
                        )}
                      </span>

                      <strong>
                        {nextRun?.date ||
                          '—'}
                      </strong>

                      <small>
                        {nextRun?.time ||
                          formatHour(
                            nextRun?.hour
                          )}
                        {' · '}
                        {nextRun?.timezone ||
                          job.timezone ||
                          'UTC'}
                      </small>

                    </div>

                  </div>

                 {/* ---------------------------------------
    Next Execution
--------------------------------------- */}

{nextRun && (
  <div className="job-info-row">

    <div className="job-info-icon next-run">
      <i className="fas fa-calendar-alt" />
    </div>

    <div className="job-info-content">

      <span className="job-info-label">
        {t(
          'fields.nextExecution',
          'Next execution'
        )}
      </span>

      <strong className="job-info-value">
        {nextRun.date || '—'}
        {' · '}
        {nextRun.time ||
          formatHour(nextRun.hour)}
      </strong>

      <small className="job-info-meta">
        {nextRun.timezone ||
          job.timezone ||
          'UTC'}
      </small>

    </div>

  </div>
)}
                  {/* ---------------------------------------
                      Processing Period
                  --------------------------------------- */}

                {/* ---------------------------------------
    Processing Period
--------------------------------------- */}

{processingPeriod && (
  <div className="job-info-row">

    <div className="job-info-icon processing">
      <i className="fas fa-layer-group" />
    </div>

    <div className="job-info-content">

      <span className="job-info-label">
        {t(
          'fields.processingPeriod',
          'Processing period'
        )}
      </span>

      <strong className="job-info-value">
        {t(
          processingTypeKey,
          processingPeriod.type
        )}
      </strong>

      {processingValue && (
        <small className="job-info-meta">
          {processingValue}
        </small>
      )}

    </div>

  </div>
)}
                  {/* ---------------------------------------
                      Mode Description
                  --------------------------------------- */}

                  <div className="job-mode-description">

                    {customized ? (
                      <>
                        <i className="fas fa-sliders-h" />

                        <span>
                          {t(
                            'status.customDescription',
                            'This job is using a tenant-specific schedule.'
                          )}

                          {storedHour !== '' && (
                            <>
                              {' '}
                              {t(
                                'status.storedHour',
                                'Configured hour'
                              )}
                              {': '}
                              <strong>
                                {formatHour(
                                  storedHour
                                )}
                              </strong>
                            </>
                          )}
                        </span>
                      </>
                    ) : (
                      <>
                        <i className="fas fa-server" />

                        <span>
                          {t(
                            'status.productionDescription',
                            'No tenant-specific schedule is configured. The server-side Production Default remains active.'
                          )}

                          {' '}

                          <strong>
                            {formatHour(
                              job.legacyHour
                            )}
                          </strong>

                          {' · '}

                          {job.timezone ||
                            'UTC'}
                        </span>
                      </>
                    )}

                  </div>

                  {/* ---------------------------------------
                      Editor
                  --------------------------------------- */}

                  <div className="job-editor">

                    <label
                      htmlFor={`job-${key}`}
                    >
                      {t(
                        'fields.scheduleHour',
                        'Custom Schedule Hour'
                      )}
                    </label>

                    <div className="job-input-row">

                      <div className="job-hour-input-wrapper">

                        <input
                          id={`job-${key}`}
                          type="number"
                          min="0"
                          max="23"
                          step="1"
                          inputMode="numeric"
                          value={
                            form[key]
                          }
                          disabled={
                            isReadOnly ||
                            saving
                          }
                          onChange={(event) =>
                            handleChange(
                              key,
                              event.target.value
                            )
                          }
                          placeholder={
                            !customized
                              ? String(
                                  effectiveHour ??
                                    ''
                                )
                              : ''
                          }
                          className="form-control"
                          aria-describedby={`job-help-${key}`}
                        />

                        <span>
                          :00
                        </span>

                      </div>

                      <div className="job-local-preview">

                        <strong>
                          {form[key] !== ''
                            ? formatHour(
                                Number(
                                  form[key]
                                )
                              )
                            : formatHour(
                                effectiveHour
                              )}
                        </strong>

                        <small>
                          {form[key] !== ''
                            ? tenantTimezone
                            : t(
                                'fields.productionDefault',
                                'Server Default'
                              )}
                        </small>

                      </div>

                    </div>

                    <small
                      id={`job-help-${key}`}
                      className="job-input-help"
                    >
                      {t(
                        'fields.hourHelp',
                        'Enter a whole hour from 0 to 23. Minutes are fixed at :00.'
                      )}
                    </small>

                  </div>

                  {/* ---------------------------------------
                      Custom Warning
                  --------------------------------------- */}

                  {customized && (
                    <div className="job-warning">

                      <i className="fas fa-exclamation-triangle" />

                      <span>
                        {t(
                          'warnings.custom',
                          'Changing this value changes when the automated job becomes due for this company.'
                        )}
                      </span>

                    </div>
                  )}

                  {/* ---------------------------------------
                      Production Default Note
                  --------------------------------------- */}

                  {!customized && (
                    <div className="job-default-note">

                      <i className="fas fa-server" />

                      <span>
                        {t(
                          'warnings.productionDefault',
                          'No custom hour is configured. The server-side Production Default remains active.'
                        )}
                      </span>

                    </div>
                  )}

                </div>
              );
            })}

          </div>

{/* =================================================
    Attendance Invalidation
================================================= */}

{jobs?.closeOpenAttendances && (
  <div className="attendance-invalidation-card">

    <div className="job-card-header">

      <div className="job-card-title">

        <div className="job-card-icon">
          <i className="fas fa-user-clock" />
        </div>

        <div>
          <h3>
            {t(
              'jobs.closeOpenAttendances.title',
              'Automatic Attendance Invalidation'
            )}
          </h3>

          <p>
            {t(
              'jobs.closeOpenAttendances.description',
              'Automatically invalidates open attendance records after the configured grace period.'
            )}
          </p>
        </div>

      </div>

      <span
        className={`job-mode-badge ${
          jobs.closeOpenAttendances.customized
            ? 'custom'
            : 'legacy'
        }`}
      >
        <i
          className={`fas ${
            jobs.closeOpenAttendances.customized
              ? 'fa-sliders-h'
              : 'fa-server'
          }`}
        />

        {jobs.closeOpenAttendances.customized
          ? t(
              'status.custom',
              'Custom'
            )
          : t(
              'status.productionDefault',
              'Production Default'
            )}
      </span>

    </div>

    {/* Settings */}

    <div className="attendance-invalidation-settings">

      {/* Grace Period */}

      <div className="job-editor">

        <label htmlFor="attendance-grace-period">
          {t(
            'attendanceInvalidation.fields.gracePeriod',
            'Grace Period'
          )}
        </label>

        <input
          id="attendance-grace-period"
          type="number"
          min="0"
          step="1"
          inputMode="numeric"
          value={
            form.closeOpenAttendances.gracePeriodMinutes
          }
          disabled={isReadOnly || saving}
          onChange={(event) =>
            handleChange(
              CLOSE_ATTENDANCE_KEY,
              {
                gracePeriodMinutes:
                  event.target.value,
              }
            )
          }
          placeholder={
            !jobs.closeOpenAttendances.customized
              ? String(
                  jobs.closeOpenAttendances
                    .effectiveGracePeriodMinutes ?? ''
                )
              : ''
          }
          className="form-control"
        />

        <small className="job-input-help">
          {t(
            'attendanceInvalidation.help.gracePeriod',
            'Time allowed after the expected checkout before an open attendance record is automatically invalidated.'
          )}
        </small>

      </div>


      {/* Warning */}

      <div className="job-editor">

        <label htmlFor="attendance-warning-minutes">
          {t(
            'attendanceInvalidation.fields.warningBeforeInvalidation',
            'Warning Before Invalidation'
          )}
        </label>

        <input
          id="attendance-warning-minutes"
          type="number"
          min="0"
          step="1"
          inputMode="numeric"
          value={
            form.closeOpenAttendances.warningMinutes
          }
          disabled={isReadOnly || saving}
          onChange={(event) =>
            handleChange(
              CLOSE_ATTENDANCE_KEY,
              {
                warningMinutes:
                  event.target.value,
              }
            )
          }
          placeholder={
            !jobs.closeOpenAttendances.customized
              ? String(
                  jobs.closeOpenAttendances
                    .effectiveWarningMinutes ?? ''
                )
              : ''
          }
          className="form-control"
        />

        <small className="job-input-help">
          {t(
            'attendanceInvalidation.help.warningMinutes',
            'How long before automatic invalidation the employee receives a warning.'
          )}
        </small>

      </div>

    </div>


    {/* Configuration Guidance */}

    <div className="job-warning">

      <i className="fas fa-exclamation-triangle" />

      <div>

        <strong>
          {t(
            'attendanceInvalidation.notice.title',
            'Configuration Guidance'
          )}
        </strong>

        <p>
          {t(
            'attendanceInvalidation.notice.body',
            'Consider the maximum expected overtime when setting the grace period. A grace period that is too short may invalidate an open attendance record before the employee has a reasonable opportunity to check out.'
          )}
        </p>

      </div>

    </div>

  </div>
)}
        </div>

        {/* =================================================
            Read Only Notice
        ================================================= */}

        {isReadOnly && (
          <div className="job-scheduling-alert warning">

            <i className="fas fa-lock" />

            <div>

              <strong>
                {t(
                  'readonly.title',
                  'View-only access'
                )}
              </strong>

              <p>
                {t(
                  'readonly.body',
                  'Branch Admins can view job schedules and execution information, but only Global Admins can make changes.'
                )}
              </p>

            </div>

          </div>
        )}

        {/* =================================================
            Global Admin Warning
        ================================================= */}

        {isGlobalAdmin && (
          <div className="job-scheduling-alert warning">

            <i className="fas fa-exclamation-triangle" />

            <div>

              <strong>
                {t(
                  'notices.adminTitle',
                  'Before changing a schedule'
                )}
              </strong>

              <p>
                {t(
                  'notices.adminBody',
                  'Only change the execution hour if you want to customize this company schedule. The server will determine the resulting next run, timezone interpretation, and processing period.'
                )}
              </p>

            </div>

          </div>
        )}

        {/* =================================================
            Actions
        ================================================= */}

        {isGlobalAdmin && (
          <div className="job-scheduling-actions">

            <button
              type="button"
              className="btn btn-outline-secondary"
             disabled={saving}
              onClick={
                handleRestoreDefaults
              }
            >
              <i className="fas fa-undo me-2" />

              {t(
                'actions.restore',
                'Restore Production Defaults'
              )}
            </button>

            <button
              type="button"
              className="btn btn-primary"
              disabled={
                saving ||
                !hasChanges
              }
              onClick={
                handleSave
              }
            >

              {saving ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    role="status"
                    aria-hidden="true"
                  />

                  {t(
                    'actions.saving',
                    'Saving...'
                  )}
                </>
              ) : (
                <>
                  <i className="fas fa-save me-2" />

                  {t(
                    'actions.save',
                    'Save Changes'
                  )}
                </>
              )}

            </button>

          </div>
        )}

      </div>

      {/* ===================================================
          Toast
      =================================================== */}

      <Toast
  show={toast.show}
  message={toast.message}
  type={toast.type}
  onClose={closeToast}
  onConfirm={toast.onConfirm}
  confirmText={toast.confirmText}
  cancelText={toast.cancelText}
/>

    </div>
  );
}