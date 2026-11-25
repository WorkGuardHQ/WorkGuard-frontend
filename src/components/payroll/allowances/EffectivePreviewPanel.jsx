// src/components/payroll/allowances/EffectivePreviewPanel.jsx
// "إيه البدلات الفعلية لموظف في شهر معيّن، ومن أنهي scope؟ وليه ناقص بدل؟"
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getEffectiveAllowances } from '../../../services/allowance.api';
import { currentYM, splitYM, formatYM, describeValue, apiError } from '../../../helpers/allowanceHelpers';
import MonthPicker from './MonthPicker';
import UserPicker from './UserPicker';
import ScopeBadge from './ScopeBadge';

export default function EffectivePreviewPanel({ notify }) {
  const { t } = useTranslation('Payroll');
  const [user, setUser] = useState(null);
  const [ym, setYm] = useState(currentYM());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const run = async () => {
    if (!user) { notify('error', t('allowance.err.target', 'Choose who this applies to')); return; }
    const { year, month } = splitYM(ym);
    try {
      setLoading(true);
      setData(await getEffectiveAllowances({ userId: user._id, year, month }));
    } catch (err) { notify('error', apiError(err, t('allowance.err.load', 'Failed to load')).message); }
    finally { setLoading(false); }
  };

  const Row = ({ item, excluded }) => (
    <tr className={excluded ? 'table-light text-muted' : ''}>
      <td><div className="fw-semibold">{item.name}</div><div className="small text-muted"><code>{item.code}</code></div></td>
      <td>
        <ScopeBadge scope={item.source.scope} role={item.source.role} />
        <span className="text-muted small ms-1">v{item.source.version}</span>
      </td>
      <td>{excluded ? <span className="badge bg-dark">{t('allowance.excluded', 'Excluded')}</span>
        : describeValue(item.calcMethod, item.value, t('allowance.terms.perDaySuffix', '/ day'))}</td>
      <td className="small text-nowrap">{formatYM(item.fromYM)} → {item.toYM ? formatYM(item.toYM) : t('allowance.open', 'Open')}</td>
    </tr>
  );

  const Table = ({ rows, excluded }) => (
    <div className="table-responsive">
      <table className="table table-sm table-bordered align-middle bg-white mb-0">
        <thead className="table-light">
          <tr>
            <th>{t('allowance.col.allowance', 'Allowance')}</th>
            <th>{t('allowance.col.source', 'Comes from')}</th>
            <th>{t('allowance.col.value', 'Value')}</th>
            <th>{t('allowance.col.period', 'Period')}</th>
          </tr>
        </thead>
        <tbody>{rows.map((r) => <Row key={r.typeId} item={r} excluded={excluded} />)}</tbody>
      </table>
    </div>
  );

  return (
    <div>
      <div className="card border-0 shadow-sm mb-3">
        <div className="card-body">
          <div className="row g-3 align-items-end">
            <div className="col-md-5">
              <label className="form-label small fw-semibold">{t('common.employee', 'Employee')}</label>
              <UserPicker selected={user} onSelect={(u) => { setUser(u); setData(null); }} onClear={() => { setUser(null); setData(null); }} />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">{t('common.month', 'Month')}</label>
              <MonthPicker value={ym} onChange={(v) => { setYm(v); setData(null); }} />
            </div>
            <div className="col-md-3">
              <button className="btn btn-primary w-100" disabled={loading} onClick={run}>
                {loading ? <span className="spinner-border spinner-border-sm me-1" /> : <i className="fas fa-search me-1" />}
                {t('allowance.preview.show', 'Show effective allowances')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {data && (
        <>
          <h6 className="fw-bold"><i className="fas fa-check-circle me-2 text-success" />{t('allowance.preview.applied', 'Allowances this employee receives')}</h6>
          {data.applied.length ? <Table rows={data.applied} /> : (
            <div className="alert alert-light border small">{t('allowance.preview.none', 'No allowances apply in this month.')}</div>
          )}

          {data.excluded.length > 0 && (
            <>
              <h6 className="fw-bold mt-4"><i className="fas fa-ban me-2 text-secondary" />{t('allowance.preview.excluded', 'Excluded (inherited but removed)')}</h6>
              <Table rows={data.excluded} excluded />
            </>
          )}

          <div className="form-text mt-3">
            {t('allowance.preview.note', 'Priority: employee › department › branch › role › company-wide, decided separately for each allowance type. Branch and department allowances are skipped for employees assigned to more than one.')}
          </div>
        </>
      )}
    </div>
  );
}