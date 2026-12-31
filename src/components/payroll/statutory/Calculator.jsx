import { useState } from 'react';
import UserPicker from '../allowances/UserPicker';
import { getUserById } from '../../../services/user.api';
import { simulateStatutory, getStatutoryEffective, getStatutoryProfile } from '../../../services/statutory.api';
import { Field, useSt, errText, inputToYM, TAG_CODES } from './shared';

const EMPTY = { period: new Date().toISOString().slice(0, 7), codes: [], baseSalary: '', allowances: '', overtime: '',
  bonus: '', attendanceDeductions: '', birthDate: '', nationality: '', tags: [], firstInsuredAt: '', declaredWage: '' };
const fmt = (n) => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2 });

export default function Calculator({ schemes }) {
  const tr = useSt();
  const [f, setF] = useState(EMPTY);
  const [user, setUser] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const set = (k) => (v) => { setF((p) => ({ ...p, [k]: v })); setResult(null); };

  const pick = async (u) => {
    setUser(u); setResult(null); setError('');
    try {
      const [res, eff, prof] = await Promise.all([getUserById(u._id), getStatutoryEffective(u._id), getStatutoryProfile(u._id)]);
      const d = res.data.user;
      const p = prof.data || {};
      setF((old) => ({ ...old,
        baseSalary: d.salary || '', birthDate: d.birthDate?.slice(0, 10) || '', nationality: d.nationality || '',
        firstInsuredAt: p.firstInsuredAt?.slice(0, 10) || '',
        tags: [...(p.tags || []), d.employmentType || 'FULL_TIME', ...(d.hasDisability ? ['DISABLED'] : [])],
        codes: eff.data.flatMap((a) => a.schemes.map((s) => s.code)) }));
    } catch (e) { setError(errText(e, 'Failed to load', tr)); }
  };

  const run = async () => {
    setError(''); setResult(null);
    const ym = inputToYM(f.period);
    try {
      const r = await simulateStatutory({ ...f, year: Math.floor(ym / 100), month: ym % 100 });
      setResult(r.data);
    } catch (e) { setError(errText(e, 'Failed to calculate', tr)); }
  };

  const num = (k, label) => <Field type="number" label={label} value={f[k]} onChange={set(k)} />;
  const options = [...new Map(schemes.map((s) => [s.code, `${s.name} (${s.code})`]))];

  return (
    <div>
      <div className="alert alert-info py-2 small">{tr('hint.calc')}</div>
      <label className="form-label small fw-semibold">{tr('Fill from employee (optional)')}</label>
      <UserPicker selected={user} onSelect={pick} onClear={() => { setUser(null); setF(EMPTY); setResult(null); }} />
      <div className="row g-3 mt-1">
        <Field type="month" label="Month" value={f.period} onChange={set('period')} />
        <Field type="multi" label="Schemes" options={options} value={f.codes} onChange={set('codes')} />
        {num('baseSalary', 'Basic salary')}{num('allowances', 'Allowances')}{num('overtime', 'Overtime')}
        {num('bonus', 'Bonus')}{num('attendanceDeductions', 'Attendance deductions')}{num('declaredWage', 'Declared wage')}
        <Field type="date" label="Birth date" value={f.birthDate} onChange={set('birthDate')} />
        <Field type="country" label="Nationality" value={f.nationality} onChange={set('nationality')} />
        <Field type="date" label="First insured on" value={f.firstInsuredAt} onChange={set('firstInsuredAt')} />
        <Field type="multi" label="Tags" options={TAG_CODES.map((c) => [c, tr(c)])} value={f.tags} onChange={set('tags')} />
      </div>
      <button type="button" className="btn btn-primary mt-3" onClick={run}>{tr('Calculate')}</button>
      {error && <div className="alert alert-danger py-2 small mt-2">{error}</div>}
      {result && (
        <table className="table table-sm table-bordered mt-3">
          <thead><tr><th>{tr('Item')}</th><th>{tr('Base')}</th><th>{tr('Deducted from employee')}</th><th>{tr('Paid by company')}</th></tr></thead>
          <tbody>
            {result.insurance.map((l, i) => (
              <tr key={i}><td>{l.name}</td><td>{fmt(l.base)}</td><td>{fmt(l.employee)}</td><td>{fmt(l.employer)}</td></tr>
            ))}
            {result.tax && <tr><td>{tr('Income tax')}</td><td>{fmt(result.tax.monthTaxable)}</td><td>{fmt(result.tax.amount)}</td><td>—</td></tr>}
            <tr className="fw-bold"><td>{tr('Total')}</td><td /><td>{fmt(result.employeeTotal)}</td><td>{fmt(result.employerTotal)}</td></tr>
            <tr className="table-success fw-bold"><td colSpan={2}>{tr('Net after tax and insurance')}</td>
              <td colSpan={2}>{fmt(result.net)} {result.currency}</td></tr>
          </tbody>
        </table>
      )}
    </div>
  );
}