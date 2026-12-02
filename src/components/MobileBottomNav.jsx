// import { useEffect } from 'react';
// import { NavLink } from 'react-router-dom';
// import { useTranslation } from 'react-i18next';
// import { isAdmin, isViewControlOnly } from '../helpers/auth';

// import '../style/MobileBottomNav.css';

// export default function MobileBottomNav() {
//   const { t } = useTranslation();
//   const admin = isAdmin();
//   const viewControlOnly = isViewControlOnly();

//   // end=true → تطابق تام، false → يفضل active على الصفحات الفرعية (زي /profile/me)
//   const items = [
//     !viewControlOnly && {
//       to: '/attendance', icon: 'fa-solid fa-user-check',
//       label: t('attendance.attendance'), end: true,
//     },
//     admin && {
//       to: '/admin/dashboard', icon: 'fa-solid fa-gauge-high',
//       label: t('Dashboard'), end: false,
//     },
//     admin && {
//       to: '/employee-attendance', icon: 'fa-solid fa-clipboard-check',
//       label: t('emp.attendance'), end: false,
//     },
//     !viewControlOnly && {
//       to: '/my-leaves', icon: 'fas fa-calendar-plus',
//       label: t('leave.MyLeaves'), end: false,
//     },
//     {
//       to: '/profile/me', icon: 'fa-solid fa-circle-user',
//       label: t('profile'), end: false,
//     },
//   ].filter(Boolean);

//   useEffect(() => {
//   document.body.classList.add('has-mbn');
//   return () => document.body.classList.remove('has-mbn');
// }, []);

//   return (
//     <nav className="mbn" aria-label={t('footerNav', 'Main navigation')}>
//       {items.map((item) => (
//         <NavLink
//           key={item.to}
//           to={item.to}
//           end={item.end}
//           className={({ isActive }) => `mbn-item ${isActive ? 'active' : ''}`}
//         >
//           <i className={item.icon} aria-hidden="true" />
//           <span className="mbn-label">{item.label}</span>
//         </NavLink>
//       ))}
//     </nav>
//   );
// }


import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { isAdmin, isViewControlOnly } from '../helpers/auth';
import useDashboardStats from '../hooks/useDashboardStats';
import '../style/MobileBottomNav.css';

export default function MobileBottomNav() {
  const { t } = useTranslation();
  const admin = isAdmin();
  const viewControlOnly = isViewControlOnly();

  const stats = useDashboardStats();

  const items = [
    !viewControlOnly && {
      to: '/attendance',
      icon: 'fa-solid fa-user-check',
      label: t('attendance.attendance'),
      end: true,
    },
    admin && {
      to: '/admin/dashboard',
      icon: 'fa-solid fa-gauge-high',
      label: t('Dashboard'),
      end: false,
    },
    admin && {
      to: '/employee-attendance',
      icon: 'fa-solid fa-clipboard-check',
      label: t('emp.attendance'),
      end: false,
      badge: stats?.checkedInNow,
    },
    !viewControlOnly && {
      to: '/my-leaves',
      icon: 'fas fa-calendar-plus',
      label: t('leave.MyLeaves'),
      end: false,
    },
    {
      to: '/profile/me',
      icon: 'fa-solid fa-circle-user',
      label: t('profile'),
      end: false,
    },
  ].filter(Boolean);

  useEffect(() => {
    document.body.classList.add('has-mbn');
    return () => document.body.classList.remove('has-mbn');
  }, []);

  return (
    <nav className="mbn" aria-label={t('footerNav', 'Main navigation')}>
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            `mbn-item ${isActive ? 'active' : ''}`
          }
        >
          <span className="mbn-icon-wrap">
            <i className={item.icon} aria-hidden="true" />

            {item.badge > 0 && (
              <span
                className="mbn-badge"
                title={t('stats.checkedInNow', { num: item.badge })}
                aria-label={t('stats.checkedInNow', { num: item.badge })}
              >
                {item.badge}
              </span>
            )}
          </span>

          <span className="mbn-label">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
