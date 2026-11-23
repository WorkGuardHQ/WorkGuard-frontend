// src/components/payroll/advances/EmployeePicker.jsx
import { useEffect, useState } from 'react';
import { searchUsers } from '../../../services/user.api';
import { useAdvanceT, useDebounce } from './useAdvanceHooks';

/**
 * Controlled employee autocomplete.
 *   value    → { _id, name, email } | null
 *   onChange → (user | null) => void
 */
export default function EmployeePicker({
  value,
  onChange,
  placeholder,
  disabled = false,
  autoFocus = false,
}) {
  const tr = useAdvanceT();
  const [query, setQuery] = useState(value?.name || '');
  const [options, setOptions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [open, setOpen] = useState(false);
  const debounced = useDebounce(query, 350);

  // keep the input in sync when the parent resets / sets the value
  useEffect(() => {
    setQuery(value?.name || '');
  }, [value?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (value || !debounced.trim()) {
      setOptions([]);
      return undefined;
    }

    let cancelled = false;
    setSearching(true);

    searchUsers(debounced, '')
      .then((r) => {
        if (cancelled) return;
        const list = r?.data?.data ?? r?.data ?? r;
        setOptions(Array.isArray(list) ? list : []);
      })
      .catch(() => { if (!cancelled) setOptions([]); })
      .finally(() => { if (!cancelled) setSearching(false); });

    return () => { cancelled = true; };
  }, [debounced, value]);

  const handleInput = (event) => {
    setQuery(event.target.value);
    setOpen(true);
    if (value) onChange(null); // typing again drops the previous selection
  };

  const select = (user) => {
    onChange({ _id: user._id, name: user.name, email: user.email });
    setQuery(user.name);
    setOptions([]);
    setOpen(false);
  };

  const clear = () => {
    onChange(null);
    setQuery('');
    setOptions([]);
  };

  return (
    <div className="position-relative">
      <input
        type="text"
        className="form-control form-control-sm"
        placeholder={placeholder || tr('searchEmployee', 'Search by name...')}
        value={query}
        disabled={disabled}
        autoFocus={autoFocus}
        autoComplete="off"
        onChange={handleInput}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
      />

      {searching && (
        <span className="position-absolute top-50 end-0 translate-middle-y me-2">
          <span className="spinner-border spinner-border-sm text-secondary" style={{ width: 14, height: 14 }} />
        </span>
      )}

      {value && !searching && !disabled && (
        <button
          type="button"
          className="btn btn-link position-absolute top-50 end-0 translate-middle-y me-1 p-0 text-muted"
          style={{ fontSize: 11 }}
          aria-label="Clear"
          onClick={clear}
        >
          <i className="fas fa-times" />
        </button>
      )}

      {open && !value && options.length > 0 && (
        <ul
          className="list-group position-absolute w-100 mt-1 shadow-sm z-3 border"
          style={{ maxHeight: 220, overflowY: 'auto' }}
        >
          {options.map((user) => (
            <li
              key={user._id}
              className="list-group-item list-group-item-action py-2 px-3"
              style={{ cursor: 'pointer', fontSize: 12 }}
              onMouseDown={() => select(user)}
            >
              <div className="fw-semibold">{user.name}</div>
              <div className="text-muted" style={{ fontSize: 11 }}>{user.email}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}