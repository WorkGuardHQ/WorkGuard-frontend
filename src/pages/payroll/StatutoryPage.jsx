// import { useCallback, useEffect, useState } from 'react';
// import { isGlobalAdmin } from '../../helpers/auth';
// import { getBranchLookup } from '../../services/branch.api';
// import * as api from '../../services/statutory.api';
// import SchemeEditor from '../../components/payroll/statutory/SchemeEditor';
// import AssignmentModal from '../../components/payroll/statutory/AssignmentModal';
// import { ymToInput, errText, useSt } from '../../components/payroll/statutory/shared';
// import Toast from '../../components/ui/Toast';

// export default function StatutoryPage() {
//   const tr = useSt();
//   const [tab, setTab] = useState('schemes');
//   const [schemes, setSchemes] = useState([]);
//   const [assignments, setAssignments] = useState([]);
//   const [history, setHistory] = useState(false);
//   const [branches, setBranches] = useState([]);
//   const [editor, setEditor] = useState(null);
//   const [adding, setAdding] = useState(false);
//   const [confirm, setConfirm] = useState(null);
//   const [toast, setToast] = useState('');
//   const [period, setPeriod] = useState(() => new Date().toISOString().slice(0, 7));
//   const [report, setReport] = useState([]);
//   const allowed = isGlobalAdmin();

//   const load = useCallback(async () => {
//     try {
//       const [s, a] = await Promise.all([api.getSchemes(history), api.getStatutoryAssignments(history)]);
//       setSchemes(s.data); setAssignments(a.data);
//     } catch (e) { setToast(errText(e, 'Failed to load', tr)); }
//   }, [history, tr]);

//   useEffect(() => { if (allowed) load(); }, [allowed, load]);

//   useEffect(() => {
//     if (!allowed) return;
//     getBranchLookup().then((r) => setBranches(r.data.data || [])).catch(() => {});
//   }, [allowed]);

//   useEffect(() => {
//     if (!allowed || tab !== 'report' || !period) return undefined;
//     let cancelled = false;
//     const [year, month] = period.split('-').map(Number);
//     setReport([]);
//     api.getStatutoryReport({ year, month })
//       .then((r) => { if (!cancelled) setReport(r.data); })
//       .catch((e) => setToast(errText(e, 'Failed to load report', tr)));
//     return () => { cancelled = true; };
//   }, [allowed, tab, period, tr]);

//   if (!allowed) return <div className="container mt-4 alert alert-danger">{tr('Global Admin only')}</div>;

//   const table = (head, rows) => (
//     <div className="table-responsive">
//       <table className="table table-bordered table-sm align-middle">
//         <thead className="table-light"><tr>{head.map((h) => <th key={h}>{tr(h)}</th>)}</tr></thead>
//         <tbody>{rows.length ? rows : <tr><td colSpan={head.length} className="text-center text-muted">{tr('No data')}</td></tr>}</tbody>
//       </table>
//     </div>
//   );
//   const range = (x) => `${ymToInput(x.fromYM)} → ${ymToInput(x.toYM) || tr('open')}`;
//   const cancelledNote = (x) => (
//     <span className="small text-muted">{tr('Cancelled')}: {x.cancelledBy?.name} {x.cancelledAt?.slice(0, 10)}</span>
//   );

//   return (
//     <div className="container-fluid mt-3">
//       <h3>{tr('Tax & social insurance')}</h3>
//       <div className="alert alert-warning py-2 small">{tr('hint.disclaimer')}</div>
//       <div className="alert alert-light border py-2 small">{tr('hint.steps')}</div>
//       <label className="form-check small mb-2">
//         <input type="checkbox" className="form-check-input" checked={history} onChange={(e) => setHistory(e.target.checked)} />
//         <span className="form-check-label">{tr('Show cancelled and replaced')}</span>
//       </label>
//       <ul className="nav nav-tabs mb-3">
//         {[['schemes', 'Schemes'], ['assignments', 'Assignments'], ['report', 'Monthly report']].map(([k, l]) => (
//           <li className="nav-item" key={k}>
//             <button type="button" className={`nav-link ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>{tr(l)}</button>
//           </li>
//         ))}
//       </ul>

//       {tab === 'schemes' && (editor ? (
//         <SchemeEditor source={editor.source} onClose={() => setEditor(null)}
//           onSaved={() => { setEditor(null); load(); }} />
//       ) : (
//         <>
//           <button type="button" className="btn btn-primary btn-sm mb-2" onClick={() => setEditor({ source: null })}>{tr('New scheme')}</button>
//           {table(['Code', 'Name', 'Kind', 'Currency', 'Period', 'Actions'], schemes.map((s) => (
//             <tr key={s._id} className={s.active ? '' : 'table-secondary'}>
//               <td>{s.code}</td><td>{s.name}</td><td>{tr(s.kind)}</td><td>{s.currency}</td><td>{range(s)}</td>
//               <td>
//                 {s.active ? (
//                   <>
//                     <button type="button" className="btn btn-sm btn-outline-primary me-1"
//                       onClick={() => setEditor({ source: s })}>{tr('New version')}</button>
//                     <button type="button" className="btn btn-sm btn-outline-danger"
//                       onClick={() => setConfirm({ label: tr('Cancel {{code}} version?', { code: s.code }), fn: () => api.cancelScheme(s._id) })}>
//                       {tr('Cancel')}
//                     </button>
//                   </>
//                 ) : cancelledNote(s)}
//               </td>
//             </tr>
//           )))}
//         </>
//       ))}

//       {tab === 'assignments' && (
//         <>
//           <button type="button" className="btn btn-primary btn-sm mb-2" onClick={() => setAdding(true)}>{tr('New assignment')}</button>
//           {table(['Type', 'Applies to', 'Schemes', 'Period', 'Actions'], assignments.map((a) => (
//             <tr key={a._id} className={a.active ? '' : 'table-secondary'}>
//               <td>{tr(a.kind)}</td>
//               <td>{a.scope === 'global' ? tr('Whole company') : `${tr(a.scope)}: ${a.scopeName || tr('(deleted)')}`}</td>
//               <td>{a.excluded ? tr('Exempt') : a.schemeCodes.join(', ')}</td>
//               <td>{range(a)}</td>
//               <td>
//                 {a.active ? (
//                   <button type="button" className="btn btn-sm btn-outline-danger"
//                     onClick={() => setConfirm({ label: tr('Cancel this assignment?'), fn: () => api.cancelStatutoryAssignment(a._id) })}>
//                     {tr('Cancel')}
//                   </button>
//                 ) : cancelledNote(a)}
//               </td>
//             </tr>
//           )))}
//         </>
//       )}

//       {tab === 'report' && (
//         <>
//           <input type="month" className="form-control form-control-sm w-auto mb-2" value={period}
//             onChange={(e) => setPeriod(e.target.value)} />
//           <div className="small text-muted mb-2">{tr('Approved payrolls only.')}</div>
//           {table(['Currency', 'Scheme', 'Item', 'Employees', 'Employee share', 'Employer share'], report.map((r) => (
//             <tr key={`${r.currency}-${r.scheme}-${r.code}`}>
//               <td>{r.currency}</td><td>{r.scheme}</td><td>{r.code === 'TAX' ? tr('Income tax') : r.name}</td>
//               <td>{r.employees}</td><td>{r.employee.toFixed(2)}</td><td>{r.employer.toFixed(2)}</td>
//             </tr>
//           )))}
//         </>
//       )}

//       {adding && (
//         <AssignmentModal schemes={schemes.filter((s) => s.active)} branches={branches}
//           onClose={() => setAdding(false)} onSaved={() => { setAdding(false); load(); }} />
//       )}
//       {confirm && (
//         <Toast show type="warning" message={confirm.label} confirmText={tr('Confirm')} cancelText={tr('Back')}
//           onClose={() => setConfirm(null)}
//           onConfirm={async () => {
//             try { await confirm.fn(); await load(); }
//             catch (e) { setToast(errText(e, 'Failed', tr)); }
//             setConfirm(null);
//           }} />
//       )}
//       {toast && <Toast show type="error" message={toast} onClose={() => setToast('')} />}
//     </div>
//   );
// }

import { useEffect, useState } from 'react';
import { isGlobalAdmin } from '../../helpers/auth';
import { getBranchLookup } from '../../services/branch.api';
import * as api from '../../services/statutory.api';
import SchemeEditor from '../../components/payroll/statutory/SchemeEditor';
import AssignmentModal from '../../components/payroll/statutory/AssignmentModal';
import SchemeDetailsModal from '../../components/payroll/statutory/SchemeDetailsModal';
import Calculator from '../../components/payroll/statutory/Calculator';
import Guide from '../../components/payroll/statutory/Guide';
import { ymToInput, errText, useSt } from '../../components/payroll/statutory/shared';
import ReportTab from '../../components/payroll/statutory/ReportTab';

import Toast from '../../components/ui/Toast';

const TABS = [['guide', 'Guide'], ['schemes', 'Schemes'], ['assignments', 'Assignments'], ['calculator', 'Calculator'], ['report', 'Monthly report']];
const NO_FILTERS = { kind: '', status: 'active', q: '', scope: '', page: 1 };

export default function StatutoryPage() {
  const tr = useSt();
  const allowed = isGlobalAdmin();
  const [tab, setTab] = useState('schemes');
  const [filters, setFilters] = useState(NO_FILTERS);
  const [list, setList] = useState({ data: [] });
  const [allSchemes, setAllSchemes] = useState([]);
  const [branches, setBranches] = useState([]);
  const [tick, setTick] = useState(0);
  const [editor, setEditor] = useState(null);
  const [adding, setAdding] = useState(false);
  const [view, setView] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [toast, setToast] = useState('');
  const [period, setPeriod] = useState(() => new Date().toISOString().slice(0, 7));
  const [wholeYear, setWholeYear] = useState(false);
  const [report, setReport] = useState([]);
  const reload = () => setTick((t) => t + 1);
  const fail = (fallback) => (e) => setToast(errText(e, fallback, tr));
  const patch = (p) => setFilters((f) => ({ ...f, page: 1, ...p }));

  useEffect(() => {
    if (!allowed) return;
    getBranchLookup().then((r) => setBranches(r.data.data || [])).catch(() => {});
  }, [allowed]);

  useEffect(() => {
    if (allowed) api.getSchemes().then((r) => setAllSchemes(r.data)).catch(fail('Failed to load'));
  }, [allowed, tick]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!allowed || !['schemes', 'assignments'].includes(tab)) return undefined;
    let off = false;
    setList({ data: [] });
    const fetcher = tab === 'schemes' ? api.getSchemes : api.getStatutoryAssignments;
    const timer = setTimeout(() => fetcher(filters)
      .then((r) => { if (!off) setList({ ...r, tab }); })
      .catch(fail('Failed to load')), 300);
    return () => { off = true; clearTimeout(timer); };
  }, [allowed, tab, filters, tick]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!allowed || tab !== 'report' || !period) return undefined;
    let off = false;
    const [year, month] = period.split('-').map(Number);
    setReport([]);
    api.getStatutoryReport({ year, month }).then((r) => { if (!off) setReport(r.data); }).catch(fail('Failed to load report'));
    return () => { off = true; };
  }, [allowed, tab, period]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!allowed) return <div className="container mt-4 alert alert-danger">{tr('Global Admin only')}</div>;

  const exportExcel = async () => {
    const [year, month] = period.split('-').map(Number);
    try {
      const res = await api.exportStatutoryReport(wholeYear ? { year } : { year, month });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url; a.download = `tax_insurance_${wholeYear ? year : period}.xlsx`; a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      const body = e.response?.data instanceof Blob ? JSON.parse(await e.response.data.text()) : null;
      setToast(body?.message || tr('Failed'));
    }
  };

  const table = (head, rows) => (
    <div className="table-responsive">
      <table className="table table-bordered table-sm align-middle">
        <thead className="table-light"><tr>{head.map((h) => <th key={h}>{tr(h)}</th>)}</tr></thead>
        <tbody>{rows.length ? rows : <tr><td colSpan={head.length} className="text-center text-muted">{tr('No data')}</td></tr>}</tbody>
      </table>
    </div>
  );
  const select = (key, options) => (
    <select className="form-select form-select-sm w-auto" value={filters[key]} onChange={(e) => patch({ [key]: e.target.value })}>
      {options.map(([v, l]) => <option key={v} value={v}>{tr(l)}</option>)}
    </select>
  );
  const range = (x) => `${ymToInput(x.fromYM)} → ${ymToInput(x.toYM) || tr('open')}`;
  const cancelled = (x) => <span className="small text-muted">{tr('Cancelled')}: {x.cancelledBy?.name} {x.cancelledAt?.slice(0, 10)}</span>;
  const cancelBtn = (label, fn) => (
    <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setConfirm({ label, fn })}>{tr('Cancel')}</button>
  );
  const rows = list.tab === tab ? list.data : [];
  const pages = list.pagination?.pages || 1;

  return (
    <div className="container-fluid mt-3">
      <h3>{tr('Tax & social insurance')}</h3>
      <div className="alert alert-warning py-2 small">{tr('hint.disclaimer')}</div>
      <ul className="nav nav-tabs mb-3">
        {TABS.map(([k, l]) => (
          <li className="nav-item" key={k}>
            <button type="button" className={`nav-link ${tab === k ? 'active' : ''}`}
              onClick={() => { setTab(k); setFilters(NO_FILTERS); setEditor(null); }}>{tr(l)}</button>
          </li>
        ))}
      </ul>

      {tab === 'guide' && <Guide />}
      {tab === 'calculator' && <Calculator schemes={allSchemes} />}
      {tab === 'schemes' && editor && (
        <SchemeEditor source={editor.source} onClose={() => setEditor(null)} onSaved={() => { setEditor(null); reload(); }} />
      )}

      {((tab === 'schemes' && !editor) || tab === 'assignments') && (
        <>
          <div className="d-flex flex-wrap gap-2 mb-2">
            <button type="button" className="btn btn-primary btn-sm"
              onClick={() => (tab === 'schemes' ? setEditor({ source: null }) : setAdding(true))}>
              {tr(tab === 'schemes' ? 'New scheme' : 'New assignment')}
            </button>
            {tab === 'schemes' && (
              <input className="form-control form-control-sm w-auto" placeholder={tr('Search code or name')}
                value={filters.q} onChange={(e) => patch({ q: e.target.value })} />
            )}
            {select('kind', [['', 'All types'], ['INSURANCE', 'INSURANCE'], ['TAX', 'TAX']])}
            {tab === 'assignments' && select('scope', [['', 'All scopes'], ['global', 'global'], ['branch', 'branch'], ['user', 'user']])}
            {select('status', [['active', 'Active'], ['cancelled', 'Cancelled'], ['all', 'All']])}
          </div>

          {tab === 'schemes' ? table(['Code', 'Name', 'Kind', 'Currency', 'Period', 'Actions'], rows.map((s) => (
            <tr key={s._id} className={s.active ? '' : 'table-secondary'}>
              <td>{s.code}</td><td>{s.name}</td><td>{tr(s.kind)}</td><td>{s.currency}</td><td>{range(s)}</td>
              <td className="d-flex gap-1">
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setView({ id: s._id })}>{tr('Details')}</button>
                {s.active ? (
                  <>
                    <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setEditor({ source: s })}>{tr('New version')}</button>
                    {cancelBtn(tr('Cancel {{code}} version?', { code: s.code }), () => api.cancelScheme(s._id))}
                  </>
                ) : cancelled(s)}
              </td>
            </tr>
          ))) : table(['Type', 'Applies to', 'Schemes', 'Period', 'Actions'], rows.map((a) => (
            <tr key={a._id} className={a.active ? '' : 'table-secondary'}>
              <td>{tr(a.kind)}</td>
              <td>{a.scope === 'global' ? tr('Whole company') : `${tr(a.scope)}: ${a.scopeName || tr('(deleted)')}`}</td>
              <td>{a.excluded ? tr('Exempt') : a.schemeCodes?.map((code) => (
                <button type="button" key={code} className="btn btn-link btn-sm p-0 me-2" onClick={() => setView({ code })}>{code}</button>
              ))}</td>
              <td>{range(a)}</td>
              <td>{a.active ? cancelBtn(tr('Cancel this assignment?'), () => api.cancelStatutoryAssignment(a._id)) : cancelled(a)}</td>
            </tr>
          )))}

          {pages > 1 && (
            <div className="d-flex gap-2 align-items-center">
              <button type="button" className="btn btn-sm btn-outline-secondary" disabled={filters.page <= 1}
                onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}>{tr('Previous')}</button>
              <span className="small">{filters.page} / {pages}</span>
              <button type="button" className="btn btn-sm btn-outline-secondary" disabled={filters.page >= pages}
                onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}>{tr('Next')}</button>
            </div>
          )}
        </>
      )}

      {/* {tab === 'report' && (
        <>
          <div className="d-flex flex-wrap gap-2 align-items-center mb-2">
            <input type="month" className="form-control form-control-sm w-auto" value={period} onChange={(e) => setPeriod(e.target.value)} />
            <label className="form-check small mb-0">
              <input type="checkbox" className="form-check-input" checked={wholeYear} onChange={(e) => setWholeYear(e.target.checked)} />
              <span className="form-check-label">{tr('Whole year')}</span>
            </label>
            <button type="button" className="btn btn-success btn-sm" onClick={exportExcel}>{tr('Export Excel')}</button>
          </div>
          <div className="small text-muted mb-2">{tr('Approved payrolls only.')}</div>
          {table(['Currency', 'Scheme', 'Item', 'Employees', 'Employee share', 'Employer share'], report.map((r) => (
            <tr key={`${r.currency}-${r.scheme}-${r.code}`}>
              <td>{r.currency}</td><td>{r.scheme}</td><td>{r.code === 'TAX' ? tr('Income tax') : r.name}</td>
              <td>{r.employees}</td><td>{r.employee.toFixed(2)}</td><td>{r.employer.toFixed(2)}</td>
            </tr>
          )))}
        </>
      )} */}


{tab === 'report' && <ReportTab branches={branches} />}

      {adding && <AssignmentModal schemes={allSchemes} branches={branches} onClose={() => setAdding(false)}
        onSaved={() => { setAdding(false); reload(); }} />}
      {view && <SchemeDetailsModal query={view} onClose={() => setView(null)} />}
      {confirm && (
        <Toast show type="warning" message={confirm.label} confirmText={tr('Confirm')} cancelText={tr('Back')}
          onClose={() => setConfirm(null)}
          onConfirm={async () => {
            try { await confirm.fn(); reload(); } catch (e) { fail('Failed')(e); }
            setConfirm(null);
          }} />
      )}
      {toast && <Toast show type="error" message={toast} onClose={() => setToast('')} />}
    </div>
  );
}