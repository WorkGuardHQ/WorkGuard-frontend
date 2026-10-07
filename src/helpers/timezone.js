// helpers/timezone.js

//timezone validation
const isValidTimezone = (tz) => {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
};

export const formatDisplayTime = (date, timezone = 'UTC') => {
  if (!date) return '—';

  const tz = isValidTimezone(timezone) ? timezone : 'UTC';

  try {
    const formatted = new Intl.DateTimeFormat('en-GB', {
      timeZone: tz,
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(date));

    return `${formatted} (${tz})`;
  } catch {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'UTC',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(date)) + ' (UTC)';
  }
};


/**
 * عرض التاريخ بطريقة آمنة
 */

export const formatDisplayDate = (date, timezone = 'UTC', options = {}) => {
  if (!date) return '—';

  const tz = isValidTimezone(timezone) ? timezone : 'UTC';

  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: tz,
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      ...options,
    }).format(new Date(date));
  } catch {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'UTC',
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      ...options,
    }).format(new Date(date));
  }
};



//attendance policy (user ->worktimezon, branch->branch tz,role/global->tanent tz)
export const getPolicyTimezone = (form, branches, tenantTZ) => {
  if (form.scope === 'branch') {
    const branch = branches.find(b => b._id === form.branch);
    return branch?.timezone || tenantTZ;
  }

  if (form.scope === 'user') {
    return form.userTimezone || tenantTZ;
  }

  return tenantTZ;
};


// للتواريخ اللي جاية YYYY-MM-DD (تاريخ تقويمي بدون وقت)
export const formatCalendarDate = (isoDate, options = {}) => {
  if (!isoDate) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    ...options,
  }).format(new Date(isoDate));
};

