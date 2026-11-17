// src/pages/Dashboard/DashboardPage.jsx
import { useRef, useState, useEffect, useCallback } from 'react';
import { useNavigate }     from 'react-router-dom';
import { useTranslation }  from 'react-i18next';
import useDashboardStats from '../../hooks/useDashboardStats';


// import { getAllUsers } from '../../services/user.api';

import '../../style/dashboard.css';
import logo from '../../assets/loginlogo.png';


const QUICK_ACTIONS = [
 {
  id: 'empattendance',
  icon: 'fa-solid fa-clipboard-check',
  color: '#f59e0b',
  path: '/employee-attendance',
  statKey: 'checkedInNow',
  mobileOnly: true,
},
  
  { id: 'addEmployee',      icon: 'fa-user-plus',      color: '#10b981', path: '/add-employee'          },
  {
    id: 'bulkImportEmployees',
    icon: 'fa-file-import',
    color: '#06b6d4',
    path: '/admin/employees/bulk-import',
  },
  { id: 'viewEmployees',    icon: 'fa-users',           color: '#3b82f6', path: '/admin/employees', 
    //showActiveCount: true,
     statKey: 'activeEmployees'
    },
  { id: 'reports',          icon: 'fa-chart-line',      color: '#8b5cf6', path: '/admin/reports'         },
];

// const ADMIN_MODULES = [
//   { id: 'payroll',          icon: 'fa-money-bill-wave', color: '#10b981', path: '/payroll'                      },
//   { id: 'overtimePolicies', icon: 'fa-business-time',           color: '#8b5cf6', path: '/admin/overtime-policies'      },
//   { id: 'bonusPolicies',    icon: 'fa-gift',            color: '#ec4899', path: '/admin/bonus-policies'         },
//   { id: 'overtimeEntries',  icon: 'fa-tasks',           color: '#f59e0b', path: '/admin/overtime-entries'       },
//   { id: 'holidays',         icon: 'fa-calendar-alt',    color: '#f59e0b', path: '/admin/holidays'               },
//   { id: 'attendance',       icon: 'fa-user-clock',      color: '#f59e0b', path: '/admin/attendance-policies'    },
//   { id: 'leaves',           icon: 'fa-umbrella-beach',  color: '#f2f20d', path: '/admin/leaves'                 },
//   { id: 'devices',          icon: 'fa-desktop',         color: '#38bdf8', path: '/admin/devices'                },
//   { id: 'branches',         icon: 'fa-building',        color: '#f97316', path: '/adminbranches'                },
//   { id: 'departments',      icon: 'fa-sitemap',         color: '#8b5cf6', path: '/admin/departments'            },
//   { id: 'remotePermission', icon: 'fa-map-marker-alt',  color: '#0d4f7a', path: '/admin/RemotePermission'       },
//   {
//   id: 'jobScheduling',
//   icon: 'fa-clock',
//   color: '#6366f1',
//   path: '/admin/job-scheduling',
// },
// ];

const ADMIN_MODULES = [
  { id: 'leaves',           icon: 'fa-umbrella-beach',  color: '#14B8A6', path: '/admin/leaves',statKey: 'pendingLeaves' },
  { id: 'payroll',          icon: 'fa-money-bill-wave', color: '#10B981', path: '/payroll' },
  { id: 'overtimePolicies', icon: 'fa-business-time',   color: '#8B5CF6', path: '/admin/overtime-policies' },
  { id: 'bonusPolicies',    icon: 'fa-gift',            color: '#F43F5E', path: '/admin/bonus-policies' },
  { id: 'overtimeEntries',  icon: 'fa-tasks',           color: '#F59E0B', path: '/admin/overtime-entries' },
  { id: 'holidays',         icon: 'fa-calendar-alt',    color: '#6366F1', path: '/admin/holidays' },
  { id: 'attendance',       icon: 'fa-user-clock',      color: '#0EA5E9', path: '/admin/attendance-policies' },
  
  { id: 'devices',          icon: 'fa-desktop',          color: '#38BDF8', path: '/admin/devices' },
  { id: 'branches',         icon: 'fa-building',         color: '#F97316', path: '/adminbranches' },
  { id: 'departments',      icon: 'fa-sitemap',          color: '#A855F7', path: '/admin/departments' },
  { id: 'remotePermission', icon: 'fa-map-marker-alt',   color: '#64748B', path: '/admin/RemotePermission' },
  { id: 'jobScheduling',    icon: 'fa-clock',            color: '#3B82F6', path: '/admin/job-scheduling' },
];
// مفتاح الإحصائية → مفتاح الترجمة
const STAT_TOOLTIP_KEYS = {
  checkedInNow:    'stats.checkedInNow',
  activeEmployees: 'stats.activeEmployees',
  pendingLeaves:   'stats.pendingLeaves',
};
/* ══════════════════════════════════════════════════════════════════════════════
   Component
══════════════════════════════════════════════════════════════════════════════ */
export default function DashboardPage() {
  const { t }    = useTranslation('Dashboard');
  const navigate = useNavigate();
  const stats = useDashboardStats();

const trackRef = useRef(null);
const [canPrev, setCanPrev] = useState(false);
// const [activeCount, setActiveCount] = useState(null);


const [canNext, setCanNext] = useState(false);




const updateArrows = useCallback(() => {
  const el = trackRef.current;
  if (!el) return;
  const max = el.scrollWidth - el.clientWidth;
  // scrollLeft بيبقى سالب في RTL، فبنستخدم abs
  const pos = Math.abs(el.scrollLeft);
  setCanPrev(pos > 4);
  setCanNext(pos < max - 4);
}, []);

useEffect(() => {
  updateArrows();
  const el = trackRef.current;
  if (!el) return;
  el.addEventListener('scroll', updateArrows, { passive: true });
  window.addEventListener('resize', updateArrows);
  return () => {
    el.removeEventListener('scroll', updateArrows);
    window.removeEventListener('resize', updateArrows);
  };
}, [updateArrows]);

// dir = 1 للتالي، -1 للسابق (بنراعي اتجاه الـ RTL تلقائياً)
const scrollByDir = (dir) => {
  const el = trackRef.current;
  if (!el) return;
  const isRtl = getComputedStyle(el).direction === 'rtl';
  const step = el.clientWidth * 0.8;
  el.scrollBy({ left: dir * step * (isRtl ? -1 : 1), behavior: 'smooth' });
};
  return (
    <div className="dashboard-page">
      <div className="dashboard-container">

        {/* ── Logo ── */}
        {/* <div className="dashboard-header-simple">
          <img src={logo} alt="WorkGuard" className="dashboard-logo-simple" />
        </div> */}

        {/* ── Quick Actions ── */}
        {/* <div className="section">
          <div className="section-header">
            <h2>
              <i className="fas fa-bolt" />
              {t('sections.quickActions')}
            </h2>
          </div>
          <div className="quick-actions-grid">
            {QUICK_ACTIONS.map(action => (
              <div
                key={action.id}
                className="action-card-simple"
                onClick={() => navigate(action.path)}
                style={{ '--action-color': action.color }}
              >
                <div className="action-icon-simple" style={{ background: action.color }}>
                  <i className={`fas ${action.icon}`} />
                </div>
                <div className="action-content-simple">
                  <h3>{t(`quickActions.${action.id}.title`)}</h3>
                  <p>{t(`quickActions.${action.id}.description`)}</p>
                </div>
                <div className="action-arrow-simple">
                  <i className="fas fa-arrow-right" />
                </div>
              </div>
            ))}
          </div>
        </div> */}
{/* ── Quick Actions ── */}
<div className="section">
   <div className="section-header section-header-quickActions">
            <h2>
              <i className="fas fa-bolt" />
              {t('sections.quickActions')}
            </h2>
          </div>
  <div className="quick-actions-wrap">
    <button
      type="button"
      className="qa-arrow qa-arrow-prev"
      onClick={() => scrollByDir(-1)}
      disabled={!canPrev}
      aria-label="Previous"
    >
      <i className="fas fa-chevron-left" />
    </button>

    <div className="quick-actions-grid" ref={trackRef}>
      {QUICK_ACTIONS.map(action => (
        <button
  key={action.id}
  type="button"
  className={`quick-action-btn ${action.mobileOnly ? 'mobile-only-action' : ''}`}
  onClick={() => navigate(action.path)}
  style={{ '--action-color': action.color }}
>
 <span className="quick-action-icon">
  <i className={`fas ${action.icon}`} />

  {/* Active Employees Badge
  {action.showActiveCount && activeCount !== null && (
    <span className="qa-count-badge" title={t('quickActions.activeEmployees')}>
      {activeCount}
    </span>
  )} */}

  {/* Dashboard Stats Badge */}
{action.statKey && stats?.[action.statKey] != null && (
  <span
    className="qa-count-badge has-tooltip"
    data-tooltip={t(STAT_TOOLTIP_KEYS[action.statKey], { num: stats[action.statKey] })}
    aria-label={t(STAT_TOOLTIP_KEYS[action.statKey], { num: stats[action.statKey] })}
  >
    {stats[action.statKey]}
  </span>
)}
</span>

  <span className="quick-action-title">
    {t(`quickActions.${action.id}.title`)}
  </span>
</button>
      ))}
    </div>

    <button
      type="button"
      className="qa-arrow qa-arrow-next"
      onClick={() => scrollByDir(1)}
      disabled={!canNext}
      aria-label="Next"
    >
      <i className="fas fa-chevron-right" />
    </button>
  </div>
</div>
        {/* ── Admin Modules ── */}
        <div className="section">
          <div className="section-header">
            <h2>
              <i className="fas fa-th-large" />
              {t('sections.modules')}
            </h2>
          </div>
          <div className="modules-grid-simple">
            {ADMIN_MODULES.map(module => (
              <div
                key={module.id}
                className="module-card-simple"
                onClick={() => navigate(module.path)}
                style={{ '--module-color': module.color }}
              >
               <div className="module-icon-simple" style={{ background: module.color }}>
  <i className={`fas ${module.icon}`} />

 {module.statKey && stats?.[module.statKey] > 0 && (
  <span
    className="module-count-badge has-tooltip"
    data-tooltip={t(STAT_TOOLTIP_KEYS[module.statKey], { num: stats[module.statKey] })}
    aria-label={t(STAT_TOOLTIP_KEYS[module.statKey], { num: stats[module.statKey] })}
  >
    {stats[module.statKey]}
  </span>
)}
</div>
                <div className="module-content-simple">
                  <h3>{t(`modules.${module.id}.title`)}</h3>
                  <p>{t(`modules.${module.id}.description`)}</p>
                </div>
                <div className="module-arrow-simple">
                  <i className="fas fa-chevron-right" />
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}