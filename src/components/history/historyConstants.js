export const FIELDS = [
  'salary','currency', 'birthDate', 'name', 'email', 'role', 'phone', 'address',
  'branches', 'departments', 
  //'manager',
   'managedDepartment',
  'workStartTime', 'workEndTime', 'workingDaysNames', 'workingHoursPerDay',
  'requiredWorkingDays', 'isNightShift', 'workTimezone', 'allowedTransitMinutes',
  'isFullyRemote',
   //'allowRemoteAbsence',
    'workforceParticipation',
    'employeeCode', 'payrollBranch', 'paymentMethod', 'bankAccount','nationalId',
];

export const DEPARTMENT_FIELDS = ['manager'];

export  const SOURCE_COLOR = { admin: 'primary', bulk_import: 'info', system: 'secondary' };
