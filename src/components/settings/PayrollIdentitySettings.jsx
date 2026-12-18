import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getEmployeeCodeSettings, updateEmployeeCodeSettings, updateBaseCurrency } from '../../services/user.api';
import CurrencySelect from '../employee/CurrencySelect';

export default function PayrollIdentitySettings({ onToast }) {
  const { t } = useTranslation('tenantEmail');
  const [s, setS] = useState({ prefix: '', baseCurrency: '', next: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getEmployeeCodeSettings().then((r) => setS({
      prefix: r.data.prefix || '', baseCurrency: r.data.baseCurrency || '', next: r.data.next || '',
    })).catch(() => {});
  }, []);

//   const save = async () => {
//     setSaving(true);
//     try {
//       await updateEmployeeCodeSettings({ prefix: s.prefix });
//       if (s.baseCurrency) await updateBaseCurrency({ currency: s.baseCurrency });
//       onToast?.('success', t('settings.saved'));
//     } catch (e) {
//       onToast?.('error', e.response?.data?.message || t('settings.failed'));
//     } finally { setSaving(false); }
//   };
const save = async () => {
  setSaving(true);
  try {
    if (s.prefix) await updateEmployeeCodeSettings({ prefix: s.prefix });
    if (s.baseCurrency) await updateBaseCurrency(s.baseCurrency);
    onToast?.('success', t('settings.saved'));
  } catch (e) {
    onToast?.('error', e.response?.data?.message || t('settings.failed'));
  } finally { setSaving(false); }
};

  return (
    <div className="card mb-3">
      <div className="card-header fw-semibold">{t('settings.payrollIdentity')}</div>
      <div className="card-body row">
        <div className="col-md-4 mb-3">
          <label className="form-label">{t('settings.baseCurrency')}</label>
          <CurrencySelect value={s.baseCurrency} onChange={(v) => setS({ ...s, baseCurrency: v })} />
          <small className="text-muted">{t('settings.baseCurrencyHint')}</small>
        </div>
        <div className="col-md-4 mb-3">
          <label className="form-label">{t('settings.codePrefix')}</label>
          <input className="form-control" dir="ltr" maxLength={10} value={s.prefix}
            onChange={(e) => setS({ ...s, prefix: e.target.value.toUpperCase() })} />
          <small className="text-muted">{t('settings.nextCode')}: <code>{s.next}</code></small>
        </div>
        <div className="col-12">
          <button className="btn btn-primary" disabled={saving} onClick={save}>{t('settings.save')}</button>
        </div>
      </div>
    </div>
  );
}