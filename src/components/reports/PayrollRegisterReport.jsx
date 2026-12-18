import { useState, useEffect, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { getPayrollRegister, exportPayrollRegister, parseBlobError } from '../../services/report.api';
import { formatMoney } from '../../helpers/currency';
import PayrollBatches from './PayrollBatches';
import ModalShell from '../payroll/advances/ModalShell';
import AttachmentPanel from '../attachments/AttachmentPanel';
import { isGlobalAdmin } from '../../helpers/auth';
import '../../style/Reports.css';

const NOW = new Date();
const YEARS = Array.from({ length: 6 }, (_, i) => NOW.getFullYear() - i);
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

export default function PayrollRegisterReport({ branches = [], departments = [], adminScope, onError, initialYear, initialMonth  }) {
  const { t, i18n } = useTranslation('companyReport');
  const isGlobal = isGlobalAdmin();
  const locked = adminScope?.type === 'BRANCH';
  const allowed = useMemo(() => {
    const ids = (adminScope?.branches || []).map(String);
    return locked ? branches.filter((b) => ids.includes(String(b._id))) : branches;
  }, [branches, adminScope, locked]);

  // const [f, setF] = useState({ year: NOW.getFullYear(), month: NOW.getMonth() + 1, branchId: '', departmentId: '', currency: '', includeBank: false });

  const [f, setF] = useState({ year: initialYear || NOW.getFullYear(), month: initialMonth || NOW.getMonth() + 1, branchId: '', departmentId: '', currency: '', includeBank: false });
const [exportCount, setExportCount] = useState(0);

  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
const [proofRun, setProofRun] = useState(null);
  const set = (k, v) => { setF((p) => ({ ...p, [k]: v })); setPage(1); setConfirmed(false); };

  const params = useCallback(() => ({
    year: f.year, month: f.month,
    ...(f.branchId && { branchId: f.branchId }),
    ...(f.departmentId && { departmentId: f.departmentId }),
    ...(f.currency && { currency: f.currency }),
  }), [f]);

  useEffect(() => {
    let off = false;
    setLoading(true);
    getPayrollRegister({ ...params(), page, limit: 25 })
      .then((r) => !off && setData(r.data))
      .catch((e) => { if (!off) { setData(null); onError?.(e.response?.data?.message || t('errors.fetchFailed')); } })
      .finally(() => !off && setLoading(false));
    return () => { off = true; };
  }, [params, page]); // eslint-disable-line react-hooks/exhaustive-deps

  const dupes = data?.warnings?.previouslyExportedCount || 0;
  const needConfirm = dupes > 0 && !confirmed;
  const w = data?.warnings || {};

  const reload = () => getPayrollRegister({ ...params(), page, limit: 25 }).then((r) => setData(r.data)).catch(() => {});

  const doExport = async () => {
    setExporting(true);
    try {
      await exportPayrollRegister({ ...params(), includeBank: isGlobal && f.includeBank, confirmReexport: confirmed });
      setExportCount((n) => n + 1);
      reload();
   // يحدّث علامات "exported before"
      setConfirmed(false);
    } catch (e) {
      const body = await parseBlobError(e);
      onError?.(body?.message || t('errors.downloadFailed'));
    } finally { setExporting(false); }
  };

  return (
    <div>
      <div className="report-filters-card">
        <div className="filter-row">
          <div className="filter-group"><label>{t('filters.year')}</label>
            <select value={f.year} onChange={(e) => set('year', Number(e.target.value))}>{YEARS.map((y) => <option key={y}>{y}</option>)}</select></div>
          <div className="filter-group"><label>{t('filters.month')}</label>
            <select value={f.month} onChange={(e) => set('month', Number(e.target.value))}>{MONTHS.map((m) => <option key={m} value={m}>{t(`months.${m}`)}</option>)}</select></div>
          <div className="filter-group"><label>{t('register.payrollBranch')}</label>
            <select value={f.branchId} onChange={(e) => set('branchId', e.target.value)}>
              {!locked && <option value="">{t('filters.allBranches')}</option>}
              {locked && <option value="">{t('register.myBranches')}</option>}
              {allowed.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
            </select></div>
          <div className="filter-group"><label>{t('filters.department')}</label>
            <select value={f.departmentId} onChange={(e) => set('departmentId', e.target.value)}>
              <option value="">{t('filters.allDepts')}</option>
              {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
            </select></div>
          {data?.groups?.length > 1 && (
            <div className="filter-group"><label>{t('register.currency')}</label>
              <select value={f.currency} onChange={(e) => set('currency', e.target.value)}>
                <option value="">{t('register.allCurrencies')}</option>
                {data.groups.map((g) => <option key={g.currency} value={g.currency}>{g.currency}</option>)}
              </select></div>
          )}
          <div className="filter-actions">
            {isGlobal && (
              <button type="button" className={`approved-toggle ${f.includeBank ? 'active' : ''}`} onClick={() => set('includeBank', !f.includeBank)}>
                <i className={`fa-solid ${f.includeBank ? 'fa-square-check' : 'fa-square'}`} /> {t('register.includeBank')}
              </button>
            )}
            <button type="button" className="btn-download excel" disabled={exporting || loading || !data?.pagination?.total || needConfirm} onClick={doExport}>
              <i className={`fa-solid ${exporting ? 'fa-spinner fa-spin' : 'fa-file-excel'}`} />
              <span className="d-none d-sm-inline">{t('register.export')}</span>
            </button>
          </div>
        </div>
      </div>


<PayrollBatches year={f.year} month={f.month} refreshKey={exportCount} />

      {loading && <div className="report-loading"><i className="fa-solid fa-spinner fa-spin fa-lg" /> {t('filters.generating')}</div>}

      {!loading && data && (
        <>
          {/* تحذيرات */}
          {w.draftCount > 0 && <div className="alert alert-warning py-2 small">{t('register.warnDraft', { n: w.draftCount })}</div>}
          {w.legacyUnassigned > 0 && <div className="alert alert-warning py-2 small">{t('register.warnLegacy', { n: w.legacyUnassigned })}</div>}
          {w.missingCurrency > 0 && <div className="alert alert-danger py-2 small">{t('register.warnCurrency', { n: w.missingCurrency })}</div>}
          {data.infoOnlyCount > 0 && <div className="alert alert-info py-2 small">{t('register.infoOnly', { n: data.infoOnlyCount })}</div>}
          {dupes > 0 && (
            <div className="alert alert-danger py-2 small">
              <strong>{t('register.warnExported', { n: dupes })}</strong>
              <ul className="mb-1 mt-1">
                {w.previouslyExported.slice(0, 5).map((e) => <li key={e.runId}>{e.code} {e.name} — {e.reference}</li>)}
              </ul>
              <div className="form-check">
                <input id="regConfirm" type="checkbox" className="form-check-input" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
                <label htmlFor="regConfirm" className="form-check-label">{t('register.confirmReexport')}</label>
              </div>
            </div>
          )}

          {/* إجماليات لكل عملة */}
          <div className="kpi-grid">
            {data.groups.map((g) => (
              <div key={g.currency} className="kpi-card green">
                <div className="kpi-label">{g.currency} · {g.count} {t('meta.employees')} ({g.multiBranchCount} {t('register.multi')})</div>
                <div className="kpi-value">{formatMoney(g.totals.net, g.currency === 'UNSET' ? undefined : g.currency, i18n.language)}</div>
                <small className="text-muted">{t('register.deductions')}: {g.totals.totalDeductions.toLocaleString()}</small>
              </div>
            ))}
          </div>

          {/* الصفوف */}
          {data.rows.length === 0 ? (
            <div className="report-empty"><i className="fa-solid fa-file-invoice-dollar" /><p>{t('register.empty')}</p></div>
          ) : (
            <div className="report-table-wrap">
              <table className="report-table">
                <thead><tr>
                  <th>{t('register.code')}</th><th>{t('table.name')}</th><th>{t('table.branch')}</th>
                  <th>{t('register.payrollBranch')}</th><th>{t('table.baseSalary')}</th>
                  <th>{t('table.deductions')}</th><th>{t('register.net')}</th>
                  
                  <th>{t('register.batch')}</th>
                  <th>{t('register.proof', 'Proof')}</th>



                </tr>
                
                </thead>
                <tbody>
                  {data.rows.map((r) => (
                    <tr key={r.runId} className={r.exportedBefore ? 'table-warning' : ''}>
                      <td dir="ltr">{r.code || '—'}</td>
                      <td className="text-start">{r.name}{r.isMulti && <span className="badge bg-secondary ms-1">{t('register.multi')}</span>}</td>
                      <td className="text-start">{r.branches}</td>
                      <td>{r.payrollBranchName}</td>
                      <td>{formatMoney(r.m.base, r.currency || undefined, i18n.language)}</td>
                      <td>{formatMoney(r.m.totalDeductions, r.currency || undefined, i18n.language)}</td>
                      <td className="fw-bold">{formatMoney(r.m.net, r.currency || undefined, i18n.language)}</td>
                      <td dir="ltr">{r.exportedBefore || '—'}</td>

                      <td>
  <button className={`btn btn-sm ${r.proofCount ? 'btn-success' : 'btn-outline-secondary'}`} onClick={() => setProofRun(r)}>
    <i className="fa-solid fa-paperclip" /> {r.proofCount || ''}
  </button>
</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {data.pagination.pages > 1 && (
            <div className="d-flex justify-content-between align-items-center mt-3">
              <span className="et-pagination-meta">{data.pagination.total} | {page} / {data.pagination.pages}</span>
              <div className="d-flex gap-1">
                <button className="btn btn-sm btn-outline-secondary" disabled={page === 1} onClick={() => setPage((p) => p - 1)}><i className="fa-solid fa-chevron-left" /></button>
                <button className="btn btn-sm btn-outline-secondary" disabled={page >= data.pagination.pages} onClick={() => setPage((p) => p + 1)}><i className="fa-solid fa-chevron-right" /></button>
                
              </div>
              
            </div>
          )}
        </>
      )}
      {proofRun && (
  <ModalShell title={`${proofRun.code || ''} ${proofRun.name}`} onClose={() => { setProofRun(null); reload(); }}
    footer={<button className="btn btn-secondary ms-auto" onClick={() => { setProofRun(null); reload(); }}>{t('register.close', 'Close')}</button>}>
    <AttachmentPanel subjectType="payrollRun" subjectId={proofRun.runId} categories={['payroll_run_proof']} title="Payment proof" />
  </ModalShell>
)}
    </div>
  );
}