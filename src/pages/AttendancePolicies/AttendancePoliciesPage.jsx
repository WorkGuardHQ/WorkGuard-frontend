

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useRegisterOverlay } from "../../helpers/keyboardActions";

import { getAttendancePolicies } from '../../services/attendancePolicy.api';
import AttendancePolicyTable from '../../components/attendancePolicy/AttendancePolicyTable';
import AttendancePolicyFormModal from '../../components/attendancePolicy/AttendancePolicyFormModal';
import Toast from '../../components/ui/Toast';
import AttendancePolicyNotes from '../../components/attendancePolicy/AttendancePolicyNotes';
// import { isGlobalAdmin } from '../../helpers/auth';

import '../../style/AttendancePoliciesPage.css';

const AttendancePoliciesPage = () => {
  const { t } = useTranslation();

  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState(null);

  
  const [toast, setToast] = useState(null);
const [activeFilter, setActiveFilter] = useState(null);
const [tenantTimezone, setTenantTimezone] = useState('UTC');

//
const closeModal = () => {
  setShowModal(false);
};
useRegisterOverlay(showModal, closeModal);
  /* =========================
     Load Policies 
  ========================= */
  const loadPolicies = async () => {
    try {
      setLoading(true);
      const res = await getAttendancePolicies({ limit: 50 });
      
// console.log('FULL RESPONSE:', res);
// console.log('META:', res.meta);

      setPolicies(res.data || []);

      setTenantTimezone(res.meta?.timezone || 'UTC');

    } catch {
      setToast({
        type: 'error',
        message: t('attendancePolicy.loadError')
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPolicies();
  }, []);



  
  /* =========================
     Stats (UI فقط)
  ========================= */
  const stats = [
    {
      label: t('attendancePolicy.totalPolicies'),
      value: policies.length,
      icon: 'fa-list-alt',
      color: 'primary',
       filterKey: null
    },
    {
      label: t('common.active'),
      value: policies.filter(p => p.active).length,
      icon: 'fa-check-circle',
      color: 'success',
      filterKey: 'active'
    },
    {
      label: t('common.inactive'),
      value: policies.filter(p => !p.active).length,
      icon: 'fa-times-circle',
      color: 'warning',
       filterKey: 'inactive'
    },
    {
      label: t('attendancePolicy.global'),
      value: policies.filter(p => p.scope === 'global').length,
      icon: 'fa-globe',
      color: 'info',
      filterKey: 'global'
    }
    
  ];
const filteredPolicies = (() => {
  if (!activeFilter) return policies;

  if (activeFilter === 'active') {
    return policies.filter(p => p.active);
  }

  if (activeFilter === 'inactive') {
    return policies.filter(p => !p.active);
  }

  if (activeFilter === 'global') {
    return policies.filter(p => p.scope === 'global');
  }

  return policies;
})();

  return (
    <div className="attendance-policies-page">
      <div className="container-fluid">

        {/* Header (من الكومنت) */}
        <div className="page-header mb-4">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div>
              <h2 className="page-title mb-1">
                <i className="fas fa-sliders-h me-2" />
                {t('attendancePolicy.pageTitle')}
              </h2>
              <p className="page-subtitle mb-0">
                {t('attendancePolicy.pageSubtitle')}
              </p>
            </div>



            <button
              className="btn btn-primary btn-create"
              onClick={() => {
                setEditingPolicy(null);
                setShowModal(true);
              }}
            >
              <i className="fas fa-plus me-2" />
              {t('attendancePolicy.create')}
            </button>
          </div>
        </div>

        {/* Stats (من الكومنت) */}
    <div className="row g-3 mb-4">
  {stats.map((stat, i) => {
    const isActive = activeFilter === stat.filterKey;

    return (
      <div key={i} className="col-6 col-lg-3"> 
        <div
          className={`stat-card stat-card-${stat.color} ${
            isActive ? 'stat-card-active' : ''
          }`}
          role="button"
          onClick={() =>
            setActiveFilter(prev =>
              prev === stat.filterKey ? null : stat.filterKey
            )
          }
        >
          <div className="stat-icon">
            <i className={`fas ${stat.icon}`} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{stat.value}</div>
            <div className="stat-label">{stat.label}</div>
          </div>
        </div>
      </div>
    );
  })}
</div>

  
        {/* TABLE (النسخة الأولى الشغالة) */}
        <AttendancePolicyTable
     
           policies={filteredPolicies}
          loading={loading}
          onEdit={(p) => {
            setEditingPolicy(p);
            setShowModal(true);
          }}
          onReload={loadPolicies}
          tenantTimezone={tenantTimezone}
        />
{/* Notes / Rules */}
<AttendancePolicyNotes t={t} />
        {/* Modal */}
        <AttendancePolicyFormModal
          show={showModal}
          editingPolicy={editingPolicy}
          // onClose={() => setShowModal(false)}
          onClose={closeModal}
          onSuccess={() => {
            // setShowModal(false);
            closeModal();
            loadPolicies();
            setToast({
              type: 'success',
              message: t('attendancePolicy.saved')
            });
          }}
           tenantTimezone={tenantTimezone}
        />

        {/* Toast */}
        {toast && (
          <Toast
          show={true}
            type={toast.type}
            message={toast.message}
            onClose={() => setToast(null)}
          />
        )}

      </div>
    </div>
  );
};

export default AttendancePoliciesPage;