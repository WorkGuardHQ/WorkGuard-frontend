
import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getTodayString } from '../../helpers/dateHelpers';

import { uploadAttachment } from '../../services/attachment.api';

import { calendarDaysBetween } from '../../helpers/dateHelpers';

import {
  submitLeave,
  getMyBranches,
  getLeaveAvailability ,
} from '../../services/Leave-services/leave.api';
import Toast from '../../components/ui/Toast';

/**
 * ================================
 * SubmitLeavePage
 * ================================
 * - Employee submits new leave
 * - Branch is REQUIRED
 * - Past dates blocked by backend (UI assists only)
 * - Holidays & balance validated by backend
 */
function SubmitLeavePage() {
  const { t } = useTranslation('leave');
const { t: tCommon } = useTranslation('translation');
  const navigate = useNavigate();

  /* ======================
     State
  ====================== */
  const [form, setForm] = useState({
    leaveType: '',
    startDate: '',
    endDate: '',
    reason: ''
  });

  const [branches, setBranches] = useState([]);
  const [branchId, setBranchId] = useState('');
  const [loading, setLoading] = useState(false);
  const [avail, setAvail] = useState(null);
  const [submitted, setSubmitted] = useState(false);
const [proofFile, setProofFile] = useState(null);

  const [toast, setToast] = useState({
    show: false,
    message: '',
    type: 'success'
  });

  const selectedBranch = branches.find(b => b._id === branchId);
const branchTZ = selectedBranch?.timezone || 'UTC';


const leaveYear = Number((form.startDate || getTodayString(branchTZ)).slice(0, 4));

useEffect(() => {
  if (!branchId) { setAvail(null); return; }
  let mounted = true;
  getLeaveAvailability({ branchId, year: leaveYear })
    .then(res => mounted && setAvail(res.data))
    .catch(() => mounted && setAvail(null));      // الباك هو المرجع، ده للإرشاد بس
  return () => { mounted = false; };
}, [branchId, leaveYear]);

const notInitialized = avail && avail.initialized === false;
const crossYear = form.startDate && form.endDate &&
  form.startDate.slice(0, 4) !== form.endDate.slice(0, 4);


  /* ======================
     Toast helpers
  ====================== */
  const showToast = (message, type = 'success') =>
    setToast({ show: true, message, type });

  const closeToast = () =>
    setToast(t => ({ ...t, show: false }));

  /* ======================
     Load my branches
  ====================== */
  useEffect(() => {
    let mounted = true;

    getMyBranches()
      .then(res => {
        if (!mounted) return;

        const list =
          res.data?.data ||
          res.data?.branches ||
          [];

        setBranches(list);

        // Auto-select if only one branch
        if (list.length === 1) {
          setBranchId(list[0]._id);
        }
      })
      .catch(() => {
        showToast(t('leave.form.branchLoadFailed'), 'error');
      });

    return () => {
      mounted = false;
    };
  }, [t]);

  /* ======================
     Estimated days (UI only)
  ====================== */



const estimatedDays = useMemo(() => {
  if (!form.startDate || !form.endDate) return null;
  const n = calendarDaysBetween(form.startDate, form.endDate);
  return n > 0 ? n : null;
}, [form.startDate, form.endDate]);

 
  /* ======================
     Disable submit (UX only)
  ====================== */
  const isSubmitDisabled =
    loading ||
    !branchId ||
    !form.leaveType ||
    !form.startDate ||
    !form.endDate ||
    !estimatedDays ||
    estimatedDays <= 0||
    notInitialized ||
    crossYear;

  /* ======================
     Submit handler
  ====================== */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    try {
      setLoading(true);

     const res = await submitLeave({
  leaveType: form.leaveType, startDate: form.startDate, endDate: form.endDate, reason: form.reason, branchId,
});
const leaveId = res.data?.leave?._id;

let proofFailed = false;
if (form.leaveType === 'sick' && proofFile && leaveId) {
  try { await uploadAttachment({ file: proofFile, category: 'leave_proof', subjectId: leaveId }); }
  catch { proofFailed = true; }
}

setSubmitted(true);
showToast(
  proofFailed ? t('leave.proofFailed', 'Request sent, but the file was not uploaded. You can add it from the request details.') : t('leave.toastSubmitted'),
  proofFailed ? 'warning' : 'success'
);
setTimeout(() => navigate(proofFailed && leaveId ? `/leaves/${leaveId}` : '/my-leaves'), proofFailed ? 2500 : 1200);

    } catch (err) {
      showToast(
        err?.response?.data?.message ||
        t('leave.toastError'),
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  /* ======================
     Render
  ====================== */
  return (
    <div className="container py-4">

      {/* ===== Header ===== */}
      <div className="mb-4">
        <h4 className="fw-semibold mb-1">
          <i className="fa-solid fa-calendar-plus me-2 text-primary" />
          {t('leave.submit.title')}
        </h4>
        <div className="text-muted small">
          {t('leave.submit.subtitle')}
        </div>
      </div>

      {/* ===== Form ===== */}
      <form onSubmit={handleSubmit} className="card shadow-sm">
        <div className="card-body row g-3">

          {/* Leave Type */}
          <div className="col-md-6">
            <label className="form-label">
              {t('leave.type')}
            </label>
            <select
              className="form-select"
              value={form.leaveType}
              onChange={e =>
                setForm(f => ({
                  ...f,
                  leaveType: e.target.value
                }))
              }
            >
              <option value="">
                {t('leave.selectLeaveType')}
              </option>
              <option value="annual" disabled={avail?.initialized && avail.remaining.annual <= 0}>
                {t('leave.types.annual')}
              </option>
              <option value="sick" disabled={avail?.initialized && avail.remaining.sick <= 0}>
                {t('leave.types.sick')}
              </option>
              <option value="unpaid">
                {t('leave.types.unpaid')}
              </option>
            </select>
          </div>

          {/* Branch (single) */}
          {branches.length === 1 && (
            <div className="col-md-6">
              <label className="form-label">
               
                {tCommon('branch')}
              </label>
              <input
                type="text"
                className="form-control"
                value={branches[0].name}
                disabled
              />
            </div>
          )}

          {/* Branch (multiple) */}
          {branches.length > 1 && (
            <div className="col-md-6">
              <label className="form-label">
                {tCommon('branch')}
              </label>
              <select
                className="form-select"
                value={branchId}
                onChange={e =>
                  setBranchId(e.target.value)
                }
                required
              >
                <option value="">
                  {t('leave.selectLeaveBranch')}
                </option>
                {branches.map(b => (
                  <option key={b._id} value={b._id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Start Date */}
          <div className="col-md-3">
            <label className="form-label">
              {t('leave.from')}
            </label>
            <input
              type="date"
              className="form-control"
              value={form.startDate}
              //min={new Date().toISOString().slice(0, 10)}
min={getTodayString(branchTZ || 'UTC')}
// min={branchTZ ? getTodayString(branchTZ) : undefined}
              onChange={e =>
                setForm(f => ({
                  ...f,
                  startDate: e.target.value,
                  endDate:
                    f.endDate &&
                    f.endDate < e.target.value
                      ? ''
                      : f.endDate
                }))
              }
            />
          </div>

          {/* End Date */}
          <div className="col-md-3">
            <label className="form-label">
              {t('leave.to')}
            </label>
            <input
              type="date"
              className="form-control"
              value={form.endDate}
              min={form.startDate || undefined}
              onChange={e =>
                setForm(f => ({
                  ...f,
                  endDate: e.target.value
                }))
              }
            />
          </div>


<div className="form-text">
  <i className="fas fa-globe me-1"></i>
  Timezone: <strong>{branchTZ || '—'}</strong>
</div>



{notInitialized && (
  <div className="col-12"><div className="alert alert-warning mb-0">
    {t('leave.submit.notInitialized', 'Leave balance is not initialized for this year. Please contact HR.')}
  </div></div>
)}
{crossYear && (
  <div className="col-12"><div className="alert alert-warning mb-0">
    {t('leave.submit.crossYear', 'A leave request cannot span two calendar years. Please submit a separate request for each year.')}
  </div></div>
)}
{avail?.initialized && (
  <div className="col-12 form-text">
    Annual: {avail.remaining.annual} · Sick: {avail.remaining.sick}
    {(avail.pending.annual > 0 || avail.pending.sick > 0) &&
      ` (pending: ${avail.pending.annual} / ${avail.pending.sick})`}
  </div>
)}


          {/* Estimated Days */}
          {estimatedDays && (
            <div className="col-12">
              <div className="alert alert-info py-2 mb-0">
                <i className="fa-solid fa-clock me-2" />
                {t('leave.estimatedDays')}:
                <strong className="ms-1">
                  {estimatedDays}
                </strong>
              </div>
              <div className="form-text mt-1">
  <i className="fa-solid fa-circle-info me-1" />
  {t('leave.paidBalanceNote')}
</div>
            </div>
          )}

          {/* Reason */}
          <div className="col-12">
            <label className="form-label">
              {t('leave.reason')}
            </label>
            <textarea
              className="form-control"
              rows="3"
              value={form.reason}
              onChange={e =>
                setForm(f => ({
                  ...f,
                  reason: e.target.value
                }))
              }
            />
          </div>

{/* Attachment */}
{form.leaveType === 'sick' && (
  <div className="col-12">
    <label className="form-label">{t('leave.proofLabel', 'Medical report (optional)')}</label>
    <input type="file" className="form-control" accept="application/pdf,image/*"
      onChange={(e) => setProofFile(e.target.files?.[0] || null)} />
    <div className="form-text">PDF or image, up to 3 MB. Images are compressed automatically.</div>
  </div>
)}

        </div>

        {/* ===== Actions ===== */}
        <div className="card-footer d-flex justify-content-end gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => navigate(-1)}
          >
            {t('cancel')}
          </button>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitDisabled}
          >
            {loading
              ? t('loading')
              : t('leave.submit.action')}
          </button>
        </div>
      </form>

      {/* ===== Toast ===== */}
      <Toast
        show={toast.show}
        message={toast.message}
        type={toast.type}
        onClose={closeToast}
      />
    </div>
  );
}

export default SubmitLeavePage;
