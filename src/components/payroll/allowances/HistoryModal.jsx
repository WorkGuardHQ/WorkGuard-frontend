// src/components/payroll/allowances/HistoryModal.jsx
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getAllowanceHistory } from '../../../services/allowance.api';
import { formatYM, describeValue, apiError } from '../../../helpers/allowanceHelpers';
import ModalShell from './ModalShell';

export default function HistoryModal({ assignment: a, onClose }) {
  const { t } = useTranslation('Payroll');
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getAllowanceHistory(a._id)
      .then((r) => { if (!cancelled) setRows(r.data || []); })
      .catch((e) => { if (!cancelled) setError(apiError(e, t('allowance.err.load', 'Failed to load'))); });
    return () => { cancelled = true; };
  }, [a._id]);

  return (
    <ModalShell title={`${t('allowance.history', 'Version history')} — ${a.typeInfo?.name || ''}`} icon="fa-history" onClose={onClose}
      footer={<button className="btn btn-secondary" onClick={onClose}>{t('common.close', 'Close')}</button>}>
      {error && <div className="alert alert-danger small">{error.message}</div>}
      {!rows && !error && <div className="text-center py-4"><span className="spinner-border spinner-border-sm text-primary" /></div>}
      {rows && (
        <div className="table-responsive">
          <table className="table table-sm table-bordered align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>{t('allowance.col.version', 'Version')}</th>
                <th>{t('allowance.col.value', 'Value')}</th>
                <th>{t('allowance.col.period', 'Period')}</th>
                <th>{t('allowance.col.status', 'Status')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r._id} className={r._id === a._id ? 'table-primary' : ''}>
                  <td>v{r.version}</td>
                  <td>
                    {r.excluded
                      ? <span className="badge bg-dark">{t('allowance.excluded', 'Excluded')}</span>
                      : describeValue(r.rules?.calcMethod, r.value, t('allowance.terms.perDaySuffix', '/ day'))}
                  </td>
                  <td className="small">{formatYM(r.fromYM)} → {r.toYM ? formatYM(r.toYM) : t('allowance.open', 'Open')}</td>
                  <td>
                    <span className={`badge ${r.active ? 'bg-success' : 'bg-secondary'}`}>
                      {r.active ? t('allowance.status.active', 'Active') : t('allowance.status.replaced', 'Replaced / cancelled')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </ModalShell>
  );
}