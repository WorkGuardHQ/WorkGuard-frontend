
// // src/components/userProfile/ProfileHeader.jsx
// import { useTranslation } from 'react-i18next';
// import { employmentStatusMap } from '../../helpers/userHelpers';
// import {  formatDisplayDate,} from '../../helpers/timezone';
// /* ── helpers ── */
// function fmt12(time) {
//   if (!time) return null;
//   const [h, m] = time.split(':').map(Number);
//   const ampm = h >= 12 ? 'PM' : 'AM';
//   const h12  = h % 12 || 12;
//   return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
// }

// function InfoRow({ icon, label, value }) {
//   if (!value) return null;
//   return (
//     <div className="d-flex align-items-start gap-2 mb-1" style={{ fontSize: '0.83rem', color: '#475569' }}>
//       <i className={`fa-solid ${icon} mt-1`} style={{ width: 14, color: '#94a3b8', flexShrink: 0 }} />
//       <span><span style={{ color: '#64748b', fontWeight: 500 }}>{label}:</span> {value}</span>
//     </div>
//   );
// }

// function formatShiftTime(time) {
//   if (!time) return null;

//   const [h, m] = time.split(':').map(Number);
//   const ampm = h >= 12 ? 'PM' : 'AM';
//   const h12  = h % 12 || 12;

//   return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
// }
// function Badge({ color, icon, text }) {
//   const colors = {
//     success: { bg: '#dcfce7', text: '#15803d' },
//     danger:  { bg: '#fee2e2', text: '#b91c1c' },
//     warning: { bg: '#fef9c3', text: '#854d0e' },
//     info:    { bg: '#dbeafe', text: '#1d4ed8' },
//     purple:  { bg: '#ede9fe', text: '#6d28d9' },
//     gray:    { bg: '#f1f5f9', text: '#475569' },
//   };
//   const c = colors[color] || colors.gray;
//   return (
//     <span className="d-inline-flex align-items-center gap-1 me-1 mb-1"
//       style={{ background: c.bg, color: c.text, fontSize: '0.73rem', fontWeight: 600,
//         padding: '3px 10px', borderRadius: 20, whiteSpace: 'nowrap' }}>
//       {icon && <i className={`fa-solid ${icon}`} style={{ fontSize: 10 }} />}
//       {text}
//     </span>
//   );
// }

// export default function UserHeader({ user, isAdmin ,  isViewControlOwnProfile = false,
// }) {
//   const { t } = useTranslation();
//   if (!user) return null;

//   const currentStatus  = user?.employmentHistory?.at(-1)?.status;
//   const empStatus      = employmentStatusMap[currentStatus] || employmentStatusMap.active;
//   const isGlobal       = user.adminScope?.type === 'GLOBAL';
//   const isBranchAdmin  = user.adminScope?.type === 'BRANCH';
//   const adminBranches  = user.adminScope?.branches || [];
// const isViewControl =
//   user.role === 'admin' &&
//   (
//     user.workforceParticipation === 'VIEW_CONTROL' ||
//     isViewControlOwnProfile
//   );
//   // const workHours = user.workStartTime && user.workEndTime
//   //   ? `${fmt12(user.workStartTime)} – ${fmt12(user.workEndTime)}`
//   //   : null;

// // const tz = user.workTimezone || user.branch?.timezone || 'UTC';


// // ✅ effectiveWorkTimezone جاية جاهزة من الباك (getUserById) — نفس منطق shiftTZ
// // المستخدم في حساب التأخير/الانصراف، مصدر حقيقة واحد
// const tz = user.effectiveWorkTimezone ;

// const workHours = user.workStartTime && user.workEndTime ? (
//   <>
//     {formatShiftTime(user.workStartTime)} – {formatShiftTime(user.workEndTime)}
//    <small className="text-muted ms-2">({tz})</small>
//   </>
// ) : null;

//   // const workHours = user.workStartTime && user.workEndTime
//   // ? `${formatDisplayTime(new Date(`1970-01-01T${user.workStartTime}:00`), user.workTimezone || user.branch?.timezone)}
//   //    – 
//   //    ${formatDisplayTime(new Date(`1970-01-01T${user.workEndTime}:00`), user.workTimezone || user.branch?.timezone)}`
//   // : null;

// const adminScopeLabel = isGlobal
//   ? t('globalAdmin')
//   : isBranchAdmin
//     ? `${t('branchAdmin')}${
//         adminBranches.filter(b => b?.name).length
//           ? ` (${adminBranches
//               .filter(b => b?.name)
//               .map(b => b.name)
//               .join(', ')})`
//           : ''
//       }`
//     : null;

//   return (
//     <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0',
//       boxShadow: '0 2px 12px rgba(0,0,0,0.07)', marginBottom: '1.25rem', overflow: 'hidden' }}>

//       {/* ── Top gradient strip ── */}
//       <div style={{ height: 6, background: 'linear-gradient(90deg,#3b82f6,#6366f1,#8b5cf6)' }} />

//       <div className="p-4">
//         <div className="row g-3 align-items-start">

//           {/* ── Avatar + name ── */}
//           <div className="col-auto">
//             <div style={{ width: 64, height: 64, borderRadius: '50%',
//               background: 'linear-gradient(135deg,#3b82f6,#6366f1)',
//               display: 'flex', alignItems: 'center', justifyContent: 'center',
//               color: '#fff', fontSize: '1.5rem', fontWeight: 700, flexShrink: 0 }}>
//               {user.name?.charAt(0)?.toUpperCase() || '?'}
//             </div>
//           </div>

//           {/* ── Main info ── */}
//           <div className="col">
//             <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
//               <h5 style={{ margin: 0, fontWeight: 700, color: '#0f172a', fontSize: '1.1rem' }}>
//                 {user.name}
//               </h5>
//               {/* Badges row */}
//               <Badge
//                 color={user.isActive ? 'success' : 'warning'}
//                 icon={user.isActive ? 'fa-circle-check' : 'fa-clock'}
//                 text={user.isActive ? t('accountActive') : t('pendingActivation')}
//               />
//               <Badge
//                 color={empStatus.color || 'gray'}
//                 icon={empStatus.icon}
//                 text={t(`employment.status.${currentStatus}`) || currentStatus}
//               />
//               <Badge
//                 color="gray"
//                 icon="fa-user-tag"
//                 text={t(user.role) || user.role}
//               />
//               {isViewControl && (
//   <Badge
//     color="info"
//     icon="fa-eye"
//     text={t('workforce.viewControl')}
//   />
// )}

//            {!isViewControlOwnProfile && user.isFullyRemote && (
//   <Badge
//      color="purple"
//     icon="fa-laptop"
//     text={t('FullyRemote')}
//   />
// )}
//            {!isViewControlOwnProfile && user.isNightShift && (
//   <Badge
//     color="purple"
//     icon="fa-moon"
//     text={t('nightShift')}
//   />
// )}



// {!isViewControlOwnProfile && user.allowRemoteAbsence && (
//   <Badge
//     color="info"
//     icon="fa-house-laptop"
//     text={t('remote')}
//   />
// )}
//             </div>

//             <div style={{ color: '#64748b', fontSize: '0.83rem', marginBottom: 8 }}>
//               <i className="fa-solid fa-envelope me-1" style={{ color: '#94a3b8' }} />
//               {user.email}
//               {user.phone && (
//                 <span className="ms-3">
//                   <i className="fa-solid fa-phone me-1" style={{ color: '#94a3b8' }} />
//                   {user.phone}
//                 </span>
//               )}
//             </div>

//             {/* Info rows */}
//             <div className="row g-0">
//               <div className="col-md-6">
//                 <InfoRow icon="fa-building"      label={t('branches')}      value={user.branches?.filter(b=>b?.name).map(b=>b.name).join(', ')} />
//                 <InfoRow icon="fa-sitemap"       label={t('department')}    value={user.departments?.filter(d=>d?.name).map(d=>d.name).join(', ')} />
//                 {/* <InfoRow icon="fa-calendar-day"  label={t('startDate')}     value={user.employmentStartDate ? new Date(user.employmentStartDate).toLocaleDateString('en-GB') : null} /> */}



//                 <InfoRow
//   icon="fa-calendar-day"
//   label={t('startDate')}
//   value={
//     user.employmentStartDate
//       ? formatDisplayDate(
//           user.employmentStartDate,
//           user.employmentHistory?.[0]?.startTimezoneSnapshot ||
//             user.effectiveWorkTimezone ||
//             'UTC'
//         )
//       : null
//   }
// />

// {user.originalEmploymentStartDate && (
//   <InfoRow
//     icon="fa-calendar-check"
//     label={t('originalHireDate')}
//     value={formatDisplayDate(
//       user.originalEmploymentStartDate,
//       user.effectiveWorkTimezone || 'UTC'
//     )}
//   />
// )}

// {!isViewControlOwnProfile && (
//                 <InfoRow icon="fa-calendar-week" label={t('workingDays')}   value={user.workingDaysNames?.join(', ')} />
//                 )}
//               </div>
//               <div className="col-md-6">
                
// {!isViewControlOwnProfile && (
//                 <InfoRow icon="fa-clock"         label={t('workingHours')}  value={workHours} />
//                 )}
//                 <InfoRow icon="fa-location-dot"  label={t('address')}       value={user.address} />
//                 {adminScopeLabel && (
//                   <InfoRow icon="fa-shield-halved" label={t('adminScope')} value={adminScopeLabel} />
//                 )}
//                 {isAdmin && !isViewControlOwnProfile && user.salary && (
//                   <InfoRow icon="fa-coins"       label={t('salary')}        value={`${user.salary} ${t('currency')}`} />
//                 )}
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }


// src/components/userProfile/
import { useTranslation } from 'react-i18next';
import { employmentStatusMap } from '../../helpers/userHelpers';
import { formatDisplayDate,formatCalendarDate  } from '../../helpers/timezone';
import ProfileAvatar from '../common/ProfileAvatar';
import AvatarUploader from './AvatarUploader';
import { formatMoney } from '../../helpers/currency';

import '../../style/profileHeader.css';

function formatShiftTime(time) {
  if (!time) return null;
  const [h, m] = time.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}

function Badge({ color = 'gray', icon, text }) {
  return (
    <span className={`ph-badge ph-badge--${color}`}>
      {icon && <i className={`fa-solid ${icon}`} />}
      {text}
    </span>
  );
}

function Row({ icon, label, children, ltr = false }) {
  if (!children) return null;
  return (
    <div className="ph-row">
      <div className="ph-row__label">
        <i className={`fa-solid ${icon}`} />
        {label}
      </div>
      <div className="ph-row__value" dir={ltr ? 'ltr' : undefined}>
        {children}
      </div>
    </div>
  );
}

function Fact({ icon, label, children }) {
  if (!children) return null;
  return (
    <div className="ph-fact">
      <div className="ph-fact__label">
        <i className={`fa-solid ${icon}`} />
        {label}
      </div>
      <div className="ph-fact__value">{children}</div>
    </div>
  );
}

export default function UserHeader({ user, isAdmin, isViewControlOwnProfile = false ,  canEditAvatar = false, onAvatarChange,}) {
const { t, i18n } = useTranslation();  if (!user) return null;

  const currentStatus = user?.employmentHistory?.at(-1)?.status;
  const empStatus = employmentStatusMap[currentStatus] || employmentStatusMap.active;
  const isGlobal = user.adminScope?.type === 'GLOBAL';
  const isBranchAdmin = user.adminScope?.type === 'BRANCH';
  const adminBranches = user.adminScope?.branches || [];
  const isViewControl =
    user.role === 'admin' &&
    (user.workforceParticipation === 'VIEW_CONTROL' || isViewControlOwnProfile);

  const tz = user.effectiveWorkTimezone;

  const workHours =
    user.workStartTime && user.workEndTime ? (
      <>
        <span dir="ltr" className="ph-nowrap">
          {formatShiftTime(user.workStartTime)} – {formatShiftTime(user.workEndTime)}
        </span>
        {tz && <small className="ph-tz" dir="ltr">{tz}</small>}
      </>
    ) : null;

  const startDate = user.employmentStartDate
    ? formatDisplayDate(
        user.employmentStartDate,
        user.employmentHistory?.[0]?.startTimezoneSnapshot || user.effectiveWorkTimezone || 'UTC'
      )
    : null;

  const adminScopeLabel = isGlobal
    ? t('globalAdmin')
    : isBranchAdmin
      ? `${t('branchAdmin')}${
          adminBranches.filter((b) => b?.name).length
            ? ` (${adminBranches.filter((b) => b?.name).map((b) => b.name).join(', ')})`
            : ''
        }`
      : null;

  const branches = user.branches?.filter((b) => b?.name).map((b) => b.name).join(', ');
  const departments = user.departments?.filter((d) => d?.name).map((d) => d.name).join(', ');
  const subtitle = [t(user.role) || user.role, departments].filter(Boolean).join(' · ');

  return (
    <div className="ph-card">

      <div className="ph-body">
        {/* Identity */}
              
{/* Identity */}
<div className="ph-head">
  <div className="ph-avatar-wrap">
    <ProfileAvatar name={user.name} src={user.avatar?.lg} size={88} priority />
    {canEditAvatar && (
      <AvatarUploader hasAvatar={!!user.avatar} onChange={onAvatarChange} />
    )}
  </div>

  <div className="ph-head__text">
    <h5 className="ph-name">{user.name}</h5>
    {subtitle && (
      <div className="ph-subtitle">
        <bdi>{subtitle}</bdi>
      </div>
    )}
  </div>
</div>


        <div className="ph-badges">
          <Badge
            color={user.isActive ? 'success' : 'warning'}
            icon={user.isActive ? 'fa-circle-check' : 'fa-clock'}
            text={user.isActive ? t('accountActive') : t('pendingActivation')}
          />
          <Badge
            color={empStatus.color || 'gray'}
            icon={empStatus.icon}
            text={t(`employment.status.${currentStatus}`) || currentStatus}
          />
          {isViewControl && <Badge color="info" icon="fa-eye" text={t('workforce.viewControl')} />}
          {!isViewControlOwnProfile && user.isFullyRemote && (
            <Badge color="purple" icon="fa-laptop" text={t('FullyRemote')} />
          )}
          {!isViewControlOwnProfile && user.isNightShift && (
            <Badge color="purple" icon="fa-moon" text={t('nightShift')} />
          )}
          {!isViewControlOwnProfile && user.allowRemoteAbsence && (
            <Badge color="info" icon="fa-house-laptop" text={t('remote')} />
          )}
        </div>

        {/* Quick facts */}
        {(startDate || (!isViewControlOwnProfile && workHours)) && (
          <div className="ph-facts">
            <Fact icon="fa-calendar-day" label={t('startDate')}>
              {startDate && <bdi>{startDate}</bdi>}
            </Fact>
            {!isViewControlOwnProfile && (
              <Fact icon="fa-clock" label={t('workingHours')}>{workHours}</Fact>
            )}
          </div>
        )}

        {/* Details list */}
        <div className="ph-list">
          <Row icon="fa-envelope" label={t('Email')} ltr>
            <a href={`mailto:${user.email}`}>{user.email}</a>
          </Row>
          
          {isAdmin && user.employeeCode && (
  <Row icon="fa-id-badge" label={t('employeeCode')} ltr>{user.employeeCode}</Row>
)}

          {user.phone && (
            <Row icon="fa-phone" label={t('phone')} ltr>
              <a href={`tel:${user.phone}`}>{user.phone}</a>
            </Row>
          )}
          <Row icon="fa-building" label={t('branches')}>
            {branches && <bdi>{branches}</bdi>}
          </Row>
          {user.originalEmploymentStartDate && (
            <Row icon="fa-calendar-check" label={t('originalHireDate')}>
              <bdi>
                {formatDisplayDate(user.originalEmploymentStartDate, user.effectiveWorkTimezone || 'UTC')}
              </bdi>
            </Row>
          )}

          {user.birthDate && (
  <Row icon="fa-cake-candles" label={t('birthDate')}>
    <bdi>{formatCalendarDate(user.birthDate)}</bdi>
  </Row>
)}
{user.managedDepartments?.length > 0 && (
  <Row icon="fa-user-tie" label={t('managesDepartments')}>
    <bdi>{user.managedDepartments.map((d) => d.name).join(', ')}</bdi>
  </Row>
)}

          {adminScopeLabel && (
            <Row icon="fa-shield-halved" label={t('adminScope')}>
              <bdi>{adminScopeLabel}</bdi>
            </Row>
          )}
          {isAdmin && !isViewControlOwnProfile && user.salary && (
            <Row icon="fa-coins" label={t('salary')}>
              {/* <bdi>{`${user.salary} ${t('currency')}`}</bdi> */}
           
           <bdi>{formatMoney(user.salary, user.currency, i18n.language)}</bdi>
            </Row>
          )}
          <Row icon="fa-location-dot" label={t('address')}>
            {user.address && <bdi>{user.address}</bdi>}
          </Row>
        </div>

        {/* Working days as chips */}
        {!isViewControlOwnProfile && user.workingDaysNames?.length > 0 && (
          <div className="ph-days">
            <div className="ph-days__label">
              <i className="fa-solid fa-calendar-week" />
              {t('workingDays')}
            </div>
            <div className="ph-days__chips">
              {user.workingDaysNames.map((d) => (
                <span key={d} className="ph-chip">{d}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}