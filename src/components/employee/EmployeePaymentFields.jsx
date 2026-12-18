// ── Employee Payment Fields Component 
//shared between add and edit employee forms for global admin only

import { useTranslation } from 'react-i18next';

const METHODS = ['bank_transfer', 'cash', 'cheque', 'other'];

export default function EmployeePaymentFields({ form, set, branches = [], maskedIban = null, showCode = true }) {
  const { t } = useTranslation();
  const isBank = form.paymentMethod === 'bank_transfer';
  const employeeBranches = branches.filter((b) => form.branches.includes(b._id));

  return (
    <div className="card mb-3">
      <div className="card-header fw-semibold">{t('employeePayment.title')}</div>
      <div className="card-body">
        <div className="row">
          {showCode && (
            <div className="col-md-4 mb-3">
              <label className="form-label">{t('employeePayment.employeeCode')}</label>
              <input className="form-control" dir="ltr" value={form.employeeCode} maxLength={30}
                placeholder={t('employeePayment.codeAuto')}
                onChange={(e) => set('employeeCode', e.target.value.toUpperCase())} />
            </div>
          )}

          {employeeBranches.length > 1 && (
            <div className="col-md-4 mb-3">
              <label className="form-label">{t('employeePayment.payrollBranch')}</label>
              <select className="form-select" value={form.payrollBranch || employeeBranches[0]._id}
                onChange={(e) => set('payrollBranch', e.target.value)}>
                {employeeBranches.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
              </select>
              <small className="text-muted">{t('employeePayment.payrollBranchHint')}</small>
            </div>
          )}

          <div className="col-md-4 mb-3">
            <label className="form-label">{t('employeePayment.method')}</label>
            <select className="form-select" value={form.paymentMethod}
              onChange={(e) => set('paymentMethod', e.target.value)}>
              <option value="">—</option>
              {METHODS.map((m) => <option key={m} value={m}>{t(`employeePayment.methods.${m}`)}</option>)}
            </select>
          </div>

          {isBank && (
            <div className="col-md-8 mb-3">
              <label className="form-label">IBAN</label>
              <input className="form-control" dir="ltr" autoComplete="off" disabled={form.clearIban}
                value={form.iban} onChange={(e) => set('iban', e.target.value)}
                placeholder={maskedIban || 'EG00 0000 0000 0000 0000 0000 0000 0'} />
              {maskedIban && (
                <div className="form-check mt-1">
                  <input type="checkbox" className="form-check-input" id="clearIban"
                    checked={form.clearIban} onChange={(e) => set('clearIban', e.target.checked)} />
                  <label className="form-check-label" htmlFor="clearIban">{t('employeePayment.clearIban')}</label>
                </div>
              )}
              <small className="text-muted">{t('employeePayment.ibanHint')}</small>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}