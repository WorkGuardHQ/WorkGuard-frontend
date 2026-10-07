// src/pages/Dashboard/DashboardPage.jsx

import { useNavigate }     from 'react-router-dom';
import { useTranslation }  from 'react-i18next';
import '../../style/dashboard.css';
import logo from '../../assets/loginlogo.png';


const QUICK_ACTIONS = [
  { id: 'addEmployee',      icon: 'fa-user-plus',      color: '#10b981', path: '/add-employee'          },
  {
    id: 'bulkImportEmployees',
    icon: 'fa-file-import',
    color: '#06b6d4',
    path: '/admin/employees/bulk-import',
  },
  { id: 'viewEmployees',    icon: 'fa-users',           color: '#3b82f6', path: '/admin/employees'       },
  { id: 'reports',          icon: 'fa-chart-line',      color: '#8b5cf6', path: '/admin/reports'         },
];

const ADMIN_MODULES = [
  { id: 'payroll',          icon: 'fa-money-bill-wave', color: '#10b981', path: '/payroll'                      },
  { id: 'overtimePolicies', icon: 'fa-clock',           color: '#8b5cf6', path: '/admin/overtime-policies'      },
  { id: 'bonusPolicies',    icon: 'fa-gift',            color: '#ec4899', path: '/admin/bonus-policies'         },
  { id: 'overtimeEntries',  icon: 'fa-clock',           color: '#f59e0b', path: '/admin/overtime-entries'       },
  { id: 'holidays',         icon: 'fa-calendar-alt',    color: '#667eea', path: '/admin/holidays'               },
  { id: 'attendance',       icon: 'fa-user-clock',      color: '#f59e0b', path: '/admin/attendance-policies'    },
  { id: 'leaves',           icon: 'fa-umbrella-beach',  color: '#f2f20d', path: '/admin/leaves'                 },
  { id: 'devices',          icon: 'fa-desktop',         color: '#38bdf8', path: '/admin/devices'                },
  { id: 'branches',         icon: 'fa-building',        color: '#f97316', path: '/adminbranches'                },
  { id: 'departments',      icon: 'fa-sitemap',         color: '#8b5cf6', path: '/admin/departments'            },
  { id: 'remotePermission', icon: 'fa-map-marker-alt',  color: '#0d4f7a', path: '/admin/RemotePermission'       },
  {
  id: 'jobScheduling',
  icon: 'fa-clock',
  color: '#6366f1',
  path: '/admin/job-scheduling',
},
];

/* ══════════════════════════════════════════════════════════════════════════════
   Component
══════════════════════════════════════════════════════════════════════════════ */
export default function DashboardPage() {
  const { t }    = useTranslation('Dashboard');
  const navigate = useNavigate();

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">

        {/* ── Logo ── */}
        <div className="dashboard-header-simple">
          <img src={logo} alt="WorkGuard" className="dashboard-logo-simple" />
        </div>

        {/* ── Quick Actions ── */}
        <div className="section">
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