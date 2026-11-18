import { useTranslation } from 'react-i18next';
import LeaveStatusBadge from './LeaveStatusBadge';
// import { useNavigate } from 'react-router-dom';
import { formatDisplayDate, formatCalendarDate } from '../../../helpers/timezone';
import { getTodayString } from '../../../helpers/dateHelpers';
import ProfileAvatar from '../../common/ProfileAvatar';

function LeaveCard({
  leave,
  isAdmin,
  currentUserId,
  isGlobalAdmin,
  onApprove,
  onReject,
  onCancel,
  onOpenDetails
}) {
const { t } = useTranslation('leave');
// const { t: tCommon } = useTranslation('translation');
if (!leave) return null;

const tz = leave.timezone || 'UTC';
  

  const {
    _id,
    leaveType,
    startDate,
    endDate,
    // totalDays,
    status,
    reason,
    user,
    createdAt
  } = leave;

 const branchName =
  leave.metadata?.branchSnapshot?.name ||
  leave.branchName ||
  '—';

  const tzSource = leave.metadata?.timezoneSnapshot?.source;

  const tzSourceLabel = {
  branch: t('leave.tz.branch'),
  tenant: t('leave.tz.tenant'),
  user: t('leave.tz.user')
}[tzSource];

  // const formatDate = (d) => formatDisplayDate(d);

// const formatDate = (d) => formatDisplayDate(d, tz);
const formatDate = (d) => formatCalendarDate(d);

  // const today = new Date();
  // today.setHours(0, 0, 0, 0);

  // const leaveStart = new Date(startDate);
  // leaveStart.setHours(0, 0, 0, 0);

  // ✅ Admin can cancel approved leave ONLY if it has not started yet
  // const canCancelApproved =
  //   isAdmin &&
  //   status === 'approved' &&
  //   leaveStart > today;



const effectiveDates = leave.metadata?.effectiveDates || [];
const lastLeaveDay   = effectiveDates[effectiveDates.length - 1] || String(endDate).slice(0, 10);


const isOwn     = !!user?._id && String(user._id) === String(currentUserId);
const canManage = isAdmin && (!isOwn || isGlobalAdmin);
const todayStr  = getTodayString(tz);

const isExpiredPending = status === 'pending' && lastLeaveDay < todayStr;
const canApprove       = canManage && status === 'pending' && !isExpiredPending;
const canReject        = canManage && status === 'pending';
const canCancelApproved = canManage && status === 'approved' && lastLeaveDay >= todayStr;
const canWithdraw      = isOwn && status === 'pending';

// const canCancelApproved = isAdmin && status === 'approved' && lastLeaveDay >= getTodayString(tz);

// const canCancelApproved =
//   isAdmin && status === 'approved';


 const workingDays = leave.workingDays ?? leave.totalDays;


 

const displayStart = effectiveDates.length
  ? effectiveDates[0]
  : startDate;

const displayEnd = effectiveDates.length
  ? effectiveDates[effectiveDates.length - 1]
  : endDate;

  return (
    <div className="card shadow-sm mb-3 border-0">
      <div className="card-body">

        {/* ================= Header ================= */}
        <div className="d-flex justify-content-between align-items-start mb-2">
          <div>
            <h6 className="mb-1 fw-semibold">
              <i className="fa-solid fa-calendar-days me-2 text-primary" />
              {t(`leave.types.${leaveType}`)}
            </h6>

            {isAdmin && user && (
  <div className="text-muted small d-flex align-items-center gap-2">
    <ProfileAvatar name={user.name} src={user.avatar?.sm} userId={user._id}  size={48} />
    <span>{user.name} – {user.email}</span>
  </div>
)}
          </div>

          {/* <LeaveStatusBadge status={status} /> */}

         <LeaveStatusBadge leave={leave} isAdmin={isAdmin} />


        </div>

        {/* ================= Dates ================= */}
        <div className="row small mb-2">
          <div className="col-md-6">
            <i className="fa-solid fa-play text-muted me-1" />
            {t('leave.from')}:{' '}
            {/* <strong>{formatDate(startDate)}</strong> */}
            <strong>{formatDate(displayStart)}</strong>
          </div>

          <div className="col-md-6">
            <i className="fa-solid fa-stop text-muted me-1" />
            {t('leave.to')}:{' '}
            {/* <strong>{formatDate(endDate)}</strong> */}
            <strong>{formatDate(displayEnd)}</strong>
          </div>
    <div className="small text-muted mt-2 border-top pt-2">
  <div className="d-flex align-items-center gap-2">
    <i className="fa-solid fa-building" />
    <span>
      <strong>{t('leave.branch')}:</strong> {branchName}
    </span>
  </div>

  <div className="d-flex align-items-center gap-2">
    <i className="fa-solid fa-globe" />
    <span>
      <strong>{t('leave.timezone')}:</strong> <strong>{tz}</strong>
{tzSourceLabel && (
  <small className="ms-1 text-muted">
    ({tzSourceLabel})
  </small>
)}
    </span>
  </div>
</div>

        </div>

        {/* ================= Meta ================= */}
        <div className="row small mb-2">
          <div className="col-md-6">
            <i className="fa-solid fa-clock me-1 text-muted" />
            {t('leave.workingDays')}:{' '}
            {/* <strong>{totalDays}</strong> */}
            <strong>{workingDays}</strong>
          </div>

          <div className="col-md-6">
            <i className="fa-solid fa-paper-plane me-1 text-muted" />
            {t('leave.submitted')}:{' '}
            {/* {formatDate(createdAt)} */}
            {formatDisplayDate(createdAt, tz, {
  hour: '2-digit',
  minute: '2-digit'
})}

          </div>
                </div>

{/* ✅ جديد: ملاحظة الكنسل الجزئي */}
{leave.metadata?.partialCancel && (
  <div className="small text-warning-emphasis mt-1">
    <i className="fa-solid fa-scissors me-1" />
    {t('leave.partialCancelNote', {
      from: formatCalendarDate(leave.metadata.cancelledFrom),
    })}
  </div>
)}

{leave.metadata?.paidDays !== undefined && (
  <div className="small mt-1">
  <span className="text-success">
    {leave.metadata.paidDays} Paid
  </span>
  {' / '}
  <span className="text-danger">
    {leave.metadata.unpaidDays || 0} Unpaid
  </span>
</div>
)}
{leave.metadata?.unpaidDays > 0 && (
  <span className="text-danger ms-1">
    
    {t('leave.deduct')}</span>
)}

        {/* ================= Reason ================= */}
        {reason && (
          <div className="alert alert-light py-2 px-3 small mb-3">
            <i className="fa-solid fa-message me-2 text-muted" />
            {reason}
          </div>
        )}

        {/* ================= Actions ================= */}
        <div className="d-flex justify-content-between align-items-center">

          {/* Details */}
          <button
            className="btn btn-outline-primary btn-sm"
            onClick={() => onOpenDetails?.(_id)}
          >
            <i className="fa-solid fa-eye me-1" />
            {t('leave.details.title')}
          </button>

          {/* ===== Admin Actions ===== */}
          {/* {isAdmin && status === 'pending' && ( */}
            {(canApprove || canReject) && (
            <div className="d-flex gap-2">
              {/* <button
                className="btn btn-success btn-sm"
                onClick={() => onApprove?.(_id)}
              >
                <i className="fa-solid fa-check me-1" />
                {t('leave.approve')}
              </button> */}
{canApprove && (
  <button
    className="btn btn-success btn-sm"
    onClick={() => onApprove?.(_id)}
  >
    <i className="fa-solid fa-check me-1" />
    {t('leave.approve')}
  </button>
)}

              {/* <button
                className="btn btn-danger btn-sm"
                onClick={() => onReject?.(_id)}
              >
                <i className="fa-solid fa-xmark me-1" />
                {t('leave.reject')}
              </button> */}

              {canReject && (
  <button
    className="btn btn-danger btn-sm"
    onClick={() => onReject?.(_id)}
  >
    <i className="fa-solid fa-xmark me-1" />
    {t('leave.reject')}
  </button>
)}

            </div>
          )}

          {/* ===== Cancel Approved (Admin) ===== */}
          {canCancelApproved && (
            <button
              className="btn btn-outline-danger btn-sm"
              onClick={() => onCancel?.(_id)}
            >
              <i className="fa-solid fa-ban me-1" />
              {t('leave.cancelApproved')}
            </button>
          )}

          {/* ===== Cancel Pending (Employee) ===== */}
          {/* {!isAdmin && status === 'pending' && ( */}
            {canWithdraw && (
            <button
              className="btn btn-outline-danger btn-sm"
              onClick={() => onCancel?.(_id)}
            >
              <i className="fa-solid fa-ban me-1" />
              {t('leave.cancel')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default LeaveCard;
