

// import { useEffect } from 'react';
// import { NavLink } from 'react-router-dom';
// import { useTranslation } from 'react-i18next';
// import { isAdmin, isViewControlOnly } from '../helpers/auth';
// import useDashboardStats from '../hooks/useDashboardStats';
// import '../style/MobileBottomNav.css';

// export default function MobileBottomNav() {
//   const { t } = useTranslation();
//   const admin = isAdmin();
//   const viewControlOnly = isViewControlOnly();

//   const stats = useDashboardStats();

//   const items = [
//     !viewControlOnly && {
//       to: '/attendance',
//       icon: 'fa-solid fa-user-check',
//       label: t('attendance.attendance'),
//       end: true,
//     },
//     admin && {
//       to: '/admin/dashboard',
//       icon: 'fa-solid fa-gauge-high',
//       label: t('Dashboard'),
//       end: false,
//     },
//     admin && {
//       to: '/employee-attendance',
//       icon: 'fa-solid fa-clipboard-check',
//       label: t('emp.attendance'),
//       end: false,
//       badge: stats?.checkedInNow,
//     },
//     !viewControlOnly && {
//       to: '/my-leaves',
//       icon: 'fas fa-calendar-plus',
//       label: t('leave.MyLeaves'),
//       end: false,
//     },
//     {
//       to: '/profile/me',
//       icon: 'fa-solid fa-circle-user',
//       label: t('profile'),
//       end: false,
//     },
//   ].filter(Boolean);

//   useEffect(() => {
//     document.body.classList.add('has-mbn');
//     return () => document.body.classList.remove('has-mbn');
//   }, []);

//   return (
//     <nav className="mbn" aria-label={t('footerNav', 'Main navigation')}>
//       {items.map((item) => (
//         <NavLink
//           key={item.to}
//           to={item.to}
//           end={item.end}
//           className={({ isActive }) =>
//             `mbn-item ${isActive ? 'active' : ''}`
//           }
//         >
//           <span className="mbn-icon-wrap">
//             <i className={item.icon} aria-hidden="true" />

//             {item.badge > 0 && (
//               <span
//                 className="mbn-badge"
//                 title={t('stats.checkedInNow', { num: item.badge })}
//                 aria-label={t('stats.checkedInNow', { num: item.badge })}
//               >
//                 {item.badge}
//               </span>
//             )}
//           </span>

//           <span className="mbn-label">{item.label}</span>
//         </NavLink>
//       ))}
//     </nav>
//   );
// }


import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { isAdmin, isViewControlOnly } from '../helpers/auth';
import useDashboardStats from '../hooks/useDashboardStats';
import '../style/MobileBottomNav.css';

// الطلبات اللي محتاجة إجراء من الأدمن
const REQUESTS = [
  { key: 'leaves',   to: '/admin/leaves',           icon: 'fa-solid fa-umbrella-beach', statKey: 'pendingLeaves' },
  { key: 'devices',  to: '/admin/devices',          icon: 'fa-solid fa-mobile-screen',  statKey: 'pendingDevices' },
  { key: 'overtime', to: '/admin/overtime-entries', icon: 'fa-solid fa-business-time',  statKey: 'pendingOvertime' },
  { key: 'advances', to: '/salary-advances',        icon: 'fa-solid fa-hand-holding-dollar', statKey: 'pendingAdvances' },
];

// صفحاتي الشخصية (للأدمن جوه "حسابي")
const MY_LINKS = [
  { key: 'myLeaves', to: '/my-leaves',  icon: 'fa-solid fa-calendar-days' },
  { key: 'profile',  to: '/profile/me', icon: 'fa-solid fa-circle-user' },
];

const formatCount = (n) => (n > 99 ? '99+' : n);

function Badge({ count, tone = 'alert', label }) {
  if (!(count > 0)) return null;
  return (
    <span className={`mbn-badge mbn-badge-${tone}`} title={label} aria-label={label}>
      {formatCount(count)}
    </span>
  );
}

export default function MobileBottomNav() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const stats = useDashboardStats();
  const [sheet, setSheet] = useState(null); // 'requests' | 'account' | null
  const open = sheet !== null;

  const admin = isAdmin();
  const viewControlOnly = isViewControlOnly();

  const totalPending = REQUESTS.reduce(
    (sum, r) => sum + (Number(stats?.[r.statKey]) || 0),
    0
  );
  const checkedIn = Number(stats?.checkedInNow) || 0;
  const inSheet = {
    requests: REQUESTS.some((r) => pathname.startsWith(r.to)),
    account: MY_LINKS.some((l) => pathname.startsWith(l.to)),
  };

  const items = [
    admin && { id: 'home', to: '/admin/dashboard', icon: 'fa-solid fa-house' },
    !viewControlOnly && { id: 'myAttendance', to: '/attendance', icon: 'fa-solid fa-fingerprint', end: true },
    admin && { id: 'records', to: '/employee-attendance', icon: 'fa-solid fa-clipboard-check', primary: true },
    admin && { id: 'requests', icon: 'fa-solid fa-inbox', sheet: 'requests' },
    !admin && !viewControlOnly && { id: 'myLeaves', to: '/my-leaves', icon: 'fa-solid fa-calendar-days' },
    admin && !viewControlOnly
      ? { id: 'account', icon: 'fa-solid fa-circle-user', sheet: 'account' }
      : { id: 'profile', to: '/profile/me', icon: 'fa-solid fa-circle-user' },
  ].filter(Boolean);

  const rows =
    sheet === 'requests'
      ? REQUESTS.map((r) => ({ ...r, count: Number(stats?.[r.statKey]) || 0 }))
      : MY_LINKS;

  useEffect(() => {
    document.body.classList.add('has-mbn');
    return () => document.body.classList.remove('has-mbn');
  }, []);

  // اقفل القائمة لما الصفحة تتغير
  useEffect(() => setSheet(null), [pathname]);

  // Escape + منع سكرول الصفحة والقائمة مفتوحة
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setSheet(null);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      {open && (
        <>
          <div className="mbn-backdrop" onClick={() => setSheet(null)} />
          <div id="mbn-sheet" className="mbn-sheet" role="dialog" aria-label={t(`mbn.${sheet}`)}>
            <span className="mbn-sheet-handle" aria-hidden="true" />
            <h3 className="mbn-sheet-title">{t(`mbn.${sheet}`)}</h3>

            {rows.map((r) => (
              <NavLink key={r.to} to={r.to} className="mbn-row" onClick={() => setSheet(null)}>
                <span className="mbn-row-icon">
                  <i className={r.icon} aria-hidden="true" />
                </span>
                <span className="mbn-row-text">
                  <strong>{t(`mbn.${r.key}`)}</strong>
                  {r.statKey && (
                    <small>{r.count > 0 ? t('mbn.pending', { num: r.count }) : t('mbn.noPending')}</small>
                  )}
                </span>
                {r.count > 0 && <span className="mbn-row-count">{formatCount(r.count)}</span>}
              </NavLink>
            ))}
          </div>
        </>
      )}

      <nav className="mbn" aria-label={t('mbn.main')}>
        {items.map((item) => {
          const base = `mbn-item ${item.primary ? 'mbn-primary' : ''}`;
          const content = (
            <>
              <span className="mbn-icon-wrap">
                <i className={item.icon} aria-hidden="true" />
                {item.id === 'requests' && <Badge count={totalPending} />}
                {item.id === 'records' && (
                  <Badge
                    count={checkedIn}
                    tone="live"
                    label={t('stats.checkedInNow', { ns: 'Dashboard', num: checkedIn })}
                  />
                )}
              </span>
              <span className="mbn-label">{t(`mbn.${item.id}`)}</span>
            </>
          );

          if (item.sheet) {
            const isOpen = sheet === item.sheet;
            const active = isOpen || (!open && inSheet[item.sheet]);
            return (
              <button
                key={item.id}
                type="button"
                className={`${base} ${active ? 'active' : ''}`}
                onClick={() => setSheet(isOpen ? null : item.sheet)}
                aria-expanded={isOpen}
                aria-controls="mbn-sheet"
              >
                {content}
              </button>
            );
          }

          return (
            <NavLink
              key={item.id}
              to={item.to}
              end={item.end}
              onClick={() => setSheet(null)}
              className={({ isActive }) => `${base} ${isActive && !open ? 'active' : ''}`}
            >
              {content}
            </NavLink>
          );
        })}
      </nav>
    </>
  );
}