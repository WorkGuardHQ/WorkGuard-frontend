import { useEffect, useState } from 'react';
import CurrencySelect from '../../employee/CurrencySelect';
import { createScheme } from '../../../services/statutory.api';
import { getAllowanceTypes } from '../../../services/allowance.api';
import { Field, Rows, inputToYM, errText, useSt, TAG_CODES } from './shared';

const WHEN_KEYS = ['ageMin', 'ageMax', 'nationalityIn', 'nationalityNotIn', 'tagsAny', 'tagsNone', 'firstInsuredFrom', 'firstInsuredTo'];
const BASE_FLAGS = [['basic', 'Basic salary'], ['attendanceDeductions', 'Minus attendance deductions'],
  ['allowances', 'Allowances'], ['overtime', 'Overtime'], ['bonus', 'Bonus']];
const UNITS = [[1, '0.01'], [100, '1'], [1000, '10']];

const toWhen = (row) => Object.fromEntries(WHEN_KEYS
  .filter((k) => row[k] !== undefined && row[k] !== '' && !(Array.isArray(row[k]) && !row[k].length))
  .map((k) => [k, row[k]]));

function initial(s) {
  const r = s?.rules || {};
  const codes = Object.entries(r.base?.allowanceCodes || {});
  return {
    kind: s?.kind || 'INSURANCE', code: s?.code || '', name: s?.name || '',
    countryCode: s?.countryCode || '', currency: s?.currency || '', from: '', to: '',
    ageReference: r.ageReference || 'PERIOD_END',
    roundMode: r.rounding?.mode || 'HALF_UP', roundUnit: r.rounding?.unit || 1,
    ...Object.fromEntries(BASE_FLAGS.map(([k]) => [k, r.base?.[k] !== false])),
    includeCodes: codes.filter(([, v]) => v).map(([k]) => k),
    excludeCodes: codes.filter(([, v]) => !v).map(([k]) => k),
    wageSource: r.wageSource || 'ACTUAL', partialMonth: r.partialMonth || 'prorate',
    minWage: r.minWage ?? '', maxWage: r.maxWage ?? '',
    components: (r.components || []).map(({ when, ...c }) => ({ ...c, ...when })),
    method: r.method || 'CUMULATIVE', fiscalStartMonth: r.fiscalStartMonth || 1,
    cumulativeMonths: r.cumulativeMonths || 'FISCAL_ELAPSED', allowRefund: !!r.allowRefund,
    taxUnit: r.taxableRoundingUnit || 1,
    exemptions: (r.exemptions || []).map((x) => ({ amount: x.amount, ...x.when })),
    credits: (r.credits || []).map((x) => ({ amount: x.amount, ...x.when })),
    bracketSets: r.bracketSets?.map((b) => ({ upToIncome: b.upToIncome ?? '',
      brackets: b.brackets.map((x) => ({ upTo: x.upTo ?? '', rate: x.rate })) }))
      || [{ upToIncome: '', brackets: [{ upTo: '', rate: '' }] }],
  };
}

function toPayload(f) {
  const allowanceCodes = {};
  f.includeCodes.forEach((c) => { allowanceCodes[c] = true; });
  f.excludeCodes.forEach((c) => { allowanceCodes[c] = false; });
  const common = {
    ageReference: f.ageReference,
    rounding: { mode: f.roundMode, unit: Number(f.roundUnit) },
    base: { ...Object.fromEntries(BASE_FLAGS.map(([k]) => [k, f[k]])), allowanceCodes },
  };
  const amounts = (rows) => rows.map((x) => ({ amount: x.amount, when: toWhen(x) }));
  const rules = f.kind === 'INSURANCE' ? {
    ...common, wageSource: f.wageSource, partialMonth: f.partialMonth,
    minWage: f.minWage, maxWage: f.maxWage,
    components: f.components.map((c) => ({
      code: c.code, name: c.name,
      employeeRate: c.employeeRate || 0, employerRate: c.employerRate || 0,
      employeeFixed: c.employeeFixed || 0, employerFixed: c.employerFixed || 0,
      minWage: c.minWage, maxWage: c.maxWage,
      deductibleFromTax: !!c.deductibleFromTax, when: toWhen(c),
    })),
  } : {
    ...common, method: f.method, fiscalStartMonth: Number(f.fiscalStartMonth),
    cumulativeMonths: f.cumulativeMonths, allowRefund: f.allowRefund,
    taxableRoundingUnit: Number(f.taxUnit),
    exemptions: amounts(f.exemptions), credits: amounts(f.credits), bracketSets: f.bracketSets,
  };
  return { kind: f.kind, code: f.code, name: f.name, countryCode: f.countryCode, currency: f.currency,
    fromYM: inputToYM(f.from), toYM: inputToYM(f.to), rules };
}

export default function SchemeEditor({ source, onClose, onSaved }) {
  const tr = useSt();
  const [f, setF] = useState(() => initial(source));
  const [allowanceTypes, setAllowanceTypes] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v }));
  const F = (k, label, extra) => <Field label={label} value={f[k]} onChange={set(k)} {...extra} />;
  const insurance = f.kind === 'INSURANCE';

  useEffect(() => {
    getAllowanceTypes().then((r) => setAllowanceTypes(r.data || [])).catch(() => {});
  }, []);

  const codeOptions = (taken) => allowanceTypes
    .filter((a) => !taken.includes(a.code)).map((a) => [a.code, `${a.name} (${a.code})`]);
  const tagOptions = TAG_CODES.map((c) => [c, tr(c)]);
  const when = [
    { k: 'ageMin', label: 'Age from', type: 'number', hint: 'hint.ageMin' },
    { k: 'ageMax', label: 'Age to', type: 'number', hint: 'hint.ageMax' },
    { k: 'nationalityIn', label: 'Only these nationalities', type: 'countries', hint: 'hint.natIn' },
    { k: 'nationalityNotIn', label: 'Except nationalities', type: 'countries', hint: 'hint.natNot' },
    { k: 'tagsAny', label: 'Has any tag', type: 'multi', options: tagOptions, hint: 'hint.tagsAny' },
    { k: 'tagsNone', label: 'Has none of tags', type: 'multi', options: tagOptions, hint: 'hint.tagsNone' },
  ];
  const insuranceWhen = [...when,
    { k: 'firstInsuredFrom', label: 'First insured from', type: 'date', hint: 'hint.insFrom' },
    { k: 'firstInsuredTo', label: 'First insured to', type: 'date', hint: 'hint.insTo' }];

  const save = async () => {
    if (!f.code || !f.name || !f.currency) return setError(tr('Code, name and currency are required'));
    if (!f.from) return setError(tr('Choose the start month'));
    setSaving(true); setError('');
    try { await createScheme(toPayload(f)); onSaved(); }
    catch (e) { setError(errText(e, 'Failed to save scheme', tr)); }
    finally { setSaving(false); }
  };

  const months = Array.from({ length: 12 }, (_, i) => [i + 1, String(i + 1)]);

  return (
    <div className="card mb-3">
      <div className="card-header fw-semibold">
        {source ? tr('New version: {{code}}', { code: source.code }) : tr('New scheme')}
      </div>
      <div className="card-body">
        {error && <div className="alert alert-danger py-2 small">{error}</div>}
        <div className="row g-3 mb-3">
          {!source && F('kind', 'Kind', { type: 'select', hint: 'hint.kind', options: [['INSURANCE', 'Social insurance'], ['TAX', 'Income tax']] })}
          {!source && F('code', 'Code', { hint: 'hint.code' })}
          {F('name', 'Name', { hint: 'hint.name' })}
          {F('countryCode', 'Country', { type: 'country', hint: 'hint.country' })}
          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold mb-0">{tr('Currency')}</label>
            <CurrencySelect value={f.currency} onChange={set('currency')} />
            <div className="form-text small">{tr('hint.currency')}</div>
          </div>
          {F('from', 'Effective from', { type: 'month', hint: 'hint.from' })}
          {F('to', 'Effective to (optional)', { type: 'month', hint: 'hint.to' })}
          {F('ageReference', 'Age measured at', { type: 'select', hint: 'hint.ageReference', options: [['PERIOD_END', 'Month end'],
            ['PERIOD_START', 'Month start'], ...(insurance ? [] : [['YEAR_START', 'Fiscal year start']])] })}
          {F('roundMode', 'Rounding', { type: 'select', hint: 'hint.roundMode', options: [['HALF_UP', 'Nearest'], ['UP', 'Up'], ['DOWN', 'Down']] })}
          {F('roundUnit', 'Round to', { type: 'select', hint: 'hint.roundUnit', options: UNITS })}
        </div>

        <h6>{tr('Calculation base')}</h6>
        <div className="form-text small mb-2">{tr('hint.base')}</div>
        <div className="row g-3 mb-3">
          {BASE_FLAGS.map(([k, label]) => <Field key={k} type="bool" label={label} value={f[k]} onChange={set(k)} />)}
          {F('includeCodes', 'Always include allowances', { type: 'multi', options: codeOptions(f.excludeCodes), hint: 'hint.includeCodes' })}
          {F('excludeCodes', 'Always exclude allowances', { type: 'multi', options: codeOptions(f.includeCodes), hint: 'hint.excludeCodes' })}
        </div>

        {insurance ? (
          <>
            <div className="row g-3 mb-3">
              {F('wageSource', 'Wage source', { type: 'select', hint: 'hint.wageSource', options: [['ACTUAL', 'Actual earnings'], ['DECLARED', 'Declared per employee']] })}
              {F('partialMonth', 'Partial month', { type: 'select', hint: 'hint.partialMonth', options: [['prorate', 'Prorate'], ['full', 'Full'], ['none', 'Skip']] })}
              {F('minWage', 'Minimum wage', { type: 'number', hint: 'hint.minWage' })}
              {F('maxWage', 'Maximum wage', { type: 'number', hint: 'hint.maxWage' })}
            </div>
            <h6>{tr('Components')}</h6>
            <div className="form-text small mb-2">{tr('hint.components')}</div>
            <Rows rows={f.components} onChange={set('components')} addLabel="Component" blank={{}}
              advanced={insuranceWhen}
              fields={[
                { k: 'code', label: 'Code', hint: 'hint.compCode' },
                { k: 'name', label: 'Name', hint: 'hint.compName' },
                { k: 'employeeRate', label: 'Employee %', type: 'number', hint: 'hint.employeeRate' },
                { k: 'employerRate', label: 'Employer %', type: 'number', hint: 'hint.employerRate' },
                { k: 'employeeFixed', label: 'Employee fixed', type: 'number', hint: 'hint.employeeFixed' },
                { k: 'employerFixed', label: 'Employer fixed', type: 'number', hint: 'hint.employerFixed' },
                { k: 'minWage', label: 'Own minimum', type: 'number', hint: 'hint.ownMin' },
                { k: 'maxWage', label: 'Own maximum', type: 'number', hint: 'hint.ownMax' },
                { k: 'deductibleFromTax', label: 'Deductible from tax', type: 'bool', hint: 'hint.deductible' },
              ]} />
          </>
        ) : (
          <>
            <div className="row g-3 mb-3">
              {F('method', 'Method', { type: 'select', hint: 'hint.method', options: [['CUMULATIVE', 'Cumulative (annual)'],
                ['ANNUALIZED', 'Annualized'], ['PERIODIC', 'Monthly brackets']] })}
              {F('fiscalStartMonth', 'Fiscal year start month', { type: 'select', options: months, hint: 'hint.fiscalStart' })}
              {F('cumulativeMonths', 'Months counted', { type: 'select', hint: 'hint.cumulative', options: [['FISCAL_ELAPSED', 'Fiscal months elapsed'], ['EMPLOYED', 'Months employed']] })}
              {F('taxUnit', 'Round taxable down to', { type: 'select', options: UNITS, hint: 'hint.taxUnit' })}
              {F('allowRefund', 'Allow refunds', { type: 'bool', hint: 'hint.refund' })}
            </div>
            {[['exemptions', 'Exemption', 'hint.exemption'], ['credits', 'Tax credit', 'hint.credit']].map(([k, label, hint]) => (
              <div key={k}>
                <h6>{tr(label)} ({tr(f.method === 'PERIODIC' ? 'monthly amounts' : 'annual amounts')})</h6>
                <div className="form-text small mb-2">{tr(hint)}</div>
                <Rows rows={f[k]} onChange={set(k)} addLabel={label} blank={{}} advanced={when}
                  fields={[{ k: 'amount', label: 'Amount', type: 'number' }]} />
              </div>
            ))}
            <h6>{tr('Bracket sets')}</h6>
            <div className="form-text small mb-2">{tr('hint.bracketSets')}</div>
            <Rows rows={f.bracketSets} onChange={set('bracketSets')} addLabel="Bracket set"
              blank={{ upToIncome: '', brackets: [{ upTo: '', rate: '' }] }}
              fields={[{ k: 'upToIncome', label: 'For taxable income up to', type: 'number', hint: 'hint.upToIncome' }]}>
              {(row, patch) => (
                <div className="ms-3 mt-2">
                  <Rows rows={row.brackets} onChange={(brackets) => patch({ brackets })} addLabel="Bracket"
                    blank={{ upTo: '', rate: '' }}
                    fields={[{ k: 'upTo', label: 'Up to', type: 'number', hint: 'hint.upTo' },
                      { k: 'rate', label: 'Rate %', type: 'number', hint: 'hint.rate' }]} />
                </div>
              )}
            </Rows>
          </>
        )}

        <div className="d-flex gap-2 mt-3">
          <button type="button" className="btn btn-primary" disabled={saving} onClick={save}>{tr('Save')}</button>
          <button type="button" className="btn btn-secondary" onClick={onClose}>{tr('Cancel')}</button>
        </div>
      </div>
    </div>
  );
}