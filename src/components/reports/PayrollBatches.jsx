import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import AttachmentPanel from '../attachments/AttachmentPanel';
import { listPayrollBatches } from '../../services/attachment.api';
import { formatDisplayDate } from '../../helpers/timezone';

export default function PayrollBatches({ year, month, refreshKey = 0, tz = Intl.DateTimeFormat().resolvedOptions().timeZone }) {
  const { t } = useTranslation('Attachments');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(null);

  const load = useCallback(async () => {
    try { const r = await listPayrollBatches({ year, month }); setRows(r.data || []); }
    catch { setRows([]); } finally { setLoading(false); }
  }, [year, month]);

  useEffect(() => { setLoading(true); load(); }, [load, refreshKey]);

  return (
    <div className="card mb-4 border-0 shadow-sm">
      <div className="card-header bg-white border-0 py-3">
        <h5 className="mb-0 fw-semibold">
          <i className="fas fa-receipt me-2 text-primary" />{t('payrollBatches.title', { defaultValue: 'Export batches & payment proof' })}
        </h5>
        <div className="text-muted small mt-1">{t('payrollBatches.hint', { defaultValue: 'Attach the bank transfer receipt to the batch it belongs to.' })}</div>
      </div>
      <div className="card-body pt-0">
        {loading ? <div className="text-center py-3"><span className="spinner-border spinner-border-sm" /></div>
          : rows.length === 0 ? <div className="text-muted text-center py-3">{t('payrollBatches.empty', { defaultValue: 'No exports for this period yet' })}</div>
          : rows.map((b) => (
            <div key={b._id} className="border rounded mb-2">
              <button type="button" className="btn w-100 text-start d-flex flex-wrap align-items-center gap-2 py-2"
                onClick={() => setOpen(open === b._id ? null : b._id)}>
                <strong className="font-monospace">{b.reference}</strong>
                <span className="text-muted small">{formatDisplayDate(b.createdAt, tz)}</span>
                <span className="text-muted small">· {b.employeesCount} {t('payrollBatches.employees', { defaultValue: 'employees' })}</span>
                {b.exportedByName && <span className="text-muted small">· {b.exportedByName}</span>}
                <span className={`badge ms-auto ${b.proofCount ? 'bg-success' : 'bg-warning text-dark'}`}>
                  {b.proofCount ? t('payrollBatches.proofs', { count: b.proofCount, defaultValue: `${b.proofCount} proof(s)` }) : t('payrollBatches.noProof', { defaultValue: 'No proof' })}
                </span>
                <i className={`fas fa-chevron-${open === b._id ? 'up' : 'down'} text-muted`} />
              </button>
              {open === b._id && (
                <div className="px-3 pb-2">
                  <AttachmentPanel subjectType="payrollExport" subjectId={b._id}
                    categories={['payment_proof']} title={t('attachments.categories.payment_proof', { defaultValue: 'Payroll payment proof' })} onChange={load} />
                </div>
              )}
            </div>
          ))}
      </div>
    </div>
  );
}