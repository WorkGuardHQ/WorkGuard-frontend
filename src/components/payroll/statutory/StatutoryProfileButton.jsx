import { useState ,useEffect  } from 'react';
import ModalShell from '../allowances/ModalShell';
import { getSchemes, getStatutoryProfile, saveStatutoryProfile ,getStatutoryEffective,} from '../../../services/statutory.api';
import { Field, Rows, ymToInput, inputToYM, errText, useSt ,PROFILE_TAGS } from './shared';

export default function StatutoryProfileButton({ userId }) {
  const tr = useSt();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(null); // null = لسه ما اتحمّلش، ممنوع الحفظ
  const [schemes, setSchemes] = useState([]);
  const [applied, setApplied] = useState([]);

  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  
  const load = async () => {
    setOpen(true); setForm(null); setError('');
    try {
      const [s, p] = await Promise.all([getSchemes(), getStatutoryProfile(userId)]);
      const d = p.data || {};
      setSchemes(s.data);
      setForm({
        firstInsuredAt: d.firstInsuredAt?.slice(0, 10) || '',
        tags: d.tags || [],
        declaredWages: (d.declaredWages || []).map((w) => ({ ...w, from: ymToInput(w.fromYM) })),
        openingBalances: (d.openingBalances || []).map((o) => ({ ...o, from: ymToInput(o.fiscalStartYM) })),
      });
    } catch (e) { setError(errText(e, 'Failed to load', tr)); }
  };

  const save = async () => {
    setSaving(true); setError('');
    try {
      await saveStatutoryProfile(userId, {
        firstInsuredAt: form.firstInsuredAt || null,
        tags: form.tags,
        declaredWages: form.declaredWages.map((w) => ({
          schemeCode: w.schemeCode, amount: w.amount, fromYM: inputToYM(w.from) })),
        openingBalances: form.openingBalances.map((o) => ({
          schemeCode: o.schemeCode, fiscalStartYM: inputToYM(o.from),
          months: o.months, taxable: o.taxable, tax: o.tax })),
      });
      setOpen(false);
    } catch (e) { setError(errText(e, 'Failed to save', tr)); }
    finally { setSaving(false); }
  };

  const codes = (kind) => [['', 'Choose...'],
    ...new Map(schemes.filter((s) => s.kind === kind).map((s) => [s.code, s.name]))];


    useEffect(() => { getStatutoryEffective(userId).then((r) => setApplied(r.data)).catch(() => {}); }, [userId]);


  return (
    <>
      <button type="button" className="btn btn-outline-primary btn-sm" onClick={load}>
        <i className="fas fa-landmark me-1" />{tr('Tax & insurance data')}
      </button>

      {open && (
        <ModalShell title={tr('Tax & insurance data')} onClose={() => setOpen(false)} footer={(
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>{tr('Cancel')}</button>
            <button type="button" className="btn btn-primary" disabled={!form || saving} onClick={save}>{tr('Save')}</button>
            
            
          </>
        )}>
          {error && <div className="alert alert-danger py-2 small">{error}</div>}
          {!form ? (!error && <span className="spinner-border spinner-border-sm" />) : (
            <>
              <div className="row g-3 mb-3">
                <Field col="col-md-6" type="date" label="First insured on" hint="hint.firstInsuredAt"
                  value={form.firstInsuredAt} onChange={set('firstInsuredAt')} />
                <Field col="col-md-6" type="multi" label="Tags" hint="hint.tags"

                  // options={TAG_CODES.map((c) => [c, tr(c)])} 
options={PROFILE_TAGS.map((c) => [c, tr(c)])}

                  value={form.tags}
                   onChange={set('tags')} />
              </div>
              <h6>{tr('Declared insurable wages')}</h6>
              <div className="form-text small mb-2">{tr('hint.declared')}</div>
              <Rows rows={form.declaredWages} onChange={set('declaredWages')} addLabel="Wage" blank={{}}
                fields={[{ k: 'schemeCode', label: 'Scheme', type: 'select', options: codes('INSURANCE') },
                  { k: 'amount', label: 'Amount', type: 'number' },
                  { k: 'from', label: 'From', type: 'month' }]} />
              <h6>{tr('Opening tax balances')}</h6>
              <div className="form-text small mb-2">{tr('hint.opening')}</div>
              <Rows rows={form.openingBalances} onChange={set('openingBalances')} addLabel="Balance" blank={{}}
                fields={[{ k: 'schemeCode', label: 'Scheme', type: 'select', options: codes('TAX') },
                  { k: 'from', label: 'Fiscal year start', type: 'month' },
                  { k: 'months', label: 'Months', type: 'number', hint: 'hint.obMonths' },
                  { k: 'taxable', label: 'Taxable so far', type: 'number', hint: 'hint.obTaxable' },
                  { k: 'tax', label: 'Tax paid', type: 'number', hint: 'hint.obTax' }]} />

                  <div className="small mt-1">
  {applied.map((a) => (
    <div key={a.kind}><strong>{tr(a.kind)}:</strong>{' '}
      {a.excluded ? tr('Exempt') : a.schemes.length
        ? `${a.schemes.map((s) => s.name).join(', ')} (${tr(a.source)})`
        : tr('Not assigned')}
    </div>
  ))}
</div>
            </>
          )}
        </ModalShell>
      )}
    </>
  );
}