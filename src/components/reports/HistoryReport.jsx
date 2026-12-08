// import { useState, useEffect, useCallback } from 'react';
// import { useTranslation } from 'react-i18next';
// import { getHistoryReport, downloadHistoryExcel } from '../../services/report.api';
// import { formatDisplayDate } from '../../helpers/timezone';
// import { ChangeCell } from '../history/HistoryTimeline';
// import {FIELDS,DEPARTMENT_FIELDS, SOURCE_COLOR}from '../history/historyConstants';
// import '../../style/Reports.css';

// const LIMIT = 25;
// const DEPT_FIELDS = ['manager'];

// export default function HistoryReport({ onError }) {
//   const { t } = useTranslation('companyReport');
//   const { t: th } = useTranslation();               // مفاتيح history.* في الـ default namespace

//   const [filters, setFilters] = useState({ entityType: 'user', field: '', from: '', to: '' });
//   const [page, setPage] = useState(1);
//   const [state, setState] = useState({ rows: [], pagination: null, tz: 'UTC', loading: true });
//   const [exporting, setExporting] = useState(false);

//   const fields = filters.entityType === 'user' ? FIELDS.filter(f => f !== 'manager') : DEPT_FIELDS;

//   const buildParams = useCallback(() => ({
//     entityType: filters.entityType,
//     ...(filters.field && { field: filters.field }),
//     // from/to يوم كامل بتوقيت UTC
//     ...(filters.from && { from: filters.from }),
// ...(filters.to   && { to:   filters.to }),
//   }), [filters]);

//   useEffect(() => { setPage(1); }, [filters]);

//   useEffect(() => {
//     let cancelled = false;
//     setState(s => ({ ...s, loading: true }));
//     getHistoryReport({ ...buildParams(), page, limit: LIMIT })
//       .then(res => {
//         if (cancelled) return;
//         const { data, pagination, timezone } = res.data;
//         setState({ rows: data, pagination, tz: timezone || 'UTC', loading: false });
//       })
//       .catch(err => {
//         if (cancelled) return;
//         setState(s => ({ ...s, loading: false }));
//         onError?.(err.response?.data?.message || t('errors.fetchFailed'));
//       });
//     return () => { cancelled = true; };
//   }, [buildParams, page]); // eslint-disable-line react-hooks/exhaustive-deps

//   const set = (k, v) => setFilters(f => ({ ...f, [k]: v, ...(k === 'entityType' && { field: '' }) }));

//   const handleExport = async () => {
//     setExporting(true);
//     try { await downloadHistoryExcel(buildParams()); }
//     catch { onError?.(t('errors.downloadFailed')); }
//     finally { setExporting(false); }
//   };

//   const { rows, pagination, tz, loading } = state;

//   return (
//     <div>
//       {/* Filters */}
//       <div className="report-filters-card">
//         <div className="filter-row">
//           <div className="filter-group">
//             <label>{th('history.entityType')}</label>
//             <select value={filters.entityType} onChange={e => set('entityType', e.target.value)}>
//               <option value="user">{th('history.entity.user')}</option>
//               <option value="department">{th('history.entity.department')}</option>
//             </select>
//           </div>

//           <div className="filter-group">
//             <label>{th('history.field')}</label>
//             <select value={filters.field} onChange={e => set('field', e.target.value)}>
//               <option value="">{th('history.allFields')}</option>
//               {fields.map(f => <option key={f} value={f}>{th(`history.fields.${f}`)}</option>)}
//             </select>
//           </div>

//           <div className="filter-group">
//             <label>{th('history.from')}</label>
//             <input type="date" value={filters.from} max={filters.to || undefined}
//               onChange={e => set('from', e.target.value)} />
//           </div>

//           <div className="filter-group">
//             <label>{th('history.to')}</label>
//             <input type="date" value={filters.to} min={filters.from || undefined}
//               onChange={e => set('to', e.target.value)} />
//           </div>

//           <div className="filter-actions">
//             <button className="btn-download excel" disabled={exporting || loading} onClick={handleExport}>
//               <i className={`fa-solid ${exporting ? 'fa-spinner fa-spin' : 'fa-file-excel'}`} />
//               <span className="d-none d-sm-inline">{th('history.export')}</span>
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* Results */}
//       {loading && (
//         <div className="report-loading">
//           <i className="fa-solid fa-spinner fa-spin fa-lg" /> {t('filters.generating')}
//         </div>
//       )}

//       {!loading && rows.length === 0 && (
//         <div className="report-empty">
//           <i className="fa-solid fa-clock-rotate-left" />
//           <p>{th('history.empty')}</p>
//         </div>
//       )}

//       {!loading && rows.length > 0 && (
//         <div className="report-section">
//           <div className="section-title">
//             <i className="fa-solid fa-clock-rotate-left" />
//             {th('history.title')}
//             <span className="ms-2">{pagination.total}</span>
//           </div>

//           <div className="report-table-wrap">
//             <table className="report-table">
//               <thead>
//                 <tr>
//                  <th>{th('history.when')} <small className="text-muted">({tz})</small></th>
//                   <th>{th(`history.entity.${filters.entityType}`)}</th>
//                   <th>{th('history.field')}</th>
//                   <th>{th('history.change')}</th>
//                   <th>{th('history.by')}</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {rows.map(r => (
//                   <tr key={r._id}>
//                     <td className="text-nowrap">
//                       {formatDisplayDate(r.createdAt, tz, { hour: '2-digit', minute: '2-digit', hour12: false })}
//                     </td>
//                     <td className="text-start fw-semibold">{r.entityName || th('history.deleted')}</td>
//                     <td>{th(`history.fields.${r.field}`)}</td>
//                     <td className="text-start"><ChangeCell row={r} /></td>
//                     <td className="text-start">
//                       {r.changedByName || '—'}
//                       <span className={`badge ms-1 bg-${SOURCE_COLOR[r.source] || 'secondary'}-subtle text-${SOURCE_COLOR[r.source] || 'secondary'}`}>
//                         {th(`history.source.${r.source}`)}
//                       </span>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>

//           {pagination.pages > 1 && (
//             <div className="d-flex align-items-center justify-content-between mt-3 flex-wrap gap-2">
//               <span className="et-pagination-meta">
//                 {pagination.total} &nbsp;|&nbsp; {page} / {pagination.pages}
//               </span>
//               <div className="d-flex gap-1">
//                 <button className="btn btn-sm btn-outline-secondary" disabled={page === 1}
//                   onClick={() => setPage(p => p - 1)}><i className="fa-solid fa-chevron-left" /></button>
//                 <button className="btn btn-sm btn-outline-secondary" disabled={page >= pagination.pages}
//                   onClick={() => setPage(p => p + 1)}><i className="fa-solid fa-chevron-right" /></button>
//               </div>
//             </div>
//           )}
//         </div>
//       )}
//     </div>
//   );
// }


import { useState, useEffect, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { getHistoryReport, downloadHistoryExcel } from '../../services/report.api';
import { searchUsers } from '../../services/user.api';
import { formatDisplayDate } from '../../helpers/timezone';
import { ChangeCell } from '../history/HistoryTimeline';
import { FIELDS, DEPARTMENT_FIELDS, SOURCE_COLOR } from '../history/historyConstants';
import '../../style/Reports.css';

const LIMIT = 25;

export default function HistoryReport({ departments = [], onError }) {
  const { t } = useTranslation('companyReport');
  const { t: th } = useTranslation();

  const [filters, setFilters] = useState({ entityType: 'user', entityId: '', field: '', from: '', to: '' });
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ rows: [], pagination: null, tz: 'UTC', loading: true });
  const [exporting, setExporting] = useState(false);

  const [empSearch, setEmpSearch] = useState('');
  const [empResults, setEmpResults] = useState([]);
  const [empSelected, setEmpSelected] = useState(null);
  const [empOpen, setEmpOpen] = useState(false);
  const empRef = useRef(null);

  useEffect(() => {
    if (filters.entityType !== 'user' || empSelected || empSearch.trim().length < 2) {
      setEmpResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await searchUsers(empSearch.trim(), '', '', true);
        setEmpResults(res.data?.data || []);
      } catch { setEmpResults([]); }
    }, 350);
    return () => clearTimeout(timer);
  }, [empSearch, empSelected, filters.entityType]);

  useEffect(() => {
    const h = (e) => { if (empRef.current && !empRef.current.contains(e.target)) setEmpOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const set = (k, v) => setFilters((f) => ({
    ...f, [k]: v,
    ...(k === 'entityType' && { field: '', entityId: '' }),
  }));

  const changeType = (type) => {
    set('entityType', type);
    setEmpSelected(null); setEmpSearch(''); setEmpResults([]);
  };

  const pickEmployee = (u) => {
    setEmpSelected({ id: u._id, name: u.name });
    setEmpSearch(''); setEmpOpen(false);
    set('entityId', u._id);
  };

  const clearEmployee = () => { setEmpSelected(null); setEmpSearch(''); set('entityId', ''); };

  const fields = filters.entityType === 'user' ? FIELDS : DEPARTMENT_FIELDS;

  const buildParams = useCallback(() => ({
    entityType: filters.entityType,
    ...(filters.entityId && { entityId: filters.entityId }),
    ...(filters.field && { field: filters.field }),
    ...(filters.from && { from: filters.from }),
    ...(filters.to && { to: filters.to }),
  }), [filters]);

  useEffect(() => { setPage(1); }, [filters]);

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true }));
    getHistoryReport({ ...buildParams(), page, limit: LIMIT })
      .then((res) => {
        if (cancelled) return;
        const { data, pagination, timezone } = res.data;
        setState({ rows: data, pagination, tz: timezone || 'UTC', loading: false });
      })
      .catch((err) => {
        if (cancelled) return;
        setState((s) => ({ ...s, loading: false }));
        onError?.(err.response?.data?.message || t('errors.fetchFailed'));
      });
    return () => { cancelled = true; };
  }, [buildParams, page]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleExport = async () => {
    setExporting(true);
    try { await downloadHistoryExcel(buildParams()); }
    catch { onError?.(t('errors.downloadFailed')); }
    finally { setExporting(false); }
  };

  const { rows, pagination, tz, loading } = state;

  return (
    <div>
      <div className="report-filters-card">
        <div className="filter-row">
          <div className="filter-group">
            <label>{th('history.entityType')}</label>
            <select value={filters.entityType} onChange={(e) => changeType(e.target.value)}>
              <option value="user">{th('history.entity.user')}</option>
              <option value="department">{th('history.entity.department')}</option>
            </select>
          </div>

          {filters.entityType === 'user' ? (
            <div className="filter-group employee-search-wrap" ref={empRef}>
              <label>{th('history.employee')}</label>
              <div className="rf-emp-input-wrap">
                <input
                  className="rf-emp-input"
                  autoComplete="off"
                  value={empSelected ? empSelected.name : empSearch}
                  placeholder={th('history.allEmployees')}
                  onChange={(e) => { if (empSelected) clearEmployee(); setEmpSearch(e.target.value); setEmpOpen(true); }}
                  onFocus={() => { if (!empSelected) setEmpOpen(true); }}
                />
                {(empSelected || empSearch) && (
                  <button type="button" className="rf-emp-clear-btn" onClick={clearEmployee}>
                    <i className="fa-solid fa-xmark" />
                  </button>
                )}
              </div>
              {empOpen && !empSelected && empSearch.trim().length >= 2 && (
                <div className="employee-dropdown">
                  {empResults.length === 0 && (
                    <div className="employee-option rf-emp-option-muted">{t('empty.noEmployees')}</div>
                  )}
                  {empResults.map((u) => (
                    <div key={u._id} className="employee-option" onMouseDown={() => pickEmployee(u)}>
                      <div className="rf-emp-name">{u.name}</div>
                      <small className="rf-emp-meta">{u.email || ''}</small>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="filter-group">
              <label>{th('history.department')}</label>
              <select value={filters.entityId} onChange={(e) => set('entityId', e.target.value)}>
                <option value="">{th('history.allDepartments')}</option>
                {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>
          )}

          <div className="filter-group">
            <label>{th('history.field')}</label>
            <select value={filters.field} onChange={(e) => set('field', e.target.value)}>
              <option value="">{th('history.allFields')}</option>
              {fields.map((f) => <option key={f} value={f}>{th(`history.fields.${f}`)}</option>)}
            </select>
          </div>

          <div className="filter-group">
            <label>{th('history.from')}</label>
            <input type="date" value={filters.from} max={filters.to || undefined}
              onChange={(e) => set('from', e.target.value)} />
          </div>

          <div className="filter-group">
            <label>{th('history.to')}</label>
            <input type="date" value={filters.to} min={filters.from || undefined}
              onChange={(e) => set('to', e.target.value)} />
          </div>

          <div className="filter-actions">
            <button type="button" className="btn-download excel" disabled={exporting || loading} onClick={handleExport}>
              <i className={`fa-solid ${exporting ? 'fa-spinner fa-spin' : 'fa-file-excel'}`} />
              <span className="d-none d-sm-inline">{th('history.export')}</span>
            </button>
          </div>
        </div>
      </div>

      {loading && (
        <div className="report-loading">
          <i className="fa-solid fa-spinner fa-spin fa-lg" /> {t('filters.generating')}
        </div>
      )}

      {!loading && rows.length === 0 && (
        <div className="report-empty">
          <i className="fa-solid fa-clock-rotate-left" />
          <p>{th('history.empty')}</p>
        </div>
      )}

      {!loading && rows.length > 0 && (
        <div className="report-section">
          <div className="section-title">
            <i className="fa-solid fa-clock-rotate-left" />
            {th('history.title')}
            <span className="ms-2">{pagination.total}</span>
          </div>

          <div className="report-table-wrap">
            <table className="report-table">
              <thead>
                <tr>
                  <th>{th('history.when')} <small className="text-muted">({tz})</small></th>
                  <th>{th(`history.entity.${filters.entityType}`)}</th>
                  <th>{th('history.field')}</th>
                  <th>{th('history.change')}</th>
                  <th>{th('history.by')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r._id}>
                    <td className="text-nowrap">
                      {formatDisplayDate(r.createdAt, tz, { hour: '2-digit', minute: '2-digit', hour12: false })}
                    </td>
                    <td className="text-start fw-semibold">{r.entityName || th('history.deleted')}</td>
                    <td>{th(`history.fields.${r.field}`)}</td>
                    <td className="text-start"><ChangeCell row={r} /></td>
                    <td className="text-start">
                      {r.changedByName || '—'}
                      <span className={`badge ms-1 bg-${SOURCE_COLOR[r.source] || 'secondary'}-subtle text-${SOURCE_COLOR[r.source] || 'secondary'}`}>
                        {th(`history.source.${r.source}`)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination.pages > 1 && (
            <div className="d-flex align-items-center justify-content-between mt-3 flex-wrap gap-2">
              <span className="et-pagination-meta">{pagination.total} &nbsp;|&nbsp; {page} / {pagination.pages}</span>
              <div className="d-flex gap-1">
                <button className="btn btn-sm btn-outline-secondary" disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}><i className="fa-solid fa-chevron-left" /></button>
                <button className="btn btn-sm btn-outline-secondary" disabled={page >= pagination.pages}
                  onClick={() => setPage((p) => p + 1)}><i className="fa-solid fa-chevron-right" /></button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}