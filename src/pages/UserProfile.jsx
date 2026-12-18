// UserProfile.jsx
import { useEffect, useMemo, useState, useCallback ,lazy, Suspense } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useRegisterOverlay } from "../helpers/keyboardActions";
import { isViewControlOnly } from '../helpers/auth';
import { getProfile, getUserById ,getUserHistory } from '../services/user.api';

import AttachmentPanel from '../components/attachments/AttachmentPanel';

import { getUserMonthlyReport }    from '../services/admin.api';
import { getAttendanceDayDetails } from '../services/admin.api';
import { getUserDevices }          from '../services/device.api';

import UserHeader                      from '../components/userProfile/ProfileHeader';
import UserStats                       from '../components/userProfile/ProfileStats';
import UserMonthSelector               from '../components/userProfile/UserMonthSelector';
import EmployeeAttendanceSummaryTable  from '../components/attendance/share/EmployeeAttendanceSummaryTable';
import EmployeeAttendanceDetailsModal  from '../components/attendance/share/EmployeeAttendanceDetailsModal';

import UserEmploymentStatus            from '../components/userProfile/UserEmploymentStatus';
import UserBiometricsSettings          from '../components/userProfile/UserBiometricsSettings';
import UserFeedbackSection             from '../components/userProfile/UserFeedbackSection';
import UserEffectiveAttendancePolicy   from '../components/userProfile/UserEffectiveAttendancePolicy';
// import UserDevices                     from '../components/adminDevice/UserDevices';
const UserDevices = lazy(() =>
  import('../components/adminDevice/UserDevices')
);

const MyAdvancesSection = lazy(() =>
  import('../components/payroll/advances/MyAdvancesSection')
);
const UserAdvancesSection = lazy(() =>
  import('../components/payroll/advances/UserAdvancesSection')
);
const HistoryTimeline = lazy(() => import('../components/history/HistoryTimeline'));

// import EmployeePayrollHistory          from './payroll/EmployeePayrollHistory';
const EmployeePayrollHistory = lazy(() =>
  import('./payroll/EmployeePayrollHistory')
);

import UserAssignedAttendancePolicies  from '../components/userProfile/UserAssignedAttendancePolicies';

import '../style/UserProfile.css';

const PAGE_SIZE = 7;

function Section({ icon, title, badge, defaultOpen = false, forceOpen = false, lazyMount = false, id, children, accent = '#6366f1', className = ''  }) {
   const [open, setOpen] = useState(defaultOpen || forceOpen);

     const [everOpened, setEverOpened] = useState(open);

       useEffect(() => { if (open) setEverOpened(true); }, [open]);

     // لو اتفعّل forceOpen بعد أول render (تغيّر الـ hash)
  useEffect(() => { if (forceOpen) setOpen(true); }, [forceOpen]);

  return (
        <div id={id} className={`up-section ${className}`}>

      <button className="up-section__header" onClick={() => setOpen(v => !v)} style={{ '--accent': accent }} aria-expanded={open}>
        <span className="up-section__left">
          <span className="up-section__icon" style={{ background: accent + '18', color: accent }}>
            <i className={icon} />
          </span>
          <span className="up-section__title">{title}</span>
          {badge !== undefined && <span className="up-section__badge" style={{ background: accent + '22', color: accent }}>{badge}</span>}
        </span>
        <span className={`up-section__chevron ${open ? 'up-section__chevron--open' : ''}`}>
          <i className="fas fa-chevron-down" />
        </span>
      </button>
      <div className={`up-section__body ${open ? 'up-section__body--open' : ''}`}>
         <div className="up-section__content">{(!lazyMount || everOpened) && children}</div>
      </div>
    </div>
  );
}

function QuickBtn({ icon, label, onClick, variant = 'primary' }) {
  const colors = {
    primary: { bg: '#6366f1', text: '#fff' },
    warning: { bg: '#f59e0b', text: '#fff' },
    success: { bg: '#10b981', text: '#fff' },
    danger:  { bg: '#ef4444', text: '#fff' },
  };
  const c = colors[variant] || colors.primary;
  return (
    <button className="up-quick-btn" onClick={onClick} style={{ '--btn-bg': c.bg, '--btn-text': c.text }}>
      <i className={icon} />
      <span>{label}</span>
    </button>
  );
}

function UserProfile() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();

  const location = useLocation();
const openAdvances = location.hash === '#advances';

const openFeedback = location.hash === '#feedback';

  const viewControlOnly = isViewControlOnly();
const isOwnProfile = id === 'me';
const isViewControlOwnProfile = viewControlOnly && isOwnProfile;

  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [monthlySummary, setMonthlySummary] = useState(null);
  const [page, setPage] = useState(1);
  const [loadingUser, setLoadingUser] = useState(true);
  const [loadingMonth, setLoadingMonth] = useState(false);
  const [error, setError] = useState(null);

  const [detailsDate, setDetailsDate] = useState(null);
  const [dayDetails, setDayDetails] = useState(null);        // ← مهم: نحفظ الـ dayDetails كامل
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [viewerId, setViewerId] = useState(null);
  /* Load User */
  useEffect(() => {
    const load = async () => {
      try {
        setLoadingUser(true);
        const profileRes = await getProfile();
        setIsAdmin(profileRes.data.role === 'admin');
        setViewerId(String(profileRes.data._id));

        if (id === 'me') {
          setUser(profileRes.data);
        } else {
          const res = await getUserById(id);
          setUser(res.data.user);
        }
      } catch {
        setError(t('error'));
        navigate('/');
      } finally {
        setLoadingUser(false);
      }
    };
    load();
  }, [id, navigate, t]);

  /* Load Monthly Report */
  // const reloadMonth = useCallback(async () => {
  //   if (!user?._id) return;
  //   setLoadingMonth(true);
  //   try {
  //     const res = await getUserMonthlyReport({ userId: user._id, year, month });
  //     setMonthlySummary(res.data.report);
  //   } finally {
  //     setLoadingMonth(false);
  //   }
  // }, [user?._id, year, month]);
const reloadMonth = useCallback(async () => {
  if (!user?._id || isViewControlOwnProfile) return;

  setLoadingMonth(true);

  try {
    const res = await getUserMonthlyReport({
      userId: user._id,
      year,
      month,
    });

    setMonthlySummary(res.data.report);
  } finally {
    setLoadingMonth(false);
  }
}, [user?._id, year, month, isViewControlOwnProfile]);

useEffect(() => {
  if (!user?._id || isViewControlOwnProfile) {
    setMonthlySummary(null);
    setPage(1);
    return;
  }

  setMonthlySummary(null);
  setPage(1);
  reloadMonth();
}, [user?._id, year, month, isViewControlOwnProfile, reloadMonth]);


useEffect(() => {
  if (loadingUser || !openAdvances) return;

  const timer = setTimeout(() => {
    document.getElementById('advances')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }, 200);

  return () => clearTimeout(timer);
}, [loadingUser, openAdvances, location.key]);

useEffect(() => {
  if (loadingUser || !openFeedback) return;
  const timer = setTimeout(() => {
    document.getElementById('feedback')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 150); // بعد ما الـ accordion يتفتح ويتحسب الارتفاع
  return () => clearTimeout(timer);
}, [loadingUser, openFeedback, location.key]);

  // useEffect(() => {
  //   if (!user?._id) return;
  //   setMonthlySummary(null);
  //   setPage(1);
  //   reloadMonth();
  // }, [user?._id, year, month]);

  /* Open Details - Get full dayDetails with effectiveTimezone */
  const openDetails = async (row) => {
    const dateStr = row.date;   // أو row.date.split('T')[0] لو محتاج
    try {
      setDetailsDate(dateStr);
      setLoadingDetails(true);

      const res = await getAttendanceDayDetails(user._id, dateStr);
      
      setDayDetails(res.data);   // ← نحفظ الـ object كامل (مهم جدًا)
    } catch (err) {
      console.error(err);
      setDayDetails({ records: [], transits: [] });
    } finally {
      setLoadingDetails(false);
    }
  };

//the overlay hook to close modal on ESC key
  const closeDetails = () => {
  setDetailsDate(null);
  setDayDetails(null);
};
useRegisterOverlay(!!detailsDate, closeDetails);
  /* Pagination */
  const pagedDays = useMemo(() => {
    if (!monthlySummary?.days) return [];
    const start = (page - 1) * PAGE_SIZE;
    return monthlySummary.days.slice(start, start + PAGE_SIZE);
  }, [monthlySummary, page]);

  const totalPages = useMemo(() => {
    if (!monthlySummary?.days) return 0;
    return Math.ceil(monthlySummary.days.length / PAGE_SIZE);
  }, [monthlySummary]);

   // Avatar Change
   const handleAvatarChange = useCallback(
    (avatar) => setUser((u) => ({ ...u, avatar })),
    []
  );

  if (loadingUser) return <div className="up-loader"><div className="up-loader__spinner" />{t('common.loading')}…</div>;
  if (error) return <div className="alert alert-danger m-4">{error}</div>;
  if (!user) return null;


   


  return (
    <div className="up-root animate-fade-in">

      <div className="up-header-wrap">
        <UserHeader user={user} isAdmin={isAdmin}   isViewControlOwnProfile={isViewControlOwnProfile}
         canEditAvatar={!!viewerId && viewerId === String(user._id)}
          onAvatarChange={handleAvatarChange}

 />
      </div>



{!isViewControlOwnProfile && (
  <div className="up-quick-actions">

    <QuickBtn
      icon="fa-solid fa-calendar-xmark"
      label={t("LeaveAbsence")}
      variant="warning"
      onClick={() =>
        navigate(`/admin/employees/${user._id}/leave-profile`)
      }
    />

    {isAdmin && (
      <QuickBtn
        icon="fas fa-calculator"
        label={t("PayrollPreview")}
        variant="success"
        onClick={() =>
          navigate(
            `/employees/${user._id}/payroll/preview?year=${year}&month=${month}`
          )
        }
      />
    )}

  </div>
)}



      <div className="up-body">
 {!isViewControlOwnProfile && (
  <Section lazyMount icon="fas fa-folder-open" title={t('Documents', 'Documents')} accent="#0ea5e9">
    <AttachmentPanel subjectType="user" subjectId={user._id}
      categories={['contract', 'national_id', 'certificate', 'other']} title=" " />
  </Section>
)}
        {isAdmin && (
         <div className="up-admin-grid">

          {!isViewControlOwnProfile && (
            <Section icon="fas fa-fingerprint" title={t("BiometricsSettings")}accent="#8b5cf6">
              <UserBiometricsSettings user={user} isAdmin={isAdmin} />
            </Section>
            )}

            
            <Section icon="fas fa-briefcase" title={t("EmploymentStatus")}  accent="#f59e0b">
              <UserEmploymentStatus user={user} isAdmin={isAdmin} onUpdated={() => window.location.reload()} />
            </Section>

            {!isViewControlOwnProfile && (
            <Section icon="fas fa-shield-alt" title={t("AttendancePolicies")} accent="#0ea5e9">
              <UserAssignedAttendancePolicies userId={user._id} />
            </Section>)}


            {!isViewControlOwnProfile && (
            <Section icon="fas fa-file-invoice-dollar"
             title={t("PayrollHistory")} accent="#10b981">
            
              <Suspense fallback={<div>Loading...</div>}>
  {/* <EmployeePayrollHistory userId={user._id} /> */}

  <EmployeePayrollHistory
  userId={user._id}
  employmentStartDate={
    user.employmentStartDate ||
    user.employmentHistory?.[0]?.startDate
  }
  originalEmploymentStartDate={user.originalEmploymentStartDate}
/>

</Suspense>

            </Section>)}



{!isViewControlOwnProfile && (
  <Section lazyMount icon="fas fa-clock-rotate-left" title={t('history.title')} accent="#64748b">
    <Suspense fallback={<div>Loading...</div>}>
      <HistoryTimeline fetcher={getUserHistory} entityId={user._id} exportUrl={`/users/${user._id}/history`}/>
    </Suspense>
  </Section>
)}


{!isViewControlOwnProfile && (
  <Section
    id="advances"
    forceOpen={openAdvances}
    icon="fas fa-hand-holding-usd"
    title={t("SalaryAdvances", "Salary Advances")}
    accent="#0ea5e9"
  >
    <Suspense fallback={<div>Loading...</div>}>
      <UserAdvancesSection userId={user._id} user={user} />
    </Suspense>
  </Section>
)}

           </div>
        )}


   {!isAdmin && isOwnProfile && !viewControlOnly && (
     <Section icon="fas fa-file-invoice-dollar" title={t("PayrollHistory")} accent="#10b981">
       <Suspense fallback={<div>Loading...</div>}>
        <EmployeePayrollHistory
  self
  employmentStartDate={
    user.employmentStartDate ||
    user.employmentHistory?.[0]?.startDate
  }
  originalEmploymentStartDate={user.originalEmploymentStartDate}
/>
       </Suspense>
     </Section>
   )}


            {/*   سلف الراتب (الموظف) */}
{!isAdmin && isOwnProfile && !viewControlOnly && (
  <Section 
   id="advances"
  forceOpen={openAdvances}
  icon="fas fa-hand-holding-usd" title={t("SalaryAdvances", "Salary Advances")} accent="#0ea5e9">
    <Suspense fallback={<div>Loading...</div>}>
      <MyAdvancesSection />
    </Suspense>
  </Section>
)}

        <Section
         id="feedback"
  forceOpen={openFeedback}
        icon="fas fa-comments" title={t("FeedbackWarnings")} accent="#ef4444">
          <UserFeedbackSection userId={user._id} isAdmin={isAdmin}
            timezone={user.workTimezone}
 />
        </Section>

        {isAdmin && !isViewControlOwnProfile && (

          <Section icon="fas fa-laptop" title={t("RegisteredDevices")} accent="#6366f1">
<Suspense fallback={<div>Loading...</div>}>
  <UserDevices user={user} isAdmin={isAdmin} />
</Suspense>
          </Section>
        )}

        {/* Attendance Section */}
        {!isViewControlOwnProfile && (
        <div className="up-attendance">
          <UserMonthSelector year={year} month={month} onChange={({ year, month }) => { setYear(year); setMonth(month); }} />

          <UserStats monthlyReport={monthlySummary} showPayroll={isAdmin} />

          <div className="up-table-wrap">
            <EmployeeAttendanceSummaryTable
              rows={pagedDays}
              loading={loadingMonth}
              showEmployeeColumn={false}          
              fallbackTZ={user?.tenantTimezone || 'UTC'}
              onOpenDetails={openDetails}
            />
          </div>

          {totalPages > 1 && (
            <div className="up-pagination">
              <button className="up-page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
                <i className="fas fa-chevron-left" />
              </button>
              <span className="up-page-info">{page} / {totalPages}</span>
              <button className="up-page-btn" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>
                <i className="fas fa-chevron-right" />
              </button>
            </div>
          )}
        </div>)}
      </div>

      {/* Details Modal - Using the shared component with full dayDetails */}
      <EmployeeAttendanceDetailsModal
        show={!!detailsDate}
        loading={loadingDetails}
        dayDetails={dayDetails}                    // ← مهم: نمرر الـ object كامل
        user={user}
        date={detailsDate}
        isAdmin={isAdmin}
        onClose={() => {
          setDetailsDate(null);
          setDayDetails(null);
        }}
        onSaved={async () => {
          await openDetails({ date: detailsDate });
          await reloadMonth();
        }}
      />
    </div>
  );
}

export default UserProfile;
