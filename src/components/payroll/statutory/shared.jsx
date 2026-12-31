import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import CountrySelect, { useCountries } from '../../common/CountrySelect';



export const ymToInput = (n) => (n ? `${Math.floor(n / 100)}-${String(n % 100).padStart(2, '0')}` : '');
export const inputToYM = (s) => (s ? Number(s.replace('-', '')) : null);

export function useSt() {
  const { t } = useTranslation('statutory');
  return useCallback((key, values) =>
    t(key, { keySeparator: false, nsSeparator: false, defaultValue: key, ...values }), [t]);
}

export const errText = (e, fallback, tr) => {
  const { code, message } = e?.response?.data || {};
  if (code && code !== 'VALIDATION') return `${tr(code)} (${message})`;
  return message || tr(fallback);
};

export const TAG_CODES = ['NON_RESIDENT', 'PENSIONER', 'FULL_TIME', 'PART_TIME', 'TEMPORARY', 'DISABLED'];

export const PROFILE_TAGS = ['NON_RESIDENT', 'PENSIONER'];

function MultiPick({ value = [], onChange, options }) {
  const tr = useSt();
  const labels = new Map(options);
  return (
    <>
      <select className="form-select form-select-sm" value=""
        onChange={(e) => e.target.value && onChange([...value, e.target.value])}>
        <option value="">{tr('Add...')}</option>
        {options.filter(([v]) => !value.includes(v)).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      <div className="d-flex flex-wrap gap-1 mt-1">
        {value.map((v) => (
          <button type="button" key={v} className="btn btn-sm btn-light border py-0"
            onClick={() => onChange(value.filter((x) => x !== v))}>{labels.get(v) || v} ×</button>
        ))}
      </div>
    </>
  );
}

export function Field({ label, hint, type = 'text', value, onChange, options = [], col = 'col-12 col-md-4' }) {
  const tr = useSt();
  const countries = useCountries();
  const help = hint && <div className="form-text small">{tr(hint)}</div>;

  if (type === 'bool') return (
    <div className={col}>
      <label className="form-check small mt-2">
        <input type="checkbox" className="form-check-input" checked={!!value}
          onChange={(e) => onChange(e.target.checked)} />
        <span className="form-check-label">{tr(label)}</span>
      </label>
      {help}
    </div>
  );

  let control;
  if (type === 'select') control = (
    <select className="form-select form-select-sm" value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
      {options.map(([v, l]) => <option key={v} value={v}>{tr(l)}</option>)}
    </select>
  );
  else if (type === 'country') control = <CountrySelect className="form-select form-select-sm" value={value} onChange={onChange} />;
  else if (type === 'countries') control = <MultiPick value={value} onChange={onChange} options={countries} />;
  else if (type === 'multi') control = <MultiPick value={value} onChange={onChange} options={options} />;
  else control = (
    <input className="form-control form-control-sm" type={type} step={type === 'number' ? 'any' : undefined}
      value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
  );

  return (
    <div className={col}>
      <label className="form-label small fw-semibold mb-0">{tr(label)}</label>
      {control}
      {help}
    </div>
  );
}

export function Rows({ fields, advanced, rows, onChange, blank, addLabel, children }) {
  const tr = useSt();
  const patch = (i, p) => onChange(rows.map((r, j) => (j === i ? { ...r, ...p } : r)));
  const render = (list, row, i) => (
    <div className="row g-2">
      {list.map(({ k, ...f }) => <Field key={k} {...f} value={row[k]} onChange={(v) => patch(i, { [k]: v })} />)}
    </div>
  );
  return (
    <>
      {rows.map((row, i) => (
        <div className="border rounded p-2 mb-2" key={i}>
          {render(fields, row, i)}
          {advanced && (
            <details className="mt-2">
              <summary className="small text-primary">{tr('Apply only to some employees (optional)')}</summary>
              {render(advanced, row, i)}
            </details>
          )}
          {children?.(row, (p) => patch(i, p))}
          <button type="button" className="btn btn-link btn-sm text-danger p-0 mt-1"
            onClick={() => onChange(rows.filter((_, j) => j !== i))}>{tr('Remove')}</button>
        </div>
      ))}
      <button type="button" className="btn btn-outline-primary btn-sm mb-2"
        onClick={() => onChange([...rows, { ...blank }])}>+ {tr(addLabel)}</button>
    </>
  );
}