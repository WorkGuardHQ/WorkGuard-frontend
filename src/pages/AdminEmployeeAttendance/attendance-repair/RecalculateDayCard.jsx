

// import { useState, useCallback } from 'react';
// import { useTranslation } from 'react-i18next';
// import { searchUsers }          from '../../../services/user.api';
// import { getBranchLookup }      from '../../../services/branch.api';
// import { getDepartments }       from '../../../services/department.api';
// import { adminRecalculateDay, adminBulkRecalculateDay } from '../../../services/admin.api';
// import Toast from '../../../components/ui/Toast';
// import { getTodayString } from '../../../helpers/dateHelpers';

// export default function RecalculateDayCard() {
//   const { t, i18n } = useTranslation('attendanceRepair');
//   const isRTL = i18n.language === 'ar';

//   const [mode,       setMode]       = useState('single'); // 'single' | 'bulk'
//   const [bulkBy,     setBulkBy]     = useState('branch'); // 'branch' | 'department'
//  const [date, setDate] =
//   useState(getTodayString());
//   const [submitting, setSubmitting] = useState(false);
//   const [results,    setResults]    = useState(null);

//   // single
//   const [userQuery,    setUserQuery]    = useState('');
//   const [userOptions,  setUserOptions]  = useState([]);
//   const [selectedUser, setSelectedUser] = useState(null);
//   const [userLoading,  setUserLoading]  = useState(false);

//   // bulk
//   const [branches,        setBranches]        = useState([]);
//   const [departments,     setDepartments]     = useState([]);
//   const [selectedBranch,  setSelectedBranch]  = useState('');
//   const [selectedDept,    setSelectedDept]    = useState('');
//   const [bulkDataLoaded,  setBulkDataLoaded]  = useState(false);

//   // toast
//   const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
//   const showToast = (message, type = 'success') =>
//     setToast({ show: true, message, type });

//   // ── User search ──
//   const handleUserSearch = useCallback(async (q) => {
//     setUserQuery(q);
//     if (q.length < 2) { setUserOptions([]); return; }
//     setUserLoading(true);
//     try {
//       const res = await searchUsers(q, '', '', true);
//       setUserOptions(res.data?.data || res.data || []);
//     } catch { setUserOptions([]); }
//     finally  { setUserLoading(false); }
//   }, []);

//   // ── Load bulk data once ──
//   const loadBulkData = useCallback(async () => {
//     if (bulkDataLoaded) return;
//     try {
//       const [br, dp] = await Promise.all([
//         getBranchLookup(),
//         getDepartments({ limit: 100 }),
//       ]);
//        setBranches(Array.isArray(br.data)       ? br.data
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

//   // ── Submit ──
//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!date) return;
//     if (mode === 'single' && !selectedUser) return;
//     if (mode === 'bulk'   && !selectedBranch && !selectedDept) return;

//     setSubmitting(true);
//     setResults(null);
// setSelectedUser(null);
// setUserQuery('');

//     try {
//      if (mode === 'single') {
//   const res = await adminRecalculateDay({
//     userId: selectedUser._id,
//     date,
//   });

//   const data = res.data;

//   if (data?.skipped) {
//   showToast(
//     data.reason === 'not_employed_on_date'
//       ? t('recalculate.skippedNotEmployed')
//       : t('recalculate.skippedGeneric'),
//     'info'
//   );

//   return;
// }

//   showToast(
//     data?.message || t('recalculate.success'),
//     'success'
//   );

// } else {
//         const payload = { date };
//         if (bulkBy === 'branch'     && selectedBranch) payload.branchId     = selectedBranch;
//         if (bulkBy === 'department' && selectedDept)   payload.departmentId = selectedDept;
//         const res = await adminBulkRecalculateDay(payload);
//         setResults(res.data?.results);
//         showToast(t('recalculate.successBulk'), 'success');
//       }
//     } catch (err) {
//       const msg = err.response?.data?.message || t('recalculate.failed', { defaultValue: 'Failed' });
//       if (err.response?.status === 423)
//         showToast(t('recalculate.payrollLocked'), 'error');
//       else
//         showToast(msg, 'error');
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   return (
//     <>
//       <div className="repair-card" dir={isRTL ? 'rtl' : 'ltr'}>
//         <div className="repair-card-header">
//           <i className="fas fa-sync-alt" />
//           <div>
//             <h3>{t('recalculate.title')}</h3>
//             <p>{t('recalculate.description')}</p>
//           </div>
//         </div>

//         <form onSubmit={handleSubmit} className="repair-form">

//           {/* Mode toggle */}
//           <div className="repair-mode-toggle">
//             {['single', 'bulk'].map(m => (
//               <button
//                 key={m}
//                 type="button"
//                 className={`repair-mode-btn ${mode === m ? 'active' : ''}`}
//                 onClick={() => handleModeChange(m)}
//               >
//                 {t(`recalculate.${m}`)}
//               </button>
//             ))}
//           </div>

//           {/* Date */}
//           <div className="repair-field">
//             <label>{t('recalculate.date')}</label>
// <div className="repair-timezone-note">

//   <i className="fas fa-globe" />

//   {t('recalculate.timezoneNote')}

// </div>

//             <input
//               type="date"
//               value={date}
//               max={getTodayString()}
//               onChange={e => setDate(e.target.value)}
//               required
//             />
//           </div>

//           {/* Single — user search */}
//           {mode === 'single' && (
//             <div className="repair-field">
//               <label>{t('recalculate.selectEmployee')}</label>
//               <div className="repair-search-wrap">
//                 <input
//                   type="text"
//                   value={userQuery}
//                   placeholder={t('recalculate.selectEmployee')}
//                   onChange={e => handleUserSearch(e.target.value)}
//                   autoComplete="off"
//                 />
//                 {userLoading && <span className="repair-spinner" />}
//                 {userOptions.length > 0 && (
//                   <ul className="repair-dropdown">
//                    {userOptions.map(u => (
//   <li
//     key={u._id}
//     onClick={() => {
//       setSelectedUser(u);
//       setUserQuery(u.name);
//       setUserOptions([]);
//     }}
//   >
//     <span>{u.name}</span>

//     {u.currentEmploymentStatus &&
//       u.currentEmploymentStatus !== 'active' && (
//         <span className="repair-badge-status">
//           {u.currentEmploymentStatus}
//         </span>
//       )}

//     {u.branches?.length > 1 && (
//       <span className="repair-badge-multi">
//         {t('recalculate.multiBranch')}
//       </span>
//     )}
//   </li>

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

//           {/* Bulk — branch or department */}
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
//                     {t(`recalculate.select${b.charAt(0).toUpperCase() + b.slice(1)}`)}
//                   </button>
//                 ))}
//               </div>

//               {bulkBy === 'branch' && (
                
//                 <div className="repair-field">
//                   <label>{t('recalculate.selectBranch')}</label>
//                   <select value={selectedBranch} onChange={e => setSelectedBranch(e.target.value)} required>
//                     <option value="">{t('recalculate.selectBranch')}</option>
//                     {branches.map(b => (
//                       <option key={b._id} value={b._id}>{b.name}</option>
//                     ))}
//                   </select>
//                 </div>
//               )}

//               {bulkBy === 'department' && (
//                 <div className="repair-field">
//                   <label>{t('recalculate.selectDepartment')}</label>
//                   <select value={selectedDept} onChange={e => setSelectedDept(e.target.value)} required>
//                     <option value="">{t('recalculate.selectDepartment')}</option>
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
//             className="repair-submit-btn"
//             disabled={submitting ||
//               (mode === 'single' && !selectedUser) ||
//               (mode === 'bulk' && !selectedBranch && !selectedDept)}
//           >
//             {submitting
//               ? <><span className="repair-spinner" /> {t('recalculate.submitting')}</>
//               : <><i className="fas fa-sync-alt" /> {t('recalculate.submit')}</>}
//           </button>
//         </form>

//         {/* Results */}
//         {results && (
//           <div className="repair-results">
//             <h4>{t('recalculate.results')}</h4>
//             <div className="repair-results-grid">
//               <div className="repair-result-item total">
//                 <span>{t('recalculate.total')}</span>
//                 <strong>{results.total}</strong>
//               </div>
//               <div className="repair-result-item success">
//                 <span>{t('recalculate.succeeded')}</span>
//                 <strong>{results.success?.length ?? 0}</strong>
//               </div>
//               <div className="repair-result-item skipped">
//                 <span>{t('recalculate.skipped')}</span>
//                 <strong>{results.skipped?.length ?? 0}</strong>
//               </div>
//               <div className="repair-result-item failed">
//                 <span>{t('recalculate.failed')}</span>
//                 <strong>{results.failed?.length ?? 0}</strong>
//               </div>
//             </div>

//             {results.skipped?.length > 0 && (
//               <ul className="repair-skipped-list">
//                 {results.skipped.map((s, i) => (
//                   <li key={i}>
//                     <i className="fas fa-lock" />
//                     {t(`recalculate.skippedReason_${s.reason}`, { defaultValue: s.reason })}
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
import { adminRecalculateDay, adminBulkRecalculateDay } from '../../../services/admin.api';
import Toast from '../../../components/ui/Toast';
import { getTodayString } from '../../../helpers/dateHelpers';

const PAGE_SIZE = 50;

export default function RecalculateDayCard() {
  const { t, i18n } = useTranslation('attendanceRepair');
  const isRTL = i18n.language === 'ar';

  const [mode,       setMode]       = useState('single'); // 'single' | 'bulk'
  const [bulkBy,     setBulkBy]     = useState('branch'); // 'branch' | 'department'
  const [date, setDate] = useState(getTodayString());
  const [submitting, setSubmitting] = useState(false);
  const [results,    setResults]    = useState(null);

  // single
  const [userQuery,    setUserQuery]    = useState('');
  const [userOptions,  setUserOptions]  = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userLoading,  setUserLoading]  = useState(false);

  // bulk
  const [branches,        setBranches]        = useState([]);
  const [departments,     setDepartments]     = useState([]);
  const [selectedBranch,  setSelectedBranch]  = useState('');
  const [selectedDept,    setSelectedDept]    = useState('');
  const [bulkDataLoaded,  setBulkDataLoaded]  = useState(false);

  // toast
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const showToast = (message, type = 'success') =>
    setToast({ show: true, message, type });

  // Page cursors per list — the backend owns pagination, this only tracks
  // which page is currently requested so the pager buttons know their state.
  const [skippedPage, setSkippedPage] = useState(1);
  const [failedPage,  setFailedPage]  = useState(1);

  // Last submitted bulk payload, so paging can re-request the same scope.
  const lastBulkPayloadRef = useRef(null);

  // ── User search ──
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

  // ── Load bulk data once ──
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

  const runBulkRequest = async (payload, { silent = false } = {}) => {
    lastBulkPayloadRef.current = payload;
    if (!silent) setSubmitting(true);
    try {
      const res = await adminBulkRecalculateDay(payload);
      setResults(res.data?.results);
      if (!silent) showToast(t('recalculate.successBulk'), 'success');
    } catch (err) {
      const msg = err.response?.data?.message || t('recalculate.failed', { defaultValue: 'Failed' });
      if (err.response?.status === 423)
        showToast(t('recalculate.payrollLocked'), 'error');
      else
        showToast(msg, 'error');
    } finally {
      if (!silent) setSubmitting(false);
    }
  };

  // Re-fetch the same scope with a different page for a given list.
  const goToPage = async (listKey, nextPage) => {
    if (!lastBulkPayloadRef.current) return;
    if (listKey === 'skipped') setSkippedPage(nextPage);
    if (listKey === 'failed')  setFailedPage(nextPage);

    await runBulkRequest(
      { ...lastBulkPayloadRef.current, page: nextPage, pageSize: PAGE_SIZE },
      { silent: true }
    );
  };

  // ── Submit ──
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!date) return;
    if (mode === 'single' && !selectedUser) return;
    if (mode === 'bulk'   && !selectedBranch && !selectedDept) return;

    setSubmitting(true);
    setResults(null);
    setSkippedPage(1);
    setFailedPage(1);
    setSelectedUser(null);
    setUserQuery('');

    try {
      if (mode === 'single') {
        const res = await adminRecalculateDay({
          userId: selectedUser._id,
          date,
        });

        const data = res.data;

        if (data?.skipped) {
          showToast(
            data.reason === 'not_employed_on_date'
              ? t('recalculate.skippedNotEmployed')
              : t('recalculate.skippedGeneric'),
            'info'
          );
          return;
        }

        showToast(
          data?.message || t('recalculate.success'),
          'success'
        );

      } else {
        const payload = { date, page: 1, pageSize: PAGE_SIZE };
        if (bulkBy === 'branch'     && selectedBranch) payload.branchId     = selectedBranch;
        if (bulkBy === 'department' && selectedDept)   payload.departmentId = selectedDept;
        await runBulkRequest(payload);
      }
    } catch (err) {
      const msg = err.response?.data?.message || t('recalculate.failed', { defaultValue: 'Failed' });
      if (err.response?.status === 423)
        showToast(t('recalculate.payrollLocked'), 'error');
      else
        showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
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
          <i className="fas fa-sync-alt" />
          <div>
            <h3>{t('recalculate.title')}</h3>
            <p>{t('recalculate.description')}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="repair-form">

          {/* Mode toggle */}
          <div className="repair-mode-toggle">
            {['single', 'bulk'].map(m => (
              <button
                key={m}
                type="button"
                className={`repair-mode-btn ${mode === m ? 'active' : ''}`}
                onClick={() => handleModeChange(m)}
              >
                {t(`recalculate.${m}`)}
              </button>
            ))}
          </div>

          {/* Date */}
          <div className="repair-field">
            <label>{t('recalculate.date')}</label>
            <div className="repair-timezone-note">
              <i className="fas fa-globe" />
              {t('recalculate.timezoneNote')}
            </div>

            <input
              type="date"
              value={date}
              max={getTodayString()}
              onChange={e => setDate(e.target.value)}
              required
            />
          </div>

          {/* Single — user search */}
          {mode === 'single' && (
            <div className="repair-field">
              <label>{t('recalculate.selectEmployee')}</label>
              <div className="repair-search-wrap">
                <input
                  type="text"
                  value={userQuery}
                  placeholder={t('recalculate.selectEmployee')}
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

                        {u.branches?.length > 1 && (
                          <span className="repair-badge-multi">
                            {t('recalculate.multiBranch')}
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

          {/* Bulk — branch or department */}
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
                    {t(`recalculate.select${b.charAt(0).toUpperCase() + b.slice(1)}`)}
                  </button>
                ))}
              </div>

              {bulkBy === 'branch' && (
                <div className="repair-field">
                  <label>{t('recalculate.selectBranch')}</label>
                  <select value={selectedBranch} onChange={e => setSelectedBranch(e.target.value)} required>
                    <option value="">{t('recalculate.selectBranch')}</option>
                    {branches.map(b => (
                      <option key={b._id} value={b._id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              )}

              {bulkBy === 'department' && (
                <div className="repair-field">
                  <label>{t('recalculate.selectDepartment')}</label>
                  <select value={selectedDept} onChange={e => setSelectedDept(e.target.value)} required>
                    <option value="">{t('recalculate.selectDepartment')}</option>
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
            className="repair-submit-btn"
            disabled={submitting ||
              (mode === 'single' && !selectedUser) ||
              (mode === 'bulk' && !selectedBranch && !selectedDept)}
          >
            {submitting
              ? <><span className="repair-spinner" /> {t('recalculate.submitting')}</>
              : <><i className="fas fa-sync-alt" /> {t('recalculate.submit')}</>}
          </button>
        </form>

        {/* Results */}
        {results && (
          <div className="repair-results">
            <h4>{t('recalculate.results')}</h4>
            <div className="repair-results-grid">
              <div className="repair-result-item total">
                <span>{t('recalculate.total')}</span>
                <strong>{results.total}</strong>
              </div>
              <div className="repair-result-item success">
                <span>{t('recalculate.succeeded')}</span>
                <strong>{results.successCount ?? results.success?.length ?? 0}</strong>
              </div>
              <div className="repair-result-item skipped">
                <span>{t('recalculate.skipped')}</span>
                <strong>{results.skippedCount ?? results.skipped?.length ?? 0}</strong>
              </div>
              <div className="repair-result-item failed">
                <span>{t('recalculate.failed')}</span>
                <strong>{results.failedCount ?? results.failed?.length ?? 0}</strong>
              </div>
            </div>

            {results.skipped?.length > 0 && (
              <div className="repair-list-block">
                <ul className="repair-skipped-list">
                  {results.skipped.map((s, i) => (
                    <li key={`${s.userId}-${i}`}>
                      <i className="fas fa-lock" />
                      <span className="repair-list-name">{s.userName || s.userId}</span>
                      {' — '}
                      {t(`recalculate.skippedReason_${s.reason}`, { defaultValue: s.reason })}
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
                    <li key={`${f.userId}-${i}`}>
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