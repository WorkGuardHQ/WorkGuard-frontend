// src/pages/RemotePermission.jsx
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import {
  grantRemotePermission,
  bulkGrantRemotePermission
} from '../services/remotePermission.service';
import { searchUsers }    from '../services/user.api';
import { getBranchLookup } from '../services/branch.api';

import UserSearch          from '../components/RemotePermission/UserSearch';
import SinglePermission    from '../components/RemotePermission/SinglePermission';
import BulkPermission      from '../components/RemotePermission/BulkPermission';
import BulkGrantResult     from '../components/RemotePermission/BulkGrantResult';
import RemotePermissionsList from './RemotePermissionsList';
import Toast from '../components/ui/Toast';
import '../style/remote-permission.css';

function RemotePermission() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('single');
  const [loading, setLoading]     = useState(false);
  // const [alert, setAlert]         = useState({ show: false, type: '', message: '' });
const [toast, setToast] = useState({
  show: false,
  type: '',
  message: '',
  onConfirm: null
});
  // ── Bulk result modal state ──
  const [bulkResult, setBulkResult] = useState(null);

  // ── Single Permission States ──
  const [selectedUser, setSelectedUser] = useState(null);
  const [singleBranch, setSingleBranch] = useState('');
  const [singleDate, setSingleDate]     = useState('');
  const [singleReason, setSingleReason] = useState('');

  // ── Bulk Permission States ──
  const [bulkMode, setBulkMode]         = useState('users');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [bulkBranch, setBulkBranch]     = useState('');
  const [dateFrom, setDateFrom]         = useState('');
  const [dateTo, setDateTo]             = useState('');
  const [bulkReason, setBulkReason]     = useState('');

  // ── Search / Data ──
  const [users, setUsers]               = useState([]);
  const [branches, setBranches]         = useState([]);
  const [searchQuery, setSearchQuery]   = useState('');
  const [isSearching, setIsSearching]   = useState(false);

  useEffect(() => { loadBranches(); }, []);

  /* ─────────────────────────────────────────── */

  const loadBranches = async () => {
    try {
      const response = await getBranchLookup();
      let branchesData = [];
      if (Array.isArray(response))               branchesData = response;
      else if (Array.isArray(response?.data))    branchesData = response.data;
      else if (Array.isArray(response?.data?.data)) branchesData = response.data.data;
      setBranches(branchesData);
    } catch {
      setBranches([]);
    }
  };

  const handleSearchUsers = async (query) => {
    setSearchQuery(query);
    if (query.length < 2) { setUsers([]); setIsSearching(false); return; }

    setIsSearching(true);
    try {
      const response = await searchUsers(query);
      let usersData = [];
      if (Array.isArray(response))               usersData = response;
      else if (Array.isArray(response?.data))    usersData = response.data;
      else if (Array.isArray(response?.data?.data)) usersData = response.data.data;
      setUsers(usersData);
    } catch {
      setUsers([]);
    } finally {
      setIsSearching(false);
    }
  };

  /* ── Alert helper (auto-dismiss in 5s) ── */
  // const showAlert = (type, message) => {
  //   setAlert({ show: true, type, message });
  //   setTimeout(() => setAlert({ show: false, type: '', message: '' }), 5000);
  // };
const showToast = (type, message, onConfirm = null) => {
  setToast(prev => ({
    ...prev,
    show: true,
    type,
    message,
    onConfirm
  }));
};
  /* ── Reset helpers ── */
  const resetSingleForm = () => {
    setSelectedUser(null);
    setSingleBranch('');
    setSingleDate('');
    setSingleReason('');
    setSearchQuery('');
    setUsers([]);
  };

  const resetBulkForm = () => {
    setSelectedUsers([]);
    setBulkBranch('');
    setDateFrom('');
    setDateTo('');
    setBulkReason('');
    setSearchQuery('');
    setUsers([]);
  };

  /* ─────────────────────────────────────────── */
  /*  GRANT — Single                             */
  /* ─────────────────────────────────────────── */

  const handleGrantSingle = async () => {
    if (!selectedUser) { showToast('warning', t('REMOTE_PERMISSION.SELECT_EMPLOYEE')); return; }
    if (!singleDate)   { showToast('warning', t('REMOTE_PERMISSION.SELECT_DATE'));     return; }

    setLoading(true);
    try {
      const response = await grantRemotePermission({
        userId:   selectedUser._id,
        branchId: singleBranch || undefined,
        date:     singleDate,
        reason:   singleReason
      });
      showToast('success', response.data?.message || t('REMOTE_PERMISSION.GRANT_SUCCESS'));
      resetSingleForm();
    } catch (error) {
      // 409 = duplicate — give specific message
      const msg = error.response?.data?.message || t('REMOTE_PERMISSION.GRANT_FAILED');
      showToast('error', msg);
    } finally {
      setLoading(false);
    }
  };

  /* ─────────────────────────────────────────── */
  /*  GRANT — Bulk                               */
  /* ─────────────────────────────────────────── */

  const handleGrantBulk = async () => {
    if (bulkMode === 'users' && selectedUsers.length === 0) {
      showToast('warning', t('REMOTE_PERMISSION.SELECT_EMPLOYEE_ONE')); return;
    }
    if (bulkMode === 'branch' && !bulkBranch) {
      showToast('warning', t('REMOTE_PERMISSION.SELECT_BRANCH')); return;
    }
    if (!dateFrom) {
      showToast('warning', t('REMOTE_PERMISSION.SELECT_DATE_FROM')); return;
    }

    setLoading(true);
    try {
      const payload = { reason: bulkReason || t('REMOTE_PERMISSION.BULK_DEFAULT_REASON') };

      if (bulkMode === 'users') payload.userIds  = selectedUsers.map(u => u._id);
      else                      payload.branchId = bulkBranch;

      if (dateTo) { payload.dateFrom = dateFrom; payload.dateTo = dateTo; }
      else        { payload.date = dateFrom; }

      const response = await bulkGrantRemotePermission(payload);
      const data     = response.data;

      if (data.allGranted) {
        // ✅ كل شيء نجح — alert بسيط يكفي
        showToast('success', data.summary || t('REMOTE_PERMISSION.BULK_GRANT_SUCCESS'));
        resetBulkForm();
      } else {
        // ⚠️ في تخطيات أو partial — افتح المودال التفصيلي
        setBulkResult(data);
        // لا نعمل reset هنا — المستخدم يشوف التفاصيل الأول
      }

    } catch (error) {
      // 500 حقيقي أو validation error — مش duplicate
      const msg = error.response?.data?.message || t('REMOTE_PERMISSION.BULK_GRANT_FAILED');
      showToast('error', msg);
    } finally {
      setLoading(false);
    }
  };

  /* ── Helpers ── */
  const toggleUserSelection = (user) => {
    const exists = selectedUsers.find(u => u._id === user._id);
    setSelectedUsers(exists
      ? selectedUsers.filter(u => u._id !== user._id)
      : [...selectedUsers, user]
    );
  };

  const selectUserForSingle = (user) => {
    setSelectedUser(user);
    setUsers([]);
    setSearchQuery(user.name);
  };

  /* ─────────────────────────────────────────── */
  /*  RENDER                                     */
  /* ─────────────────────────────────────────── */

  return (
    <div className="remote-permission-container">
      <div className="container">
        <div className="permission-card">

          {/* Header */}
          <div className="permission-header">
            <div className="d-flex align-items-center gap-3">
              <div className="permission-header-icon">
                <i className="fas fa-map-marker-alt fa-2x"></i>
              </div>
              <div>
                <h2 className="mb-1">{t('REMOTE_PERMISSION.remotePermissionManagement')}</h2>
                <p className="mb-0 opacity-75">{t('REMOTE_PERMISSION.remotePermissionDescription')}</p>
              </div>
            </div>
          </div>

          
          {/* Info box */}
          <div className="mx-4">
            <div className="info-box">
              <div className="d-flex gap-3">
                <div className="info-box-icon"><i className="fas fa-info-circle"></i></div>
                <div>
                  <h6 className="fw-bold mb-2">{t('REMOTE_PERMISSION.importantNote')}</h6>
                  <p className="mb-0 small">{t('REMOTE_PERMISSION.remotePermissionNote')}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <ul className="nav nav-tabs nav-tabs-custom px-4">
            {[
              { key: 'single', icon: 'user',    label: 'singlePermission'  },
              { key: 'bulk',   icon: 'users',   label: 'bulkPermission'    },
              { key: 'list',   icon: 'list',    label: 'permissionsList'   }
            ].map(({ key, icon, label }) => (
              <li className="nav-item" key={key}>
                <button
                  className={`nav-link ${activeTab === key ? 'active' : ''}`}
                  onClick={() => setActiveTab(key)}
                >
                  <i className={`fas fa-${icon} me-2`}></i>
                  {t(`REMOTE_PERMISSION.${label}`)}
                </button>
              </li>
            ))}
          </ul>

          {/* Tab Content */}
          <div className="p-4">
            {activeTab === 'single' && (
              <SinglePermission
                selectedUser={selectedUser}
                singleBranch={singleBranch}
                singleDate={singleDate}
                singleReason={singleReason}
                setSingleBranch={setSingleBranch}
                setSingleDate={setSingleDate}
                setSingleReason={setSingleReason}
                branches={branches}
                loading={loading}
                handleGrantSingle={handleGrantSingle}
                resetSingleForm={resetSingleForm}
                searchQuery={searchQuery}
                handleSearchUsers={handleSearchUsers}
                users={users}
                isSearching={isSearching}
                selectUserForSingle={selectUserForSingle}
                setSelectedUser={setSelectedUser}
                setSearchQuery={setSearchQuery}
                showToast={showToast}
              />
            )}

            {activeTab === 'bulk' && (
              <BulkPermission
                bulkMode={bulkMode}
                setBulkMode={setBulkMode}
                selectedUsers={selectedUsers}
                bulkBranch={bulkBranch}
                dateFrom={dateFrom}
                dateTo={dateTo}
                bulkReason={bulkReason}
                setBulkBranch={setBulkBranch}
                setDateFrom={setDateFrom}
                setDateTo={setDateTo}
                setBulkReason={setBulkReason}
                branches={branches}
                loading={loading}
                handleGrantBulk={handleGrantBulk}
                resetBulkForm={resetBulkForm}
                searchQuery={searchQuery}
                handleSearchUsers={handleSearchUsers}
                users={users}
                isSearching={isSearching}
                toggleUserSelection={toggleUserSelection}
                setSelectedUsers={setSelectedUsers}
                showToast={showToast}
              />
            )}

            {activeTab === 'list' && (
              <RemotePermissionsList branches={branches} 
              showToast={showToast}/>
            )}
          </div>
        </div>
      </div>

      {/* ── Bulk Result Modal — يظهر فقط لو في تخطيات ── */}
      {bulkResult && (
        <BulkGrantResult
          result={bulkResult}
          onClose={() => {
            setBulkResult(null);
            resetBulkForm();
          
          }}
          showToast={showToast}
        />
      )}

      <Toast
  show={toast.show}
  message={toast.message}
  type={toast.type}
  onConfirm={toast.onConfirm}
  onClose={() => setToast(prev => ({ ...prev, show: false }))}
/>

    </div>
  );
}

export default RemotePermission;