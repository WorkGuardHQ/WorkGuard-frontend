import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { formatDisplayDate, formatCalendarDate } from '../../helpers/timezone';
import { downloadReportFile } from '../../services/report.api';
import { isGlobalAdmin } from '../../helpers/auth';
import { FIELDS, SOURCE_COLOR } from './historyConstants';
//  const FIELDS = [
//   'salary', 'birthDate', 'name', 'email', 'role', 'phone', 'address',
//   'branches', 'departments', 'manager',
//   'workStartTime', 'workEndTime', 'workingDaysNames', 'workingHoursPerDay',
//   'requiredWorkingDays', 'isNightShift', 'workTimezone', 'allowedTransitMinutes',
//   'isFullyRemote', 'allowRemoteAbsence', 'workforceParticipation',
// ];



const LIST_FIELDS = new Set(['branches', 'departments']);
//  const SOURCE_COLOR = { admin: 'primary', bulk_import: 'info', system: 'secondary' };
const PAGE_LIMIT = 15;
const SENSITIVE_FIELDS = ['bankAccount', 'nationalId'];
/* ───── عرض القيم ───── */
function useValueRenderer() {
  const { t } = useTranslation();

  const scalar = (field, v) => {
    if (v === null || v === undefined || v === '') return '—';
    if (field === 'birthDate') return formatCalendarDate(v);           // بدون TZ shift
    if (field === 'salary') return Number(v).toLocaleString();

    if (field === 'paymentMethod') {
    return t(`employeePayment.methods.${v}`);
  }
  
    if (typeof v === 'boolean') return t(v ? 'history.yes' : 'history.no');
    if (Array.isArray(v)) return v.join(', ') || '—';
    return String(v);
  };

  // فروع/أقسام: نعرض المضاف والمشال بدل قايمتين كاملتين
  const listDiff = (row) => {
    const pick = (vals = [], names = []) => new Map(vals.map((id, i) => [id, names[i]]));
    const oldMap = pick(row.oldValue, row.oldNames);
    const newMap = pick(row.newValue, row.newNames);
    const label = (id, map) => map.get(id) || row.meta?.departmentName || t('history.deleted');
    return {
      added:   [...newMap.keys()].filter((id) => !oldMap.has(id)).map((id) => label(id, newMap)),
      removed: [...oldMap.keys()].filter((id) => !newMap.has(id)).map((id) => label(id, oldMap)),
    };
  };

  return { scalar, listDiff };
}

export function ChangeCell({ row }) {
  const { t } = useTranslation();
  const { scalar, listDiff } = useValueRenderer();


  if (row.field === 'managedDepartment') {
  const gained = !!row.newValue;
  return (
    <span className={`badge ${gained ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'}`}>
      {gained ? '+ ' : '− '}
      {t(gained ? 'history.becameManager' : 'history.removedManager', { name: row.meta?.departmentName || t('history.deleted') })}
    </span>
  );
}


if (row.field === 'bankAccount') {
  return (
    <span dir="ltr">
      <span className="text-muted text-decoration-line-through">{row.meta?.oldMasked || '—'}</span>
      <i className="fas fa-arrow-right mx-2 small text-muted" />
      <strong>{row.meta?.newMasked || '—'}</strong>
    </span>
  );
}

if (row.field === 'nationalId') {
  return (
    <span dir="ltr">
      <span className="text-muted text-decoration-line-through">{row.oldValue || '—'}</span>
      <i className="fas fa-arrow-right mx-2 small text-muted" />
      <strong>{row.newValue || '—'}</strong>
    </span>
  );
}

if (row.field === 'salary') {
  const fmt = (v, cur) => (v == null ? '—' : `${Number(v).toLocaleString()}${cur ? ` ${cur}` : ''}`);
  return (
    <span dir="ltr">
      <span className="text-muted text-decoration-line-through">{fmt(row.oldValue, row.meta?.oldCurrency)}</span>
      <i className="fas fa-arrow-right mx-2 small text-muted" />
      <strong>{fmt(row.newValue, row.meta?.newCurrency)}</strong>
    </span>
  );
}

  if (LIST_FIELDS.has(row.field)) {
    const { added, removed } = listDiff(row);
    return (
      <div className="d-flex flex-wrap gap-1">
        {added.map((n) => <span key={`a${n}`} className="badge bg-success-subtle text-success">+ {n}</span>)}
        {removed.map((n) => <span key={`r${n}`} className="badge bg-danger-subtle text-danger">− {n}</span>)}
        {row.meta?.reason === 'department_deleted' && (
          <small className="text-muted">{t('history.departmentDeleted')}</small>
        )}
      </div>
    );
  }

  const oldV = row.oldNames ? row.oldNames.filter(Boolean).join(', ') || '—' : scalar(row.field, row.oldValue);
  const newV = row.newNames ? row.newNames.filter(Boolean).join(', ') || '—' : scalar(row.field, row.newValue);

  
  return (
    <span dir="auto">
      <span className="text-muted text-decoration-line-through">{oldV}</span>
      <i className="fas fa-arrow-right mx-2 small text-muted" />
      <strong>{newV}</strong>
    </span>
  );
}

/* ───── المكوّن ───── */
export default function HistoryTimeline({ fetcher, entityId, fields = FIELDS, exportUrl  }) {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [field, setField] = useState('');
  const [state, setState] = useState({ rows: [], pagination: null, tz: 'UTC', loading: true, error: false });

    const [exporting, setExporting] = useState(false);

     const handleExport = async () => {
    setExporting(true);
    try {
      const qs = new URLSearchParams({ format: 'excel', ...(field && { field }) });
      await downloadReportFile(`${exportUrl}?${qs}`);   // الاسم من Content-Disposition
    } finally { setExporting(false); }
  };

  useEffect(() => { setPage(1); }, [field, entityId]);

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: false }));

    fetcher(entityId, { page, limit: PAGE_LIMIT, field: field || undefined })
      .then((res) => {
        if (cancelled) return;
        const { data, pagination, timezone } = res.data;
        setState({ rows: data, pagination, tz: timezone || 'UTC', loading: false, error: false });
      })
      .catch(() => !cancelled && setState((s) => ({ ...s, loading: false, error: true })));

    return () => { cancelled = true; };       // يمنع stale response
  }, [fetcher, entityId, page, field]);

  const { rows, pagination, tz, loading, error } = state;

  return (
    <div className="history-timeline">
      <div className="d-flex justify-content-end gap-2 mb-2">

         {exportUrl && (
    <button type="button" className="btn btn-sm btn-outline-success" disabled={exporting} onClick={handleExport}>
      <i className={`fas ${exporting ? 'fa-spinner fa-spin' : 'fa-file-excel'} me-1`} />
      {t('history.export')}
    </button>
  )}
  
        <select className="form-select form-select-sm w-auto" value={field} onChange={(e) => setField(e.target.value)}>
          <option value="">{t('history.allFields')}</option>
      

          {fields.filter((f) => !SENSITIVE_FIELDS.includes(f) || isGlobalAdmin()).map((f) => (
  <option key={f} value={f}>{t(`history.fields.${f}`)}</option>
))}

        </select>
      </div>

      {loading && <div className="text-center py-3"><div className="spinner-border spinner-border-sm" /></div>}
      {error && <div className="alert alert-danger py-2">{t('history.loadFailed')}</div>}
      {!loading && !error && rows.length === 0 && <p className="text-muted text-center py-3 mb-0">{t('history.empty')}</p>}

      {!loading && rows.length > 0 && (
        <div className="table-responsive">
          <table className="table table-sm align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>{t('history.when')} <small className="text-muted">({tz})</small></th>
                <th>{t('history.field')}</th>
                <th>{t('history.change')}</th>
                <th>{t('history.by')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r._id}>
                  <td className="text-nowrap small">
                    {formatDisplayDate(r.createdAt, tz, { hour: '2-digit', minute: '2-digit', hour12: false })}
                  </td>
                  <td className="fw-semibold">{t(`history.fields.${r.field}`)}</td>
                  <td><ChangeCell row={r} /></td>
                  <td className="small">
                    {r.changedByName || '—'}
                    <span className={`badge ms-1 bg-${SOURCE_COLOR[r.source] || 'secondary'}-subtle text-${SOURCE_COLOR[r.source] || 'secondary'}`}>
                      {t(`history.source.${r.source}`)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagination?.pages > 1 && (
        <div className="up-pagination mt-2">
          <button className="up-page-btn" disabled={page === 1} onClick={() => setPage((p) => p - 1)}><i className="fas fa-chevron-left" /></button>
          <span className="up-page-info">{page} / {pagination.pages}</span>
          <button className="up-page-btn" disabled={page === pagination.pages} onClick={() => setPage((p) => p + 1)}><i className="fas fa-chevron-right" /></button>
        </div>
      )}
    </div>
  );
}