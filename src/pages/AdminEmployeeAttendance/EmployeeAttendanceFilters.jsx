
// // src/pages/admin/EmployeeAttendanceFilters.jsx
// import { useEffect, useState } from 'react';
// import { useTranslation } from 'react-i18next';
// import { apiGet } from '../../helpers/api';

// // Decision types — values must match backend DailyAttendanceSummary.decisionType enum
// const DECISION_TYPES = [
//   'WORKING_DAY',
//   'ABSENT_NO_PERMISSION',
//   'LEAVE_PAID',
//   'LEAVE_UNPAID',
//   'NON_WORKING_DAY',
//   'NO_DATA',
// ];

// const EmployeeAttendanceFilters = ({ filters, onChange }) => {
//   const { t } = useTranslation('attendance');
//   const [branches, setBranches] = useState([]);

//   // ── branches from backend (not passed from parent) ───────────
//   useEffect(() => {
//     apiGet('/branches')
//       .then(res => setBranches(res.data || []))
//       .catch(() => {});
//   }, []);

//   const update = (key, value) => onChange({ ...filters, [key]: value });

//   // when user picks single date → send as both from & to
//   // const handleDate = (val) => {
//   //   onChange({ ...filters, from: val, to: val });
//   // };

//   return (
//     <div className="att-filters-card">
//       <div className="att-filters-title">
//         <i className="fas fa-filter" />
//         {t('attendanceFilters')}
//       </div>

//       <div className="att-filters-grid">

//         {/* Branch */}
//         <div className="att-filter-group">
//           <label>{t('branch')}</label>
//           <select
//             className="form-select"
//             value={filters.branchId}
//             onChange={e => update('branchId', e.target.value)}
//           >
//             <option value="">{t('allBranches')}</option>
//             {branches.map(b => (
//               <option key={b._id} value={b._id}>{b.name}</option>
//             ))}
//           </select>
//         </div>

//         {/* Date (single day → from+to) */}
//         {/* <div className="att-filter-group">
//           <label>{t('date')}</label>
//           <input
//             type="date"
//             className="form-control"
//             value={filters.from || ''}
//             onChange={e => handleDate(e.target.value)}
//           />
//         </div> */}

//         {/* Date From */}
//         <div className="att-filter-group">
//           <label>{t('from')}</label>
//           <input
//             type="date"
//             className="form-control"
//             value={filters.from || ''}
//             max={filters.to || undefined}
//             onChange={e => update('from', e.target.value)}
//           />
//         </div>

//         {/* Date To */}
//         <div className="att-filter-group">
//           <label>{t('to')}</label>
//           <input
//             type="date"
//             className="form-control"
//             value={filters.to || ''}
//             min={filters.from || undefined}
//             onChange={e => update('to', e.target.value)}
//           />
//         </div>

//         {/* Employee name */}
//         <div className="att-filter-group">
//           <label>{t('employee')}</label>
//           <input
//             type="text"
//             className="form-control"
//             placeholder={t('searchByName')}
//             value={filters.name}
//             onChange={e => update('name', e.target.value)}
//           />
//         </div>

//         {/* Decision type (from backend enum) */}
//         <div className="att-filter-group">
//           <label>{t('dayStatus')}</label>
//           <select
//             className="form-select"
//             value={filters.decisionType}
//             onChange={e => update('decisionType', e.target.value)}
//           >
//             <option value="">{t('all')}</option>
//             {DECISION_TYPES.map(dt => (
//               <option key={dt} value={dt}>{t(dt)}</option>
//             ))}
//           </select>
//         </div>

//       </div>

//       {/* Footer row */}
//       <div className="att-filter-footer">
//         <label className="att-filter-check">
//           <input
//             type="checkbox"
//             checked={filters.invalidated === 'true'}
//             onChange={e => update('invalidated', e.target.checked ? 'true' : '')}
//           />
//           <label>{t('invalidatedOnly')}</label>
//         </label>

//         {/* Clear all */}
//         {Object.values(filters).some(Boolean) && (
//           <button
//             className="att-btn att-btn-ghost att-btn-sm"
//             onClick={() => onChange({
//               branchId: '', from: '', to: '', name: '', decisionType: '', invalidated: '',
//             })}
//           >
//             <i className="fas fa-times" />
//             {t('clearFilters')}
//           </button>
//         )}
//       </div>
//     </div>
//   );
// };

// export default EmployeeAttendanceFilters;


// src/pages/admin/EmployeeAttendanceFilters.jsx
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { apiGet } from '../../helpers/api';

// Decision types — values must match backend DailyAttendanceSummary.decisionType enum
const DECISION_TYPES = [
  'WORKING_DAY',
  'ABSENT_NO_PERMISSION',
  'LEAVE_PAID',
  'LEAVE_UNPAID',
  'NON_WORKING_DAY',
  'NO_DATA',
];

const EMPTY_FILTERS = {
  branchId: '', from: '', to: '', name: '', decisionType: '', invalidated: '',
};

const EmployeeAttendanceFilters = ({ filters, onChange }) => {
  const { t } = useTranslation('attendance');
  const [branches, setBranches] = useState([]);
  const [open, setOpen] = useState(false); // mobile only
  const [name, setName] = useState(filters.name); // parent applies it after a delay

  // ── branches from backend (not passed from parent) ───────────
  useEffect(() => {
    apiGet('/branches')
      .then(res => setBranches(res.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => { setName(filters.name); }, [filters.name]);

  const update = (key, value) => onChange({ ...filters, name, [key]: value });

  const handleName = (value) => {
    setName(value);
    onChange({ ...filters, name: value });
  };

  const clearAll = () => {
    setName('');
    onChange(EMPTY_FILTERS);
  };

  // filters hidden inside the panel (name is always visible)
  const activeCount = ['branchId', 'from', 'to', 'decisionType', 'invalidated']
    .filter(key => filters[key]).length;

  return (
    <div className={`att-filters-card${open ? ' is-open' : ''}`}>

      {/* Always visible: search + toggle */}
      <div className="att-filters-bar">
        <div className="att-filter-group att-filter-search">
          <label htmlFor="att-f-name">{t('employee')}</label>
          <input
            id="att-f-name"
            type="search"
            className="form-control"
            placeholder={t('searchByName')}
            value={name}
            onChange={e => handleName(e.target.value)}
          />
        </div>

        <button
          type="button"
          className="att-filters-toggle"
          onClick={() => setOpen(o => !o)}
          aria-expanded={open}
          aria-controls="att-filters-body"
          aria-label={t('attendanceFilters')}
        >
          <i className="fas fa-filter" />
          {activeCount > 0 && <span className="att-filters-count">{activeCount}</span>}
          <i className={`fas fa-chevron-${open ? 'up' : 'down'}`} />
        </button>
      </div>

      {/* Collapsible on mobile, always open on larger screens */}
      <div className="att-filters-body" id="att-filters-body">
        <div className="att-filters-grid">

          <div className="att-filter-group">
            <label htmlFor="att-f-branch">{t('branch')}</label>
            <select
              id="att-f-branch"
              className="form-select"
              value={filters.branchId}
              onChange={e => update('branchId', e.target.value)}
            >
              <option value="">{t('allBranches')}</option>
              {branches.map(b => (
                <option key={b._id} value={b._id}>{b.name}</option>
              ))}
            </select>
          </div>

          <div className="att-filter-group">
            <label htmlFor="att-f-status">{t('dayStatus')}</label>
            <select
              id="att-f-status"
              className="form-select"
              value={filters.decisionType}
              onChange={e => update('decisionType', e.target.value)}
            >
              <option value="">{t('all')}</option>
              {DECISION_TYPES.map(dt => (
                <option key={dt} value={dt}>{t(dt)}</option>
              ))}
            </select>
          </div>

          <div className="att-filter-group">
            <label htmlFor="att-f-from">{t('from')}</label>
            <input
              id="att-f-from"
              type="date"
              className="form-control"
              value={filters.from || ''}
              max={filters.to || undefined}
              onChange={e => update('from', e.target.value)}
            />
          </div>

          <div className="att-filter-group">
            <label htmlFor="att-f-to">{t('to')}</label>
            <input
              id="att-f-to"
              type="date"
              className="form-control"
              value={filters.to || ''}
              min={filters.from || undefined}
              onChange={e => update('to', e.target.value)}
            />
          </div>

        </div>

        <div className="att-filter-footer">
          <label className="att-filter-check">
            <input
              type="checkbox"
              checked={filters.invalidated === 'true'}
              onChange={e => update('invalidated', e.target.checked ? 'true' : '')}
            />
            <span>{t('invalidatedOnly')}</span>
          </label>

          {Object.values(filters).some(Boolean) && (
            <button
              type="button"
              className="att-btn att-btn-ghost att-btn-sm"
              onClick={clearAll}
            >
              <i className="fas fa-times" />
              {t('clearFilters')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployeeAttendanceFilters;