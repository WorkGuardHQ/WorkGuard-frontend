import { useTranslation } from 'react-i18next';
import { CURRENCIES, currencyLabel } from '../../helpers/currency';

export default function CurrencySelect({ value, onChange, disabled, error }) {
  const { t, i18n } = useTranslation();
  return (
    <>
      <select className={`form-select ${error ? 'is-invalid' : ''}`} value={value} disabled={disabled}
        onChange={(e) => onChange(e.target.value)}>
        <option value="">{t('currencyField.select')}</option>
        {CURRENCIES.map((c) => <option key={c} value={c}>{currencyLabel(c, i18n.language)}</option>)}
      </select>
      {error && <div className="invalid-feedback">{error}</div>}
    </>
  );
}