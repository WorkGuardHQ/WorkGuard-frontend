import { useEffect, useState } from 'react';
import ModalShell from '../allowances/ModalShell';
import { lookupScheme } from '../../../services/statutory.api';
import { useSt, errText, ymToInput } from './shared';

export default function SchemeDetailsModal({ query, onClose }) {
  const tr = useSt();
  const [s, setS] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    lookupScheme(query).then((r) => setS(r.data)).catch((e) => setError(errText(e, 'Failed to load', tr)));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const r = s?.rules;
  const cond = (w) => Object.entries(w || {})
    .map(([k, v]) => `${tr(`cond.${k}`)}: ${[].concat(v).map((x) => tr(String(x))).join(', ')}`).join(' | ') || '—';

  return (
    <ModalShell title={tr('Scheme details')} onClose={onClose}
      footer={<button type="button" className="btn btn-secondary" onClick={onClose}>{tr('Close')}</button>}>
      {error && <div className="alert alert-danger py-2 small">{error}</div>}
      {s && (
        <div className="small">
          <h6>{s.name} ({s.code})</h6>
          <div>{tr(s.kind)} · {s.currency} · {ymToInput(s.fromYM)} → {ymToInput(s.toYM) || tr('open')}
            {!s.active && <span className="badge bg-secondary ms-2">{tr('Cancelled')}</span>}</div>
          <div className="mb-2">{tr('Calculation base')}: {['basic', 'allowances', 'overtime', 'bonus', 'attendanceDeductions']
            .filter((k) => r.base?.[k] !== false).map((k) => tr(`base.${k}`)).join(', ')}</div>
          {s.kind === 'INSURANCE' ? (
            <>
              <div>{tr('Minimum wage')}: {r.minWage ?? '—'} · {tr('Maximum wage')}: {r.maxWage ?? '—'}</div>
              <div className="table-responsive"><table className="table table-sm table-bordered">
                <thead><tr><th>{tr('Item')}</th><th>{tr('Employee %')}</th><th>{tr('Employer %')}</th><th>{tr('Conditions')}</th></tr></thead>
                <tbody>{r.components.map((c, i) => (
                  <tr key={i}><td>{c.name}</td>
                    <td>{c.employeeRate}{c.employeeFixed ? ` + ${c.employeeFixed}` : ''}</td>
                    <td>{c.employerRate}{c.employerFixed ? ` + ${c.employerFixed}` : ''}</td>
                    <td>{cond(c.when)}</td></tr>
                ))}</tbody>
              </table></div>
            </>
          ) : (
            <>
              <div>{tr('Method')}: {tr(`method.${r.method}`)}</div>
              {['exemptions', 'credits'].map((k) => r[k]?.map((x, i) => (
                <div key={`${k}${i}`}>{tr(k === 'credits' ? 'Tax credit' : 'Exemption')}: {x.amount} ({cond(x.when)})</div>
              )))}
              {r.bracketSets.map((set, i) => (
                <table className="table table-sm table-bordered mt-2" key={i}>
                  <thead><tr><th colSpan={2}>{tr('For taxable income up to')}: {set.upToIncome ?? '∞'}</th></tr>
                    <tr><th>{tr('Up to')}</th><th>{tr('Rate %')}</th></tr></thead>
                  <tbody>{set.brackets.map((b, j) => <tr key={j}><td>{b.upTo ?? '∞'}</td><td>{b.rate}%</td></tr>)}</tbody>
                </table>
              ))}
            </>
          )}
        </div>
      )}
    </ModalShell>
  );
}