
import React, { useState, useEffect } from 'react';

// Branch services
import {
  getBranches,
  createBranch,
  updateBranch,
  deleteBranch
} from '../services/branch.api';

// Attendance services
import {
  getCurrentAttendanceByBranch,
  toggleEmergency
} from '../services/attendance.api';

import { useTranslation } from 'react-i18next';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Components
import BranchFormModal from '../components/branches/BranchFormModal';
import BranchTable from '../components/branches/BranchTable';
import CurrentAttendanceModal from '../components/attendance/CurrentAttendanceModal';
import { Toast, ConfirmModal, Loading } from '../components/branches/UIComponents';
import { isGlobalAdmin } from '../helpers/auth';
import OverageConfirmationToast from '../components/subscription/OverageConfirmationToast';

// Styles
import '../style/Adminbranches-modern.css';

// Fix Leaflet default icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.3/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.3/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.3/dist/images/marker-shadow.png',
});

function AdminBranches() {
  const { t } = useTranslation();

  // State Management
  const [branches, setBranches] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    lat: '',
    lng: '',
    radius: '',
    allowedIPs: '',
    transitThresholdMinutes: '',
    timezone: '',
  });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [attendanceData, setAttendanceData] = useState({});
  
  // Modal states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [branchToDelete, setBranchToDelete] = useState(null);
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [showBranchFormModal, setShowBranchFormModal] = useState(false); // ✅ New state
const [overageWarning, setOverageWarning] = useState(null);


  // Fetch Branches on Mount
  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const res = await getBranches();
        setBranches(res.data);
      } catch (err) {
        setError(t('adminBranches.error'));
      } finally {
        setLoading(false);
      }
    };
    fetchBranches();
  }, [t]);

  // Fetch Attendance Data for All Branches
  useEffect(() => {
    const fetchAttendanceForAllBranches = async () => {
      const newAttendanceData = {};
      for (const branch of branches) {
        try {
          const res = await getCurrentAttendanceByBranch(branch._id);
          newAttendanceData[branch._id] = res.data.data || [];
        } catch (err) {
          console.error(`Error fetching attendance for branch ${branch._id}:`, err);
        }
      }
      setAttendanceData(newAttendanceData);
    };
    if (branches.length > 0) {
      fetchAttendanceForAllBranches();
    }
  }, [branches]);

  // Auto-hide notifications after 5 seconds
  useEffect(() => {
    if (success || error) {
      const timer = setTimeout(() => {
        setSuccess('');
        setError('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [success, error]);

  // Handle Form Submit (Create/Update)
 const handleSubmit = async (
  e,
  forceConfirm = false
) => {
    e.preventDefault();
    setOverageWarning(null);
    setError('');
    setSuccess('');

    const allowedIPsString = String(formData.allowedIPs || '');
    const allowedIPsArray = allowedIPsString
      .split(',')
      .map((ip) => ip.trim())
      .filter((ip) => ip.length > 0);

    const dataToSend = {
      ...formData,
     timezone: formData.timezone || null,
      location: {
        lat: parseFloat(formData.lat) || 0,
        lng: parseFloat(formData.lng) || 0,
      },
      radius: parseFloat(formData.radius) || 0,
      allowedIPs: allowedIPsArray,
    };

    // Normalize transit threshold
    if (
      formData.transitThresholdMinutes === '' ||
      formData.transitThresholdMinutes === null ||
      typeof formData.transitThresholdMinutes === 'undefined'
    ) {
      dataToSend.transitThresholdMinutes = null;
    } else {
      dataToSend.transitThresholdMinutes = Number(formData.transitThresholdMinutes);
    }

    try {
      if (editingId) {
        const res = await updateBranch(editingId, dataToSend);
        // setBranches(branches.map((b) => (b._id === editingId ? res.data : b)));
        setBranches(branches.map((b) => (
  b._id === editingId ? res.data.data : b
)));
        setSuccess(t('adminBranches.branchUpdated'));
      } else {
        const res = await createBranch({
  ...dataToSend,
  confirmOverage: forceConfirm,
});
        // console.log(res.data);
        setBranches([...branches, res.data]);
        setSuccess(t('adminBranches.branchCreated'));
        setOverageWarning(null);
        
      }

      // Reset form and close modal
      setFormData({
        name: '',
        lat: '',
        lng: '',
        radius: '',
        allowedIPs: '',
        transitThresholdMinutes: '',
        timezone: '',
      });
      setEditingId(null);
      setShowBranchFormModal(false); // ✅ Close modal after submit
    } catch (err) {

  const response = err?.response?.data;

  if (
    err?.response?.status === 409 &&
    response?.requiresConfirmation
  ) {

    setOverageWarning(
      response.warning || response.warnings
    );

    return;
  }

  setError(
    response?.message ||
    t('adminBranches.error')
  );
}
  };

  // ✅ Handle Add New Branch
  const handleAddBranch = () => {
    // Reset form for new branch
    setFormData({
      name: '',
      lat: '',
      lng: '',
      radius: '',
      allowedIPs: '',
      transitThresholdMinutes: '',
      timezone: '',
    });
    setEditingId(null);
    setShowBranchFormModal(true);
  };

  // ✅ Handle Edit
  const handleEdit = (branch) => {
    setFormData({
      name: branch.name,
      lat: branch.location.lat,
      lng: branch.location.lng,
      radius: branch.radius,
      allowedIPs: branch.allowedIPs?.join(',') || '',
      transitThresholdMinutes:
        typeof branch.transitThresholdMinutes === 'number' ? branch.transitThresholdMinutes : '',
         timezone: branch.timezone || '',
    });
    setEditingId(branch._id);
    setShowBranchFormModal(true); // ✅ Open modal for editing
  };

  // Handle Delete Click
  const handleDeleteClick = (branch) => {
    setBranchToDelete(branch);
    setShowDeleteModal(true);
  };

  // Handle Delete Confirm
  const handleDelete = async () => {
    if (!branchToDelete) return;
    try {
      await deleteBranch(branchToDelete._id);
      setBranches(branches.filter((b) => b._id !== branchToDelete._id));
      setSuccess(t('adminBranches.branchDeleted'));
      setShowDeleteModal(false);
      setBranchToDelete(null);
    } catch (err) {
      setError(err.response?.data?.message || t('adminBranches.error'));
      setShowDeleteModal(false);
      setBranchToDelete(null);
    }
  };

  // Handle Cancel Delete
  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setBranchToDelete(null);
  };

  // ✅ Handle Cancel Form (Close Modal)
  const handleCancelForm = () => {
    setEditingId(null);
    setFormData({
      name: '',
      lat: '',
      lng: '',
      radius: '',
      allowedIPs: '',
      transitThresholdMinutes: '',
      timezone: '',
    });
    setShowBranchFormModal(false); // ✅ Close modal
  };

  // Handle Toggle Emergency
  const handleToggleEmergency = async (branchId, allowRemote) => {
    try {
      await toggleEmergency({ branchId, allowRemote });
      setBranches(
        branches.map((b) => (b._id === branchId ? { ...b, allowRemoteCheckin: allowRemote } : b))
      );
      setSuccess(
        allowRemote ? t('adminBranches.emergencyActivated') : t('adminBranches.emergencyDeactivated')
      );
    } catch (err) {
      setError(err.response?.data?.message || t('adminBranches.error'));
    }
  };

  // Handle View Attendance
  const handleViewAttendance = (branch) => {
    setSelectedBranch(branch);
    setShowAttendanceModal(true);
  };

  // Loading State
  if (loading) {
    return (
      <div className="admin-branches-container">
        <Loading message={t('adminBranches.loading')} />
      </div>
    );
  }

  return (
    <div className="admin-branches-container">
      {/* Page Header with Add Button */}
      <div className="page-header">
        <h2>
          <i className="fas fa-building"></i>
          {t('adminBranches.manageBranches')}
        </h2>
        {/* ✅ Add Branch Button */}

{isGlobalAdmin() && (

        <button 
          className="btn-primary-modern btn-modern"
          onClick={handleAddBranch}
        >
          <i className="fas fa-plus-circle"></i>
          {t('adminBranches.addBranch')}
        </button>)}
      </div>

      {/* Toast Notifications */}
      <Toast show={!!success} message={success} type="success" onClose={() => setSuccess('')} />
      <Toast show={!!error} message={error} type="error" onClose={() => setError('')} />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        show={showDeleteModal}
        title={t('adminBranches.delete')}
        message={
          <>
            {t('adminBranches.delete')} {t('adminBranches.branchName')}:{' '}
            <strong>{branchToDelete?.name}</strong>?
          </>
        }
        onConfirm={handleDelete}
        onCancel={handleCancelDelete}
      />

      {/* ✅ Branch Form Modal */}
      <BranchFormModal
        show={showBranchFormModal}
        formData={formData}
        setFormData={setFormData}
        editingId={editingId}
        onSubmit={handleSubmit}
        onCancel={handleCancelForm}
      />

      {/* Branch Table */}
      <BranchTable
        branches={branches}
        attendanceData={attendanceData}
        onEdit={handleEdit}
        onDelete={handleDeleteClick}
        onToggleEmergency={handleToggleEmergency}
        onViewAttendance={handleViewAttendance}
      />

      {/* Attendance Modal */}
      <CurrentAttendanceModal
        show={showAttendanceModal}
        branch={selectedBranch}
        onClose={() => setShowAttendanceModal(false)}
      />
      <OverageConfirmationToast
  warning={overageWarning}
  onClose={() => setOverageWarning(null)}
  onConfirm={async () => {

    setOverageWarning(null);

    await handleSubmit(
      { preventDefault() {} },
      true
    );

  }}
/>

    </div>
  );
}

export default AdminBranches;