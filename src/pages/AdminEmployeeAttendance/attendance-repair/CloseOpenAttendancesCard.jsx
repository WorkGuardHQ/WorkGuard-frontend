
// import { useState, useCallback } from 'react';
// import { useTranslation } from 'react-i18next';
// import { searchUsers }          from '../../../services/user.api';
// import { getBranchLookup }      from '../../../services/branch.api';
// import { getDepartments }       from '../../../services/department.api';
// import { adminBulkCloseOpenAttendances } from '../../../services/admin.api';
// import Toast from '../../../components/ui/Toast';
// import { getTodayString } from '../../../helpers/dateHelpers';

// export default function CloseOpenAttendancesCard() {
//   const { t, i18n } = useTranslation('attendanceRepair');
//   const isRTL = i18n.language === 'ar';

//   const [mode,       setMode]       = useState('single');
//   const [bulkBy,     setBulkBy]     = useState('branch');
//  const [date, setDate] =
//   useState(getTodayString());
//   const [submitting, setSubmitting] = useState(false);
//   const [results,    setResults]    = useState(null);

//   const [userQuery,    setUserQuery]    = useState('');
//   const [userOptions,  setUserOptions]  = useState([]);
//   const [selectedUser, setSelectedUser] = useState(null);
//   const [userLoading,  setUserLoading]  = useState(false);

//   const [branches,       setBranches]       = useState([]);
//   const [departments,    setDepartments]    = useState([]);
//   const [selectedBranch, setSelectedBranch] = useState('');
//   const [selectedDept,   setSelectedDept]   = useState('');
//   const [bulkDataLoaded, setBulkDataLoaded] = useState(false);

//   const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
//   const showToast = (message, type = 'success') =>
//     setToast({ show: true, message, type });

//   const handleUserSearch = useCallback(async (q) => {
//     setUserQuery(q);
//     if (q.length < 2) { setUserOptions([]); return; }
//     setUserLoading(true);
//     try {
//       const res = await searchUsers(q,'','',true);
//       setUserOptions(res.data?.data || res.data || []);
//     } catch { setUserOptions([]); }
//     finally  { setUserLoading(false); }
//   }, []);

//   const loadBulkData = useCallback(async () => {
//     if (bulkDataLoaded) return;
//     try {
//       const [br, dp] = await Promise.all([
//         getBranchLookup(),
//         getDepartments({ limit: 100 }),
//       ]);
//      setBranches(Array.isArray(br.data)       ? br.data
//           : Array.isArray(br.data?.data) ? br.data.data
//           : []);
//    setDepartments(
//   Array.isArray(dp.data?.departments) ? dp.data.departments : []
// );
//       setBulkDataLoaded(true);
//     } catch { /* silent */ }
//   }, [bulkDataLoaded]);

//   const handleModeChange = (m) => {
//     setMode(m);
//     setResults(null);
//     if (m === 'bulk') loadBulkData();
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!date) return;

//     setSubmitting(true);
//     setResults(null);

//     try {
//       if (mode === 'single') {
//         if (!selectedUser) return;
//         const res = await adminBulkCloseOpenAttendances({ userId: selectedUser._id, date });
//         if (res.data?.results?.total === 0)
//           showToast(t('closeOpen.noRecords'), 'warning');
//         else {
//           setResults(res.data?.results);
//           showToast(t('closeOpen.success'), 'success');
//         }
//       } else {
//         const payload = { date };
//         if (bulkBy === 'branch'     && selectedBranch) payload.branchId     = selectedBranch;
//         if (bulkBy === 'department' && selectedDept)   payload.departmentId = selectedDept;
//         const res = await adminBulkCloseOpenAttendances(payload);
//         if (res.data?.results?.total === 0)
//           showToast(t('closeOpen.noRecords'), 'warning');
//         else {
//           setResults(res.data?.results);
//           showToast(t('closeOpen.successBulk'), 'success');
//         }
//       }
//     } catch (err) {
//       showToast(err.response?.data?.message || 'Failed', 'error');
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   return (
//     <>
//       <div className="repair-card" dir={isRTL ? 'rtl' : 'ltr'}>
//         <div className="repair-card-header">
//           <i className="fas fa-door-closed" />
//           <div>
//             <h3>{t('closeOpen.title')}</h3>
//             <p>{t('closeOpen.description')}</p>
//           </div>
//         </div>

//         <form onSubmit={handleSubmit} className="repair-form">

//           <div className="repair-mode-toggle">
//             {['single', 'bulk'].map(m => (
//               <button
//                 key={m}
//                 type="button"
//                 className={`repair-mode-btn ${mode === m ? 'active' : ''}`}
//                 onClick={() => handleModeChange(m)}
//               >
//                 {t(`closeOpen.${m}`)}
//               </button>
//             ))}
//           </div>

//           <div className="repair-field">
//             <label>{t('closeOpen.date')}</label>

//             <div className="repair-timezone-note">
//   <i className="fas fa-globe" />

//   {t('closeOpen.timezoneNote')}
// </div>

//             <input
//               type="date"
//               value={date}
//               max={getTodayString()}
//               onChange={e => setDate(e.target.value)}
//               required
//             />
//           </div>

//           {mode === 'single' && (
//             <div className="repair-field">
//               <label>{t('closeOpen.selectEmployee')}</label>
//               <div className="repair-search-wrap">
//                 <input
//                   type="text"
//                   value={userQuery}
//                   placeholder={t('closeOpen.selectEmployee')}
//                   onChange={e => handleUserSearch(e.target.value)}
//                   autoComplete="off"
//                 />
//                 {userLoading && <span className="repair-spinner" />}
//                 {userOptions.length > 0 && (
//                   <ul className="repair-dropdown">
//                     {userOptions.map(u => (
//                      <li
//   key={u._id}
//   onClick={() => {
//     setSelectedUser(u);
//     setUserQuery(u.name);
//     setUserOptions([]);
//   }}
// >
//   <span>{u.name}</span>

//   {u.currentEmploymentStatus &&
//     u.currentEmploymentStatus !== 'active' && (
//       <span className="repair-badge-status">
//         {u.currentEmploymentStatus}
//       </span>
//     )}
// </li>
                      
//                     ))}
//                   </ul>
//                 )}
//               </div>
//               {selectedUser && (
//                 <div className="repair-selected-user">
//                   <i className="fas fa-user-check" /> {selectedUser.name}
//                   <button type="button" onClick={() => { setSelectedUser(null); setUserQuery(''); }}>
//                     <i className="fas fa-times" />
//                   </button>
//                 </div>
//               )}
//             </div>
//           )}

//           {mode === 'bulk' && (
//             <>
//               <div className="repair-mode-toggle sub">
//                 {['branch', 'department'].map(b => (
//                   <button
//                     key={b}
//                     type="button"
//                     className={`repair-mode-btn ${bulkBy === b ? 'active' : ''}`}
//                     onClick={() => { setBulkBy(b); setSelectedBranch(''); setSelectedDept(''); }}
//                   >
//                     {t(`closeOpen.select${b.charAt(0).toUpperCase() + b.slice(1)}`)}
//                   </button>
//                 ))}
//               </div>

//               {bulkBy === 'branch' && (
//                 <div className="repair-field">
//                   <label>{t('closeOpen.selectBranch')}</label>
//                   <select value={selectedBranch} onChange={e => setSelectedBranch(e.target.value)} required>
//                     <option value="">{t('closeOpen.selectBranch')}</option>
//                     {branches.map(b => (
//                       <option key={b._id} value={b._id}>{b.name}</option>
//                     ))}
//                   </select>
//                 </div>
//               )}

//               {bulkBy === 'department' && (
//                 <div className="repair-field">
//                   <label>{t('closeOpen.selectDepartment')}</label>
//                   <select value={selectedDept} onChange={e => setSelectedDept(e.target.value)} required>
//                     <option value="">{t('closeOpen.selectDepartment')}</option>
//                     {departments.map(d => (
//                       <option key={d._id} value={d._id}>{d.name}</option>
//                     ))}
//                   </select>
//                 </div>
//               )}
//             </>
//           )}

//           <button
//             type="submit"
//             className="repair-submit-btn danger"
//             disabled={submitting ||
//               (mode === 'single' && !selectedUser) ||
//               (mode === 'bulk' && !selectedBranch && !selectedDept)}
//           >
//             {submitting
//               ? <><span className="repair-spinner" /> {t('closeOpen.submitting')}</>
//               : <><i className="fas fa-door-closed" /> {t('closeOpen.submit')}</>}
//           </button>
//         </form>

//         {results && (
//           <div className="repair-results">
//             <h4>{t('closeOpen.results')}</h4>
//             <div className="repair-results-grid">
//               <div className="repair-result-item total">
//                 <span>{t('closeOpen.total')}</span>
//                 <strong>{results.total}</strong>
//               </div>
//               <div className="repair-result-item success">
//                 <span>{t('closeOpen.succeeded')}</span>
//                 <strong>{results.success?.length ?? 0}</strong>
//               </div>
//               <div className="repair-result-item skipped">
//                 <span>{t('closeOpen.skipped')}</span>
//                 <strong>{results.skipped?.length ?? 0}</strong>
//               </div>
//               <div className="repair-result-item failed">
//                 <span>{t('closeOpen.failed')}</span>
//                 <strong>{results.failed?.length ?? 0}</strong>
//               </div>
//             </div>

//             {results.skipped?.length > 0 && (
//               <ul className="repair-skipped-list">
//                 {results.skipped.map((s, i) => (
//                   <li key={i}>
//                     <i className="fas fa-lock" />
//                     {t(`closeOpen.skippedReason_${s.reason}`, { defaultValue: s.reason })}
//                     {s.period && ` — ${s.period.year}/${s.period.month}`}
//                   </li>
//                 ))}
//               </ul>
//             )}
//           </div>
//         )}
//       </div>

//       <Toast
//         show={toast.show}
//         message={toast.message}
//         type={toast.type}
//         onClose={() => setToast(t => ({ ...t, show: false }))}
//       />
//     </>
//   );
// }


import { useState, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { searchUsers }          from '../../../services/user.api';
import { getBranchLookup }      from '../../../services/branch.api';
import { getDepartments }       from '../../../services/department.api';
import { adminBulkCloseOpenAttendances } from '../../../services/admin.api';
import Toast from '../../../components/ui/Toast';
import { getTodayString } from '../../../helpers/dateHelpers';

const PAGE_SIZE = 50;

export default function CloseOpenAttendancesCard() {
  const { t, i18n } = useTranslation('attendanceRepair');
  const isRTL = i18n.language === 'ar';

  const [mode,       setMode]       = useState('single');
  const [bulkBy,     setBulkBy]     = useState('branch');
  const [date, setDate] = useState(getTodayString());
  const [submitting, setSubmitting] = useState(false);
  const [results,    setResults]    = useState(null);

  const [userQuery,    setUserQuery]    = useState('');
  const [userOptions,  setUserOptions]  = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userLoading,  setUserLoading]  = useState(false);

  const [branches,       setBranches]       = useState([]);
  const [departments,    setDepartments]    = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedDept,   setSelectedDept]   = useState('');
  const [bulkDataLoaded, setBulkDataLoaded] = useState(false);

  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const showToast = (message, type = 'success') =>
    setToast({ show: true, message, type });

  // Page cursors per list — pagination itself lives on the backend,
  // the frontend only asks for a specific page and renders what comes back.
  const [skippedPage, setSkippedPage] = useState(1);
  const [failedPage,  setFailedPage]  = useState(1);

  // The last submitted filters, so "next page" can re-request with the
  // same scope but a different page number, without re-deriving the form.
  const lastPayloadRef = useRef(null);

  const handleUserSearch = useCallback(async (q) => {
    setUserQuery(q);
    if (q.length < 2) { setUserOptions([]); return; }
    setUserLoading(true);
    try {
      const res = await searchUsers(q, '', '', true);
      setUserOptions(res.data?.data || res.data || []);
    } catch { setUserOptions([]); }
    finally  { setUserLoading(false); }
  }, []);

  const loadBulkData = useCallback(async () => {
    if (bulkDataLoaded) return;
    try {
      const [br, dp] = await Promise.all([
        getBranchLookup(),
        getDepartments({ limit: 100 }),
      ]);
      setBranches(Array.isArray(br.data)       ? br.data
        : Array.isArray(br.data?.data) ? br.data.data
        : []);
      setDepartments(
        Array.isArray(dp.data?.departments) ? dp.data.departments : []
      );
      setBulkDataLoaded(true);
    } catch { /* silent */ }
  }, [bulkDataLoaded]);

  const handleModeChange = (m) => {
    setMode(m);
    setResults(null);
    if (m === 'bulk') loadBulkData();
  };

  const runRequest = async (payload, { silent = false } = {}) => {
    lastPayloadRef.current = payload;
    if (!silent) setSubmitting(true);
    try {
      const res = await adminBulkCloseOpenAttendances(payload);
      if (res.data?.results?.total === 0) {
        showToast(t('closeOpen.noRecords'), 'warning');
        setResults(res.data?.results ?? null);
      } else {
        setResults(res.data?.results);
        if (!silent) showToast(t('closeOpen.successBulk'), 'success');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed', 'error');
    } finally {
      if (!silent) setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!date) return;

    setResults(null);
    setSkippedPage(1);
    setFailedPage(1);

    if (mode === 'single' && !selectedUser) return;
    if (mode === 'bulk' && !selectedBranch && !selectedDept) return;

    const payload = { date, page: 1, pageSize: PAGE_SIZE };
    if (mode === 'single') {
      payload.userId = selectedUser._id;
    } else {
      if (bulkBy === 'branch'     && selectedBranch) payload.branchId     = selectedBranch;
      if (bulkBy === 'department' && selectedDept)   payload.departmentId = selectedDept;
    }

    await runRequest(payload);
  };

  // Re-fetch the same scope with a different page for a given list.
  // Backend owns pagination — we only change which page we're asking for.
  const goToPage = async (listKey, nextPage) => {
    if (!lastPayloadRef.current) return;
    if (listKey === 'skipped') setSkippedPage(nextPage);
    if (listKey === 'failed')  setFailedPage(nextPage);

    await runRequest({ ...lastPayloadRef.current, page: nextPage, pageSize: PAGE_SIZE }, { silent: true });
  };

  const renderPager = (pagination, listKey, currentPage) => {
    if (!pagination || pagination.totalPages <= 1) return null;
    return (
      <div className="repair-pager">
        <button
          type="button"
          disabled={currentPage <= 1 || submitting}
          onClick={() => goToPage(listKey, currentPage - 1)}
        >
          <i className={`fas fa-chevron-${isRTL ? 'right' : 'left'}`} />
        </button>
        <span>{currentPage} / {pagination.totalPages}</span>
        <button
          type="button"
          disabled={currentPage >= pagination.totalPages || submitting}
          onClick={() => goToPage(listKey, currentPage + 1)}
        >
          <i className={`fas fa-chevron-${isRTL ? 'left' : 'right'}`} />
        </button>
      </div>
    );
  };

  return (
    <>
      <div className="repair-card" dir={isRTL ? 'rtl' : 'ltr'}>
        <div className="repair-card-header">
          <i className="fas fa-door-closed" />
          <div>
            <h3>{t('closeOpen.title')}</h3>
            <p>{t('closeOpen.description')}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="repair-form">

          <div className="repair-mode-toggle">
            {['single', 'bulk'].map(m => (
              <button
                key={m}
                type="button"
                className={`repair-mode-btn ${mode === m ? 'active' : ''}`}
                onClick={() => handleModeChange(m)}
              >
                {t(`closeOpen.${m}`)}
              </button>
            ))}
          </div>

          <div className="repair-field">
            <label>{t('closeOpen.date')}</label>

            <div className="repair-timezone-note">
              <i className="fas fa-globe" />
              {t('closeOpen.timezoneNote')}
            </div>

            <input
              type="date"
              value={date}
              max={getTodayString()}
              onChange={e => setDate(e.target.value)}
              required
            />
          </div>

          {mode === 'single' && (
            <div className="repair-field">
              <label>{t('closeOpen.selectEmployee')}</label>
              <div className="repair-search-wrap">
                <input
                  type="text"
                  value={userQuery}
                  placeholder={t('closeOpen.selectEmployee')}
                  onChange={e => handleUserSearch(e.target.value)}
                  autoComplete="off"
                />
                {userLoading && <span className="repair-spinner" />}
                {userOptions.length > 0 && (
                  <ul className="repair-dropdown">
                    {userOptions.map(u => (
                      <li
                        key={u._id}
                        onClick={() => {
                          setSelectedUser(u);
                          setUserQuery(u.name);
                          setUserOptions([]);
                        }}
                      >
                        <span>{u.name}</span>
                        {u.currentEmploymentStatus &&
                          u.currentEmploymentStatus !== 'active' && (
                            <span className="repair-badge-status">
                              {u.currentEmploymentStatus}
                            </span>
                          )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {selectedUser && (
                <div className="repair-selected-user">
                  <i className="fas fa-user-check" /> {selectedUser.name}
                  <button type="button" onClick={() => { setSelectedUser(null); setUserQuery(''); }}>
                    <i className="fas fa-times" />
                  </button>
                </div>
              )}
            </div>
          )}

          {mode === 'bulk' && (
            <>
              <div className="repair-mode-toggle sub">
                {['branch', 'department'].map(b => (
                  <button
                    key={b}
                    type="button"
                    className={`repair-mode-btn ${bulkBy === b ? 'active' : ''}`}
                    onClick={() => { setBulkBy(b); setSelectedBranch(''); setSelectedDept(''); }}
                  >
                    {t(`closeOpen.select${b.charAt(0).toUpperCase() + b.slice(1)}`)}
                  </button>
                ))}
              </div>

              {bulkBy === 'branch' && (
                <div className="repair-field">
                  <label>{t('closeOpen.selectBranch')}</label>
                  <select value={selectedBranch} onChange={e => setSelectedBranch(e.target.value)} required>
                    <option value="">{t('closeOpen.selectBranch')}</option>
                    {branches.map(b => (
                      <option key={b._id} value={b._id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              )}

              {bulkBy === 'department' && (
                <div className="repair-field">
                  <label>{t('closeOpen.selectDepartment')}</label>
                  <select value={selectedDept} onChange={e => setSelectedDept(e.target.value)} required>
                    <option value="">{t('closeOpen.selectDepartment')}</option>
                    {departments.map(d => (
                      <option key={d._id} value={d._id}>{d.name}</option>
                    ))}
                  </select>
                </div>
              )}
            </>
          )}

          <button
            type="submit"
            className="repair-submit-btn danger"
            disabled={submitting ||
              (mode === 'single' && !selectedUser) ||
              (mode === 'bulk' && !selectedBranch && !selectedDept)}
          >
            {submitting
              ? <><span className="repair-spinner" /> {t('closeOpen.submitting')}</>
              : <><i className="fas fa-door-closed" /> {t('closeOpen.submit')}</>}
          </button>
        </form>

        {results && (
          <div className="repair-results">
            <h4>{t('closeOpen.results')}</h4>
            <div className="repair-results-grid">
              <div className="repair-result-item total">
                <span>{t('closeOpen.total')}</span>
                <strong>{results.total}</strong>
              </div>
              <div className="repair-result-item success">
                <span>{t('closeOpen.succeeded')}</span>
                <strong>{results.successCount ?? results.success?.length ?? 0}</strong>
              </div>
              <div className="repair-result-item skipped">
                <span>{t('closeOpen.skipped')}</span>
                <strong>{results.skippedCount ?? results.skipped?.length ?? 0}</strong>
              </div>
              <div className="repair-result-item failed">
                <span>{t('closeOpen.failed')}</span>
                <strong>{results.failedCount ?? results.failed?.length ?? 0}</strong>
              </div>
            </div>

            {results.skipped?.length > 0 && (
              <div className="repair-list-block">
                <ul className="repair-skipped-list">
                  {results.skipped.map((s, i) => (
                    <li key={`${s.attendanceId || s.userId}-${i}`}>
                      <i className="fas fa-lock" />
                      <span className="repair-list-name">{s.userName || s.userId}</span>
                      {' — '}
                      {t(`closeOpen.skippedReason_${s.reason}`, { defaultValue: s.reason })}
                      {s.period && ` — ${s.period.year}/${s.period.month}`}
                    </li>
                  ))}
                </ul>
                {renderPager(results.skippedPagination, 'skipped', skippedPage)}
              </div>
            )}

            {results.failed?.length > 0 && (
              <div className="repair-list-block">
                <ul className="repair-failed-list">
                  {results.failed.map((f, i) => (
                    <li key={`${f.attendanceId || f.userId}-${i}`}>
                      <i className="fas fa-triangle-exclamation" />
                      <span className="repair-list-name">{f.userName || f.userId}</span>
                      {' — '}
                      {f.reason}
                    </li>
                  ))}
                </ul>
                {renderPager(results.failedPagination, 'failed', failedPage)}
              </div>
            )}
          </div>
        )}
      </div>

      <Toast
        show={toast.show}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast(t => ({ ...t, show: false }))}
      />
    </>
  );
}