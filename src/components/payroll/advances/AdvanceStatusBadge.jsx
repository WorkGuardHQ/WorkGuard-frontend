// src/components/payroll/advances/AdvanceStatusBadge.jsx
import { useAdvanceT } from './useAdvanceHooks';
import { ADVANCE_STATUS } from './advanceUi';

export default function AdvanceStatusBadge({ status }) {
  const tr = useAdvanceT();
  const cfg = ADVANCE_STATUS[status] || { color: 'secondary', icon: 'fa-circle', label: status };

  return (
    <span className={`badge bg-${cfg.color}`}>
      <i className={`fas ${cfg.icon} me-1`} />
      {tr(`status.${status}`, cfg.label)}
    </span>
  );
}