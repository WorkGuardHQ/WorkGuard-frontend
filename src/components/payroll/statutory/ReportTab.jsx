import { useEffect, useState } from 'react';
import UserPicker from '../allowances/UserPicker';
import { getDepartments } from '../../../services/department.api';
import { getStatutoryReport, exportStatutoryReport } from '../../../services/statutory.api';
import { useSt, errText } from './shared';

export default function ReportTab({ branches }) {
  const tr = useSt();
  const [period, setPeriod] = useState(() => new Date().toISOString().slice(0, 7));
  const [wholeYear, setWholeYear] = useState(false);
  const [branchId, setBranchId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [departments, setDepartments] = useState([]);
  const [user, setUser] = useState(null);
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');

  const params = () => {
    const [year, month] = period.split('-').map(Number);
    return { year, ...(wholeYear ? {} : { month }), ...(branchId && { branchId }),
      ...(departmentId && { departmentId }), ...(user && { userId: user._id }) };
  };

  useEffect(() => {
    getDepartments({ limit: 200 }).then((r) => setDepartments(r.data?.departments || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (!period) return undefined;
    let off = false;
    setRows([]); setError('');
    getStatutoryReport(params()).then((r) => { if (!off) setRows(r.data); })
      .catch((e) => { if (!off) setError(errText(e, 'Failed to load report', tr)); });
    return () => { off = true; };
  }, [period, wholeYear, branchId, departmentId, user]); // eslint-disable-line react-hooks/exhaustive-deps

  const exportExcel = async () => {
    setError('');
    try {
      const res = await exportStatutoryReport(params());
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url; a.download = `tax_insurance_${wholeYear ? period.slice(0, 4) : period}.xlsx`; a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      const body = e.response?.data instanceof Blob ? JSON.parse(await e.response.data.text()) : null;
      setError(body?.message || tr('Failed'));
    }
  };

  const select = (value, onChange, all, items) => (
    <div className="col-6 col-md-3">
      <select className="form-select form-select-sm" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{tr(all)}</option>
        {items.map((i) => <option key={i._id} value={i._id}>{i.name}</option>)}
      </select>
    </div>
  );

  return (
    <div>
      <div className="row g-2 mb-2">
        <div className="col-6 col-md-3">
          <input type="month" className="form-control form-control-sm" value={period} onChange={(e) => setPeriod(e.target.value)} />
        </div>
        {select(branchId, setBranchId, 'All payroll branches', branches)}
        {select(departmentId, setDepartmentId, 'All departments', departments)}
        <div className="col-12 col-md-3">
          <UserPicker selected={user} onSelect={setUser} onClear={() => setUser(null)} />
        </div>
      </div>
      <div className="d-flex gap-3 align-items-center mb-2">
        <label className="form-check small mb-0">
          <input type="checkbox" className="form-check-input" checked={wholeYear} onChange={(e) => setWholeYear(e.target.checked)} />
          <span className="form-check-label">{tr('Whole year')}</span>
        </label>
        <button type="button" className="btn btn-success btn-sm" disabled={!rows.length} onClick={exportExcel}>{tr('Export Excel')}</button>
      </div>
      <div className="small text-muted mb-2">{tr('Approved payrolls only.')}</div>
      {error && <div className="alert alert-danger py-2 small">{error}</div>}
      <div className="table-responsive">
        <table className="table table-bordered table-sm">
          <thead className="table-light"><tr>{['Currency', 'Scheme', 'Item', 'Employees', 'Employee share', 'Employer share']
            .map((h) => <th key={h}>{tr(h)}</th>)}</tr></thead>
          <tbody>
            {rows.length ? rows.map((r) => (
              <tr key={`${r.currency}-${r.scheme}-${r.code}`}>
                <td>{r.currency}</td><td>{r.scheme}</td><td>{r.code === 'TAX' ? tr('Income tax') : r.name}</td>
                <td>{r.employees}</td><td>{r.employee.toFixed(2)}</td><td>{r.employer.toFixed(2)}</td>
              </tr>
            )) : <tr><td colSpan={6} className="text-center text-muted">{tr('No data')}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}