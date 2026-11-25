// src/components/payroll/allowances/AllowancesBreakdownCard.jsx
// كارت البدلات في تفاصيل الـ payroll (الأدمن). الداتا من snapshot محفوظ وقت الـ generate.
import { useTranslation } from 'react-i18next';
import { describeBasis, describeValue, fmtMoney } from '../../../helpers/allowanceHelpers';
import ScopeBadge from './ScopeBadge';

export default function AllowancesBreakdownCard({ allowances }) {
  const { t } = useTranslation('Payroll');
  const items = allowances?.breakdown || [];
  if (!(allowances?.total > 0) && items.length === 0) return null;

  return (
    <div className="card mb-4" style={{ borderColor: 'rgba(15,118,110,.35)' }}>
      <div className="card-header d-flex align-items-center justify-content-between" style={{ background: 'rgba(15,118,110,.08)' }}>
        <h5 className="mb-0" style={{ color: '#0f766e' }}>
          <i className="fas fa-wallet me-2" />{t('payroll.allowances', 'Allowances')}
        </h5>
        <span className="badge fs-6" style={{ background: '#0f766e' }}>+ {fmtMoney(allowances.total)}</span>
      </div>
      <div className="card-body p-0">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 pr-cards">
            <thead className="table-light">
              <tr>
                <th>{t('allowance.col.allowance', 'Allowance')}</th>
                <th>{t('allowance.col.value', 'Value')}</th>
                <th>{t('allowance.col.basis', 'How it was calculated')}</th>
                <th>{t('allowance.col.source', 'Comes from')}</th>
                <th className="text-end">{t('allowance.col.amount', 'Amount')}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((l, i) => (
                <tr key={`${l.assignmentId || l.code}-${i}`}>
                  <td data-label={t('allowance.col.allowance', 'Allowance')}>
                    <div className="fw-semibold">{l.name}</div>
                    <div className="small text-muted"><code>{l.code}</code></div>
                  </td>
                  <td className="small" data-label={t('allowance.col.value', 'Value')}>
                    {describeValue(l.calcMethod, l.value, t('allowance.terms.perDaySuffix', '/ day'))}
                  </td>
                  <td className="small text-muted" data-label={t('allowance.col.basis', 'How it was calculated')}>
                    {describeBasis(l, t)}
                  </td>
                  <td data-label={t('allowance.col.source', 'Comes from')}>
                    <ScopeBadge scope={l.scope} role={l.role} />
                    <span className="text-muted small ms-1">v{l.version}</span>
                  </td>
                  <td className="text-end fw-semibold" style={{ color: '#0f766e' }} data-label={t('allowance.col.amount', 'Amount')}>
                    + {fmtMoney(l.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="table-light pr-tfoot-row">
              <tr>
                <td colSpan={4} className="text-end fw-bold">{t('allowance.total', 'Total allowances')}</td>
                <td className="text-end fw-bold" style={{ color: '#0f766e' }}>+ {fmtMoney(allowances.total)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}