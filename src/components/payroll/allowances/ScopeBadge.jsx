// src/components/payroll/allowances/ScopeBadge.jsx
import { useTranslation } from 'react-i18next';
import { SCOPE_OPTIONS, findOpt } from './allowanceUi';

export default function ScopeBadge({ scope, role, name }) {
  const { t } = useTranslation('Payroll');
  const opt = findOpt(SCOPE_OPTIONS, scope) || SCOPE_OPTIONS[0];

  let label = t(opt.key, opt.def);
  if (scope === 'role') {
    label = role === 'admin' ? t('allowance.role.admin', 'Admins') : t('allowance.role.staff', 'Staff');
  } else if (name && scope !== 'global') {
    label = name;
  }

  return (
    <span className={`badge bg-${opt.color} ${opt.color === 'warning' ? 'text-dark' : ''}`}>
      <i className={`fas ${opt.icon} me-1`} />{label}
    </span>
  );
}