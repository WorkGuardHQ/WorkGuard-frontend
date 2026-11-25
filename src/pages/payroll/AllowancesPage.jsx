// src/pages/payroll/AllowancesPage.jsx
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getAllowanceTypes } from '../../services/allowance.api';
import { getBranchLookup } from '../../services/branch.api';
import { getDepartments } from '../../services/department.api';
import { isGlobalAdmin } from '../../helpers/auth';
import { apiError } from '../../helpers/allowanceHelpers';
import Toast from '../../components/ui/Toast';
import TypesPanel from '../../components/payroll/allowances/TypesPanel';
import AssignmentsPanel from '../../components/payroll/allowances/AssignmentsPanel';
import EffectivePreviewPanel from '../../components/payroll/allowances/EffectivePreviewPanel';

const TABS = [
  { id: 'assignments', key: 'allowance.tab.assignments', def: 'Allowances',        icon: 'fa-list-check' },
  { id: 'types',       key: 'allowance.tab.types',       def: 'Types',             icon: 'fa-tags' },
  { id: 'preview',     key: 'allowance.tab.preview',     def: 'Employee preview',  icon: 'fa-user-check' },
];

export default function AllowancesPage() {
  const { t } = useTranslation('Payroll');
  const isGlobal = isGlobalAdmin();

  const [tab, setTab] = useState('assignments');
  const [types, setTypes] = useState([]);
  const [branches, setBranches] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [toast, setToast] = useState(null);

  const notify = useCallback((type, message) => setToast({ type, message }), []);

  const loadTypes = useCallback(async () => {
    try {
      const res = await getAllowanceTypes({ includeInactive: 'true' });
      setTypes(res.data || []);
    } catch (err) { notify('error', apiError(err, t('allowance.err.load', 'Failed to load')).message); }
  }, [notify]);

  useEffect(() => {
    loadTypes();
    getBranchLookup().then((r) => { const d = r?.data?.data ?? []; setBranches(Array.isArray(d) ? d : []); }).catch(() => {});
    getDepartments({ limit: 200 }).then((r) => { const d = r?.data?.departments ?? []; setDepartments(Array.isArray(d) ? d : []); }).catch(() => {});
  }, [loadTypes]);

  const activeTypes = types.filter((x) => x.active);

  return (
    <div className="container-fluid payroll-page">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <h3 className="mb-0">
          <i className="fas fa-wallet me-2 text-primary" />
          {t('allowance.title', 'Allowances')}
        </h3>
      </div>

      <div className="alert alert-light border small">
        <i className="fas fa-info-circle me-2 text-primary" />
        {t('allowance.intro', 'Allowances are added to the monthly net salary. Changes take effect from the month you choose and never alter payrolls that are already approved.')}
      </div>

      <ul className="nav nav-tabs mb-3">
        {TABS.map((x) => (
          <li className="nav-item" key={x.id}>
            <button className={`nav-link ${tab === x.id ? 'active' : ''}`} onClick={() => setTab(x.id)}>
              <i className={`fas ${x.icon} me-1`} />{t(x.key, x.def)}
            </button>
          </li>
        ))}
      </ul>

      {tab === 'assignments' && (
        <AssignmentsPanel types={types} activeTypes={activeTypes} branches={branches}
          departments={departments} isGlobal={isGlobal} notify={notify} />
      )}
      {tab === 'types' && <TypesPanel types={types} onChanged={loadTypes} notify={notify} />}
      {tab === 'preview' && <EffectivePreviewPanel notify={notify} />}

      {toast && <Toast show={true} type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
    </div>
  );
}