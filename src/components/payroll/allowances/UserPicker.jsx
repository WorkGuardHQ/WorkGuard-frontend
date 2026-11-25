// src/components/payroll/allowances/UserPicker.jsx
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { searchUsers } from '../../../services/user.api';

function useDebounce(value, delay = 400) {
  const [deb, setDeb] = useState(value);
  useEffect(() => { const id = setTimeout(() => setDeb(value), delay); return () => clearTimeout(id); }, [value, delay]);
  return deb;
}

export default function UserPicker({ selected, onSelect, onClear, branchId = '', disabled }) {
  const { t } = useTranslation('Payroll');
  const [q, setQ] = useState('');
  const dq = useDebounce(q);
  const [options, setOptions] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!dq.trim()) { setOptions([]); return; }
    let cancelled = false;
    setBusy(true);
    searchUsers(dq, branchId)
      .then((r) => { if (!cancelled) setOptions(r?.data?.data ?? r?.data ?? []); })
      .catch(() => {})
      .finally(() => { if (!cancelled) setBusy(false); });
    return () => { cancelled = true; };
  }, [dq, branchId]);

  if (selected) {
    return (
      <div className="d-flex align-items-center justify-content-between border rounded px-2 py-1">
        <span className="small"><i className="fas fa-user me-2 text-success" />{selected.name}
          {selected.email && <span className="text-muted ms-2">{selected.email}</span>}
        </span>
        {!disabled && (
          <button type="button" className="btn btn-sm btn-link text-muted p-0" onClick={onClear}>
            <i className="fas fa-times" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="position-relative">
      <input type="text" className="form-control" disabled={disabled} value={q}
        placeholder={t('allowance.searchEmployee', 'Search employee by name...')}
        onChange={(e) => setQ(e.target.value)} />
      {busy && (
        <span className="position-absolute top-50 end-0 translate-middle-y me-2">
          <span className="spinner-border spinner-border-sm text-secondary" />
        </span>
      )}
      {options.length > 0 && q && (
        <ul className="list-group position-absolute w-100 mt-1 shadow-sm border" style={{ maxHeight: 220, overflowY: 'auto', zIndex: 1060 }}>
          {options.map((u) => (
            <li key={u._id} className="list-group-item list-group-item-action py-2 px-3" style={{ cursor: 'pointer', fontSize: 12 }}
              onMouseDown={() => { onSelect(u); setQ(''); setOptions([]); }}>
              <div className="fw-semibold">{u.name}</div>
              <div className="text-muted" style={{ fontSize: 11 }}>{u.email}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}