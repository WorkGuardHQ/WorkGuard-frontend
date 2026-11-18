// src/pages/EmployeeDirectory.jsx
import { useState, useEffect, useCallback, useRef,Fragment  } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getAllUsers, deleteUser } from '../services/user.api';
import { resendActivation } from '../services/auth.api';
import { getBranches } from '../services/branch.api';
import { getDepartments } from '../services/department.api';
import { isGlobalAdmin, getTokenPayload } from '../helpers/auth';
import Toast from '../components/ui/Toast';
import '../style/Employeedirectory.css';
import ProfileAvatar from '../components/common/ProfileAvatar';
// ─── display maps ─────────────────────────────────────────────────────────────
const ROLE_META = {
  staff: { labelKey: 'EmployeeDirectory.roleStaff', bg: 'info text-dark' },
  admin: { labelKey: 'EmployeeDirectory.roleAdmin', bg: 'primary' },
};

const SCOPE_META = {
  GLOBAL: { labelKey: 'EmployeeDirectory.scopeGlobal', bg: 'danger' },
  BRANCH: { labelKey: 'EmployeeDirectory.scopeBranch', bg: 'warning text-dark' },
};

const EMP_STATUS_META = {
  active:     { labelKey: 'EmployeeDirectory.statusActive',     bg: 'success' },
  resigned:   { labelKey: 'EmployeeDirectory.statusResigned',   bg: 'secondary' },
  terminated: { labelKey: 'EmployeeDirectory.statusTerminated', bg: 'danger' },
  suspended:  { labelKey: 'EmployeeDirectory.statusSuspended',  bg: 'dark' },
};

const getAccountBadge = (user, t) =>
  !user.isActive ? (
    <span className="badge bg-warning text-dark" style={{ fontSize: 11 }}>
      <i className="fas fa-clock me-1" />
      {t('EmployeeDirectory.accountPending')}
    </span>
  ) : (
    <span className="badge bg-success" style={{ fontSize: 11 }}>
      <i className="fas fa-check me-1" />
      {t('EmployeeDirectory.accountActivated')}
    </span>
  );

// ─── component ────────────────────────────────────────────────────────────────
export default function EmployeeDirectory() {
  const { t, i18n } = useTranslation();
  const navigate     = useNavigate();
  const isRTL        = i18n.dir() === 'rtl';
  const isGlobal     = isGlobalAdmin();
  const payload      = getTokenPayload();
  const adminScope   = payload?.adminScope || null;

  // ── filters ────────────────────────────────────────────────────────────────
  const [filters, setFilters] = useState({
  name: '', branch: '', department: '', role: '',
  status: '', accountStatus: '',workforceParticipation: '', page: 1, limit: 10,
});
  const [debouncedName, setDebouncedName] = useState('');
  const nameTimer = useRef(null);

  // ── data ───────────────────────────────────────────────────────────────────
  const [users,       setUsers]       = useState([]);
  const [total,       setTotal]       = useState(0);
  const [totalPages,  setTotalPages]  = useState(1);
  const [branches,    setBranches]    = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading,     setLoading]     = useState(true);

  // ── Toast state ────────────────────────────────────────────────────────────
  const [toast, setToast] = useState({
    show: false, message: '', type: 'success',
    onConfirm: null, confirmText: '', cancelText: '',
  });

  // ── confirm pending action ─────────────────────────────────────────────────
  // نخزن الـ action اللي هيتنفذ بعد confirm
  const pendingAction = useRef(null);

  // ── load branches (scoped) ─────────────────────────────────────────────────
  useEffect(() => {
    getBranches()
      .then(res => {
        const all = res.data?.branches || res.data || [];
        if (!isGlobal && adminScope?.branches?.length) {
          const allowed = adminScope.branches.map(String);
          setBranches(all.filter(b => allowed.includes(String(b._id))));
        } else {
          setBranches(all);
        }
      })
      .catch(() => {});
  }, []);

  // ── load departments ───────────────────────────────────────────────────────
  useEffect(() => {
    getDepartments()
      .then(res => setDepartments(res.data?.departments || res.data || []))
      .catch(() => {});
  }, []);

  // ── debounce name ──────────────────────────────────────────────────────────
  const handleNameChange = (val) => {
    setFilters(p => ({ ...p, name: val, page: 1 }));
    clearTimeout(nameTimer.current);
    nameTimer.current = setTimeout(() => setDebouncedName(val), 400);
  };


  // ── helpers 
  const showToast = (type, message, opts = {}) => {
    setToast({ show: true, type, message, ...opts });
  };

  // ── fetch users — الباك يفلتر ويـ paginate ────────────────────────────────
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: filters.page, limit: filters.limit };
      if (debouncedName)      params.name       = debouncedName;
      if (filters.branch)     params.branch     = filters.branch;
      if (filters.department) params.department = filters.department;
      if (filters.role)       params.role       = filters.role;
      if (filters.workforceParticipation) params.workforceParticipation = filters.workforceParticipation;
      
      if (filters.status)     params.status     = filters.status;
if (filters.accountStatus) params.accountStatus = filters.accountStatus;


      const res = await getAllUsers(params);
      setUsers(res.data?.users      || []);
      setTotal(res.data?.totalUsers || 0);
      setTotalPages(res.data?.totalPages || 1);
    } catch {
      showToast('error', t('error'));
    } finally {
      setLoading(false);
    }
  }, [
    filters.page, filters.limit, filters.branch,
    filters.department, filters.role, 

    filters.status,
    filters.accountStatus, filters.workforceParticipation, debouncedName,t
  ]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  // ── helpers ────────────────────────────────────────────────────────────────
  

  const closeToast = () =>
    setToast(p => ({ ...p, show: false, onConfirm: null }));

  const setFilter = (key, val) =>
    setFilters(p => ({ ...p, [key]: val, page: 1 }));

  const canModify = (user) => isGlobal || user.role !== 'admin';

  // ── delete ─────────────────────────────────────────────────────────────────
  const askDelete = (user) => {
    showToast('error', t('EmployeeDirectory.confirmDeleteMsg', { name: user.name }), {
      onConfirm: async () => {
        try {
          await deleteUser(user._id);
          closeToast();
          showToast('success', t('EmployeeDirectory.deleteSuccess'));
          fetchUsers();
        } catch (err) {
          closeToast();
          showToast('error', err.response?.data?.message || t('error'));
        }
      },
      confirmText: t('delete'),
      cancelText:  t('cancel'),
    });
  };

  // ── resend ─────────────────────────────────────────────────────────────────
  const askResend = (user) => {
    showToast('success', t('EmployeeDirectory.confirmResendMsg', { name: user.name }), {
      onConfirm: async () => {
        try {
          await resendActivation(user._id);
          closeToast();
          showToast('success', t('EmployeeDirectory.activationResent'));
        } catch (err) {
          closeToast();
          showToast('error', err.response?.data?.message || t('error'));
        }
      },
      confirmText: t('resend'),
      cancelText:  t('cancel'),
    });
  };

  // ── pagination ─────────────────────────────────────────────────────────────
  const getPageNums = () => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const cur  = filters.page;
    const nums = new Set([1, totalPages, cur, cur-1, cur+1, cur-2, cur+2]);
    return [...nums].filter(n => n >= 1 && n <= totalPages).sort((a, b) => a - b);
  };

  // ── options ────────────────────────────────────────────────────────────────
  const statusOptions = [
    { value: '',           label: t('EmployeeDirectory.allStatuses') },
    { value: 'active',     label: t('EmployeeDirectory.statusActive') },
    { value: 'resigned',   label: t('EmployeeDirectory.statusResigned') },
    { value: 'terminated', label: t('EmployeeDirectory.statusTerminated') },
    { value: 'suspended',  label: t('EmployeeDirectory.statusSuspended') },
    { value: 'former',     label: t('EmployeeDirectory.statusFormer') },
   
  ];

  const accountStatusOptions = [
  { value: '',          label: t('EmployeeDirectory.allAccountStatuses') },
  { value: 'activated', label: t('EmployeeDirectory.accountActivated') },
  { value: 'pending',   label: t('EmployeeDirectory.accountPending') },
];

  const roleOptions = [
    { value: '',      label: t('EmployeeDirectory.allRoles') },
    { value: 'staff', label: t('EmployeeDirectory.roleStaff') },
    { value: 'admin', label: t('EmployeeDirectory.roleAdmin') },
  ];

const workforceOptions = [
  { value: '',             label: t('EmployeeDirectory.allWorkforce') },
  { value: 'included',     label: t('EmployeeDirectory.workforceIncluded') },
  { value: 'view_control', label: t('EmployeeDirectory.workforceViewControl') },
];
  // ── render ─────────────────────────────────────────────────────────────────
  return (
    <div className="employee-directory" dir={isRTL ? 'rtl' : 'ltr'}>

      {/* Toast — استخدام الـ component الموجود */}
      <Toast
        show={toast.show}
        message={toast.message}
        type={toast.type}
        onClose={closeToast}
        onConfirm={toast.onConfirm}
        confirmText={toast.confirmText}
        cancelText={toast.cancelText}
        delay={4000}
      />

      {/* Header */}
      <div className="directory-header">
        <div>
          <h2 className="directory-title">{t('EmployeeDirectory.title')}</h2>
          <p className="directory-subtitle">
            {t('EmployeeDirectory.subtitle')}
            {!loading && (
              <span className="badge bg-secondary ms-2">
                {total} {t('EmployeeDirectory.employee')}
              </span>
            )}
          </p>
        </div>
        <div className="d-flex gap-2 flex-wrap directory-actions">

  <button
    className="btn btn-primary"
    onClick={() => navigate('/add-employee')}
  >
    <i className="fas fa-user-plus me-2" />
    {t('addEmployee')}
  </button>

  <button
    className="btn btn-info text-white"
    onClick={() => navigate('/admin/employees/bulk-import')}
  >
    <i className="fas fa-file-import me-2" />
    {t('bulkImportEmployees')}
  </button>

</div> 
        {/* <button className="btn btn-primary" onClick={() => navigate('/add-employee')}>
          <i className="fas fa-user-plus me-2" />{t('addEmployee')}
        </button> */}
      </div>

      {/* Filters */}
      <div className="filters-card">
        <div className="row g-3">

          {/* Name search */}
          <div className="col-12 col-md-3">
            <div className="filter-label">
              <i className="fas fa-search me-1" />{t('EmployeeDirectory.searchByName')}
            </div>
            <input className="form-control"
              placeholder={t('EmployeeDirectory.searchPlaceholder')}
              value={filters.name}
              onChange={e => handleNameChange(e.target.value)} />
          </div>

          {/* Branch */}
          <div className="col-6 col-md-2">
            <div className="filter-label">
              <i className="fas fa-building me-1" />{t('branch')}
            </div>
            <select className="form-select" value={filters.branch}
              onChange={e => setFilter('branch', e.target.value)}>
              <option value="">{t('EmployeeDirectory.allBranches')}</option>
              {branches.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}
            </select>
          </div>

          {/* Department */}
          <div className="col-6 col-md-2">
            <div className="filter-label">
              <i className="fas fa-sitemap me-1" />{t('EmployeeDirectory.department')}
            </div>
            <select className="form-select" value={filters.department}
              onChange={e => setFilter('department', e.target.value)}>
              <option value="">{t('EmployeeDirectory.allDepartments')}</option>
              {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
            </select>
          </div>

          {/* Role */}
          <div className="col-6 col-md-2">
            <div className="filter-label">
              <i className="fas fa-user-tag me-1" />{t('role')}
            </div>
            <select className="form-select" value={filters.role}
              onChange={e => setFilter('role', e.target.value)}>
              {roleOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>

          {/* Employment Status */}
          <div className="col-6 col-md-2">
            <div className="filter-label">
              <i className="fas fa-briefcase me-1" />{t('EmployeeDirectory.employmentStatus')}
            </div>
            <select className="form-select" value={filters.status}
              onChange={e => setFilter('status', e.target.value)}>
              {statusOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>

{/* Account Status */}
<div className="col-6 col-md-2">
  <div className="filter-label">
    <i className="fas fa-user-check me-1" />{t('EmployeeDirectory.accountStatus')}
  </div>
  <select className="form-select" value={filters.accountStatus}
    onChange={e => setFilter('accountStatus', e.target.value)}>
    {accountStatusOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
  </select>
</div>

{/* Workforce Participation */}
<div className="col-6 col-md-2">
  <div className="filter-label">
    <i className="fas fa-eye me-1" />{t('EmployeeDirectory.workforceStatus')}
  </div>
  <select className="form-select" value={filters.workforceParticipation}
    onChange={e => setFilter('workforceParticipation', e.target.value)}>
    {workforceOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
  </select>
</div>

          {/* Per page */}
          <div className="col-6 col-md-1">
            <div className="filter-label">{t('EmployeeDirectory.perPage')}</div>
            <select className="form-select" value={filters.limit}
              onChange={e => setFilters(p => ({ ...p, limit: +e.target.value, page: 1 }))}>
              {[10, 25, 50].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>

        </div>
      </div>

      {/* Table */}
      <div className="table-card">
        {loading ? (
          <div className="directory-loading">
            <div className="spinner-border text-primary mb-3" />
            <span>{t('loading')}</span>
          </div>
        ) : users.length === 0 ? (
          <div className="directory-empty">
            <i className="fas fa-users" />
            <p>{t('EmployeeDirectory.noEmployees')}</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table directory-table">
              <thead>
                <tr>
                  <th style={{ width: 44 }}>#</th>
                  <th>{t('name')}</th>
                  <th>{t('email')}</th>
                  <th>{t('branch')}</th>
                  {/* <th>{t('role')}</th> */}
                  <th>{t('EmployeeDirectory.department')}</th>

                  <th>{t('EmployeeDirectory.accountStatus')}</th>
                  <th>{t('EmployeeDirectory.employmentStatus')}</th>
                  <th className="text-center">{t('actions')}</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user, idx) => {
                  const empStatus = user.employmentHistory?.at(-1)?.status || 'active';
                  const empMeta   = EMP_STATUS_META[empStatus] || EMP_STATUS_META.active;
                  const roleMeta  = ROLE_META[user.role] || ROLE_META.staff;
                  const scopeMeta = user.role === 'admin' && user.adminScope?.type
                    ? SCOPE_META[user.adminScope.type] : null;
                  const isFormer  = ['resigned','terminated','suspended'].includes(empStatus);
                  const canAct    = canModify(user);

                  return (
                    <tr key={user._id} className={isFormer ? 'row-former' : ''}>

                      <td className="text-muted small" data-label="#">
                        {(filters.page - 1) * filters.limit + idx + 1}
                      </td>

                      <td data-label={t('name')}>
                        <div className="d-flex align-items-center gap-2">
                          {/* <div className={`user-avatar ${user.role}`}>
                            {user.name?.charAt(0)?.toUpperCase() || '?'}
                          </div> */}

                          <ProfileAvatar name={user.name} src={user.avatar?.sm}
                          userId={user._id}
                          size={48} />

                          <div>
                            <div className="user-name">{user.name}

                              {user.workforceParticipation === 'VIEW_CONTROL' && (
    <span className="badge bg-dark" style={{ fontSize: 10 }}
      title={t('EmployeeDirectory.workforceViewControlHint')}>
      <i className="fas fa-eye me-1" />
      {t('EmployeeDirectory.badgeViewControl')}
    </span>
  )}

                            </div>
                            {scopeMeta && (
                              <span className={`badge bg-${scopeMeta.bg}`} style={{ fontSize: 10 }}>
                                {t(scopeMeta.labelKey)}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="text-muted small" data-label={t('email')}>{user.email}</td>

                      <td data-label={t('branch')}>
                        <div className="d-flex flex-wrap gap-1">
                          {user.branches?.length
                            ? user.branches.map(b => (
                                <span key={b._id || b} className="branch-badge">
                                  {b.name || b}
                                </span>
                              ))
                            : <span className="text-muted">—</span>}
                        </div>
                      </td>

                      {/* <td>
                        <span className={`badge bg-${roleMeta.bg}`} style={{ fontSize: 11 }}>
                          {t(roleMeta.labelKey)}
                        </span>
                      </td> */}
<td data-label={t('EmployeeDirectory.department')}>
  <div className="d-flex flex-wrap gap-1">
    {user.departments?.length
      ? user.departments.map(d => (
          <span key={d._id || d} className="branch-badge">
            {d.name || d}
          </span>
        ))
      : <span className="text-muted">—</span>}
  </div>
</td>
                      <td data-label={t('EmployeeDirectory.accountStatus')}>{getAccountBadge(user, t)}</td>

                      <td data-label={t('EmployeeDirectory.employmentStatus')}>
                        <span className={`badge bg-${empMeta.bg}`} style={{ fontSize: 11 }}>
                          {t(empMeta.labelKey)}
                        </span>
                      </td>

                      <td>
                        <div className="d-flex gap-1 justify-content-center">

                          <button className="action-btn btn btn-sm btn-outline-secondary"
                            title={t('EmployeeDirectory.viewProfile')}
                            onClick={() => navigate(`/profile/${user._id}`)}>
                            <i className="fas fa-eye" />
                          </button>

                          {canAct && (
                            <button className="action-btn btn btn-sm btn-outline-primary"
                              title={t('EmployeeDirectory.edit')}
                              onClick={() => navigate(`/admin/employees/${user._id}/edit`)}>
                              <i className="fas fa-edit" />
                            </button>
                          )}

                          {!user.isActive && canAct && (
                            <button className="action-btn btn btn-sm btn-outline-warning"
                              title={t('EmployeeDirectory.resendActivation')}
                              onClick={() => askResend(user)}>
                              <i className="fas fa-paper-plane" />
                            </button>
                          )}


{isGlobal && (
  <button
    className="action-btn btn btn-sm btn-outline-danger"
    title={t('EmployeeDirectory.delete')}
    onClick={() => askDelete(user)}
  >
    <i className="fas fa-trash" />
  </button>
)}

                          

                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="directory-footer">
            <span>
              {t('EmployeeDirectory.showingPage')} {filters.page} {t('of')} {totalPages}
              {' · '}{total} {t('EmployeeDirectory.total')}
            </span>
            <nav className="directory-pager">
              <ul className="pagination pagination-sm mb-0">

                <li className={`page-item ${filters.page === 1 ? 'disabled' : ''}`}>
                  <button className="page-link"
                    onClick={() => setFilters(p => ({ ...p, page: p.page - 1 }))}>
                    {isRTL ? '›' : '‹'}
                  </button>
                </li>

                {getPageNums().map((p, i, arr) => (
                  <Fragment key={p}>
                    {i > 0 && arr[i] - arr[i-1] > 1 && (
                      <li className="page-item disabled">
                        <span className="page-link">…</span>
                      </li>
                    )}
                    <li className={`page-item ${p === filters.page ? 'active' : ''}`}>
                      <button className="page-link"
                        onClick={() => setFilters(prev => ({ ...prev, page: p }))}>
                        {p}
                      </button>
                    </li>
                  </Fragment>
                ))}

                <li className={`page-item ${filters.page === totalPages ? 'disabled' : ''}`}>
                  <button className="page-link"
                    onClick={() => setFilters(p => ({ ...p, page: p.page + 1 }))}>
                    {isRTL ? '‹' : '›'}
                  </button>
                </li>

              </ul>
            </nav>
          </div>
        )}
      </div>

    </div>
  );
}