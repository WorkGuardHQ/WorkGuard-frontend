// src/components/payroll/allowances/allowanceUi.js
// ثوابت الواجهة. كل عنصر فيه key/def عشان الترجمة (react-i18next، namespace: Payroll).

export const SCOPE_OPTIONS = [
  { value: 'global',     key: 'allowance.scope.global',     def: 'Company-wide', color: 'primary',   icon: 'fa-globe' },
  { value: 'role',       key: 'allowance.scope.role',       def: 'Role',         color: 'warning',   icon: 'fa-user-shield' },
  { value: 'branch',     key: 'allowance.scope.branch',     def: 'Branch',       color: 'info',      icon: 'fa-building' },
  { value: 'department', key: 'allowance.scope.department', def: 'Department',   color: 'secondary', icon: 'fa-sitemap' },
  { value: 'user',       key: 'allowance.scope.user',       def: 'Employee',     color: 'success',   icon: 'fa-user' },
];

export const METHOD_OPTIONS = [
  { value: 'fixed',           key: 'allowance.method.fixed',   def: 'Fixed amount' },
  { value: 'percent_of_base', key: 'allowance.method.percent', def: '% of base salary' },
  { value: 'per_day',         key: 'allowance.method.perDay',  def: 'Per working day' },
];

export const PARTIAL_OPTIONS = [
  { value: 'prorate', key: 'allowance.partial.prorate', def: 'Prorate by days employed' },
  { value: 'full',    key: 'allowance.partial.full',    def: 'Full amount' },
  { value: 'none',    key: 'allowance.partial.none',    def: 'No allowance for partial months' },
];

export const UNPAID_OPTIONS = [
  { value: 'none',   key: 'allowance.unpaid.none',   def: 'Not affected by absence' },
  { value: 'deduct', key: 'allowance.unpaid.deduct', def: 'Deduct for absence / unpaid leave days' },
];

export const TREATMENT_OPTIONS = [
  { value: 'COUNTRY_RULE', key: 'allowance.treatment.country', def: 'Per country rule' },
  { value: 'SUBJECT',      key: 'allowance.treatment.subject', def: 'Subject' },
  { value: 'EXEMPT',       key: 'allowance.treatment.exempt',  def: 'Exempt' },
];

export const DEFAULT_RULES = {
  calcMethod: 'fixed',
  partialMonth: 'prorate',
  unpaidDayImpact: 'none',
  countPaidLeave: false,
  excludeRemoteDays: false,
  taxTreatment: 'COUNTRY_RULE',
  insuranceTreatment: 'COUNTRY_RULE',
};

export const findOpt = (list, value) => list.find((o) => o.value === value);