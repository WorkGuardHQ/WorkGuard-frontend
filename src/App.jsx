import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect, lazy, Suspense } from 'react';
import MobileBottomNav from './components/MobileBottomNav';
import {
  RequireAuth,
  RequireAdmin,
  RequireStaffOnly,
  RequireGuest,
} from './components/RouteGuards';
import { PlatformProtectedRoute, PlatformPublicRoute } from './components/platform/PlatformRoutes';

import ScrollToTop from './components/ScrollToTop';
import useGlobalKeyboardShortcuts from './hooks/useGlobalKeyboardShortcuts';
import SubscriptionBanner from './components/subscription/SubscriptionBanner';
import ErrorBoundary from './components/ErrorBoundary';

import Login from './pages/Login';
// import NotFound from './pages/NotFound';
import Navbar from './components/Navbar';
import AppFooter from './components/AppFooter';
// import ActivateAccount from './components/ActivateAccount';
// import ResetPassword from './components/ResetPassword';
// import ForgotPassword from './components/ForgotPassword';
// import SubmitLeavePage from './pages/leave/SubmitLeavePage';
// import EditLeavePolicyPage from './components/leave/policy/EditLeavePolicyPage';
// import CreateLeavePolicyPage from './components/leave/policy/CreateLeavePolicyPage';
// import PlatformLogin from './pages/platform/PlatformLogin';
// import ActivateCompanyAccount from './pages/platform/ActivateCompanyAccount';

import './index.css';
import './style/table-responsive.css';


// ===========================================================
// Lazy-loaded pages
// ===========================================================
const Notifications = lazy(() => import('./pages/Notifications'));

const NotFound = lazy(() => import('./pages/NotFound'));


const EditLeavePolicyPage = lazy(() =>
  import('./components/leave/policy/EditLeavePolicyPage')
);
const CreateLeavePolicyPage = lazy(() =>
  import('./components/leave/policy/CreateLeavePolicyPage')
);
const SubmitLeavePage = lazy(() =>
  import('./pages/leave/SubmitLeavePage')
);
const StatutoryPage = lazy(() => import('./pages/payroll/StatutoryPage'));

const Attendance = lazy(() => import('./pages/Attendance'));
const UserProfile = lazy(() => import('./pages/UserProfile'));
const DashboardPage = lazy(() => import('./pages/Dashboard/DashboardPage'));
const AdminBranches = lazy(() => import('./pages/AdminBranches'));
const AddEmployee = lazy(() => import('./pages/AddEmployee'));
const BulkImportEmployeesPage = lazy(() => import('./pages/BulkImportEmployeesPage'));
const EmployeeAttendancePage = lazy(() => import('./pages/AdminEmployeeAttendance/EmployeeAttendancePage'));
const AdminDeviceControl = lazy(() => import('./pages/AdminDeviceControl'));
const LeavesAdminPage = lazy(() => import('./pages/leave/LeavesAdminPage'));
const MyLeavesPage = lazy(() => import('./pages/leave/MyLeavesPage'));
const DetailsLeavePage = lazy(() => import('./pages/leave/DetailsLeavePage'));
const LeavePoliciesPage = lazy(() => import('./pages/LeavePoliciesPage'));
const AttendancePoliciesPage = lazy(() => import('./pages/AttendancePolicies/AttendancePoliciesPage'));
const PayrollPreviewPage = lazy(() => import('./pages/payroll/PayrollPreviewPage'));
const PayrollRunDetailsPage = lazy(() => import('./pages/payroll/PayrollRunDetailsPage'));
const PayrollRunsListPage = lazy(() => import('./pages/payroll/PayrollRunsListPage'));
const SalaryAdvancesPage =lazy(()=> import('./pages/payroll/SalaryAdvancesPage'));

const AdvanceSettingsPage =lazy(()=> import('./pages/payroll/AdvanceSettingsPage'));


const EmployeeLeaveProfile = lazy(() => import('./pages/leave/EmployeeLeaveProfile'));
const HolidaysPage = lazy(() => import('./pages/Holidays/HolidaysPage'));
const DepartmentsPage = lazy(() => import('./pages/Departments/DepartmentsPage'));
const RemotePermission = lazy(() => import('./pages/RemotePermission'));
const EditEmployee = lazy(() => import('./pages/EditEmployee'));
const EmployeeDirectory = lazy(() => import('./pages/EmployeeDirectory'));
const OvertimePoliciesPage = lazy(() => import('./pages/Overtimepoliciespage'));
const BonusPoliciesPage = lazy(() => import('./pages/BonusPoliciesPage'));
const OvertimeEntriesPage = lazy(() => import('./pages/OvertimeEntriesPage'));
const AllowancesPage = lazy(() => import('./pages/payroll/AllowancesPage'));
const ReportPage = lazy(() => import('./pages/ReportsPage'));
const TenantEmailSettingsPage = lazy(() => import('./pages/TenantEmailSettingsPage'));
const AttendanceRepairPage = lazy(() =>
  import('./pages/AdminEmployeeAttendance/attendance-repair/AttendanceRepairPage')
);
const PlatformLogin = lazy(() => import('./pages/platform/PlatformLogin'));
const ActivateCompanyAccount = lazy(() => import('./pages/platform/ActivateCompanyAccount'));
const ActivateAccount = lazy(() => import('./components/ActivateAccount'));
const ResetPassword = lazy(() => import('./components/ResetPassword'));
const ForgotPassword = lazy(() => import('./components/ForgotPassword'));
const PlatformDashboard = lazy(() => import('./pages/platform/PlatformDashboard'));
const PlatformTenants = lazy(() => import('./pages/platform/PlatformTenants'));
const PlatformPlans = lazy(() => import('./pages/platform/PlatformPlans'));
const PlatformTenantDetails = lazy(() => import('./pages/platform/PlatformTenantDetails'));
const AdminJobSchedulingPage = lazy(
  () => import('./pages/AdminJobScheduling/AdminJobSchedulingPage')
);
// ===========================================================
// صفحات لا تحتاج auth إطلاقًا (تفعيل حساب، إعادة تعيين كلمة مرور)
// ===========================================================
function PublicPassthroughRoute({ children }) {
  return children;
}

// ===========================================================
// FIX: قائمة كل المسارات الحقيقية المعرّفة في التطبيق
// -----------------------------------------------------------
// أي مسار مش موجود في القائمة دي بيتحسب تلقائيًا "مسار مجهول"
// ونتعامل معاه بالظبط زي صفحة NotFound (نخفي الـ Navbar/Footer).
// ===========================================================
const KNOWN_ROUTE_PATTERNS = [
  '/',
  '/login',
  '/forgot-password',
  '/activate/:token',
  '/reset-password/:token',
  '/admin/employees/:id/edit',
  '/admin/employees',
  '/attendance',
  '/profile/:id',
  '/adminbranches',
  '/employee-attendance',
  '/admin/attendance-repair',
  '/admin/devices',
  '/admin/RemotePermission',
  '/admin/job-scheduling',
  '/admin/departments',
  '/add-employee',
  '/admin/employees/bulk-import',
  '/my-leaves',
  '/notifications',
  '/leaves/:id',
  '/admin/employees/:userId/leave-profile',
  '/admin/dashboard',
  '/admin/overtime-policies',
  '/admin/bonus-policies',
  '/admin/overtime-entries',
  '/settings/email',
  '/admin/reports',
  '/admin/holidays',
  '/admin/leaves',
  '/admin/leave-policies',
  '/admin/leave-policies/create',
  '/admin/leave-policies/:id/edit',
  '/admin/attendance-policies',
  '/employees/:userId/payroll/preview',
  '/payroll/:id',
  '/payroll',
    '/admin/allowances',
  '/salary-advances',
'/salary-advances/settings',
  '/request-leave',
  '/platform/login',
  '/platform/activate/:token',
  '/platform/dashboard',
  '/platform/tenants',
  '/platform/plans',
  '/platform/tenants/:id',
  '/admin/statutory',
  '/not-found',
];

// بيقارن مسار حقيقي (زي '/leaves/123') مع pattern فيه params
// (زي '/leaves/:id') سيجمنت بسيجمنت
function matchesPattern(pattern, pathname) {
  const patternParts = pattern.split('/').filter(Boolean);
  const pathParts = pathname.split('/').filter(Boolean);

  if (patternParts.length !== pathParts.length) return false;

  return patternParts.every(
    (part, i) => part.startsWith(':') || part === pathParts[i]
  );
}

function isKnownRoute(pathname) {
  return KNOWN_ROUTE_PATTERNS.some((pattern) => matchesPattern(pattern, pathname));
}

function App() {
  const changeLanguage = (lang) => {
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', lang);
  };

  useEffect(() => {
    const lang = localStorage.getItem('lang') || 'en';
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', lang);
  }, []);

  function Layout() {
    useGlobalKeyboardShortcuts();

    const location = useLocation();
    const isPlatformRoute = location.pathname.startsWith('/platform');

    useEffect(() => {
      if (isPlatformRoute) {
        document.body.classList.add('platform-page');
      } else {
        document.body.classList.remove('platform-page');
      }
    }, [isPlatformRoute]);

    const noNavbarRoutes = [
      '/',
      '/login',
      '/not-found',
      '/forgot-password',
      '/reset-password',
      '/platform/login',
      '/platform/dashboard',
      '/platform/tenants',
      '/platform/plans',
      '/platform/tenants/:id',
    ];
    const noFooterRoutes = [
      '/',
      '/login',
      '/forgot-password',
      '/not-found',
      '/platform/login',
      '/platform/dashboard',
      '/platform/tenants',
      '/platform/plans',
      '/platform/tenants/:id',
    ];

    // ✅ الشرط بيتأكد كمان لو المسار مش موجود خالص في التطبيق
    // (يعني هيرندر NotFound فعليًا) — مش بس المسارات المعروفة
    const isNoNavbarRoute =
      noNavbarRoutes.includes(location.pathname) ||
      location.pathname.startsWith('/activate/') ||
      location.pathname.startsWith('/reset-password/') ||
      location.pathname.startsWith('/platform/activate/') ||
      location.pathname.startsWith('/platform/tenants/') ||
      !isKnownRoute(location.pathname);

    const isNoFooterRoute =
      noFooterRoutes.includes(location.pathname) ||
      location.pathname.startsWith('/activate/') ||
      location.pathname.startsWith('/reset-password/') ||
      location.pathname.startsWith('/platform/activate/') ||
      location.pathname.startsWith('/platform/') ||
      !isKnownRoute(location.pathname);

    return (
      <>
        <ScrollToTop />
        {!isNoNavbarRoute && !isPlatformRoute && localStorage.getItem('token') && (
          <SubscriptionBanner />
        )}
        {!isNoNavbarRoute && <Navbar changeLanguage={changeLanguage} />}
        <div
          style={{
            paddingTop: isPlatformRoute ? 0 : undefined,
            paddingBottom: isPlatformRoute ? 0 : undefined,
          }}
        >
          <Suspense fallback={<div style={{ minHeight: '100vh', background: '#fff' }} />}>
            <Routes>
              {/* ================= صفحات عامة ================= */}
              <Route path="/" element={<RequireGuest><Login /></RequireGuest>} />
              {/* alias: /login بيوديك لنفس صفحة اللوجن بتاعة / */}
              <Route path="/login" element={<RequireGuest><Login /></RequireGuest>} />
              <Route path="/forgot-password" element={<RequireGuest><ForgotPassword /></RequireGuest>} />

              {/* صفحات خاصة (لا تحتاج auth ولا تعيد توجيه) */}
              <Route
                path="/activate/:token"
                element={
                  <PublicPassthroughRoute>
                    <ActivateAccount />
                  </PublicPassthroughRoute>
                }
              />
              <Route
                path="/reset-password/:token"
                element={
                  <PublicPassthroughRoute>
                    <ResetPassword />
                  </PublicPassthroughRoute>
                }
              />

              {/* ================= أدمن فقط ================= */}
              <Route
                path="/admin/employees/:id/edit"
                element={<RequireAdmin><EditEmployee /></RequireAdmin>}
              />
              <Route
                path="/admin/employees"
                element={<RequireAdmin><EmployeeDirectory /></RequireAdmin>}
              />
              <Route
  path="/admin/job-scheduling"
  element={
    <RequireAdmin>
      <AdminJobSchedulingPage />
    </RequireAdmin>
  }
/>
              <Route
                path="/adminbranches"
                element={
                  <RequireAdmin>
                    <ErrorBoundary>
                      <AdminBranches />
                    </ErrorBoundary>
                  </RequireAdmin>
                }
              />
              <Route
                path="/employee-attendance"
                element={<RequireAdmin><EmployeeAttendancePage /></RequireAdmin>}
              />
              <Route
                path="/admin/attendance-repair"
                element={<RequireAdmin><AttendanceRepairPage /></RequireAdmin>}
              />
              <Route
                path="/admin/devices"
                element={<RequireAdmin><AdminDeviceControl /></RequireAdmin>}
              />
              <Route
                path="/admin/RemotePermission"
                element={<RequireAdmin><RemotePermission /></RequireAdmin>}
              />
              <Route
                path="/admin/departments"
                element={<RequireAdmin><DepartmentsPage /></RequireAdmin>}
              />
              <Route
                path="/add-employee"
                element={
                  <RequireAdmin>
                    <ErrorBoundary>
                      <AddEmployee />
                    </ErrorBoundary>
                  </RequireAdmin>
                }
              />
              <Route
                path="/admin/employees/bulk-import"
                element={
                  <RequireAdmin>
                    <ErrorBoundary>
                      <BulkImportEmployeesPage />
                    </ErrorBoundary>
                  </RequireAdmin>
                }
              />
              <Route
                path="/admin/dashboard"
                element={<RequireAdmin><DashboardPage /></RequireAdmin>}
              />
              <Route
                path="/admin/overtime-policies"
                element={<RequireAdmin><OvertimePoliciesPage /></RequireAdmin>}
              />
              <Route
                path="/admin/bonus-policies"
                element={<RequireAdmin><BonusPoliciesPage /></RequireAdmin>}
              />
              <Route
                path="/admin/overtime-entries"
                element={<RequireAdmin><OvertimeEntriesPage /></RequireAdmin>}
              />
              <Route
                path="/settings/email"
                element={<RequireAdmin><TenantEmailSettingsPage /></RequireAdmin>}
              />
              <Route
                path="/admin/reports"
                element={<RequireAdmin><ReportPage /></RequireAdmin>}
              />
              <Route
                path="/admin/holidays"
                element={<RequireAdmin><HolidaysPage /></RequireAdmin>}
              />
              <Route
                path="/admin/leaves"
                element={<RequireAdmin><LeavesAdminPage /></RequireAdmin>}
              />
              <Route
                path="/admin/leave-policies"
                element={<RequireAdmin><LeavePoliciesPage /></RequireAdmin>}
              />
              <Route
                path="/admin/leave-policies/create"
                element={<RequireAdmin><CreateLeavePolicyPage /></RequireAdmin>}
              />
              <Route
                path="/admin/leave-policies/:id/edit"
                element={<RequireAdmin><EditLeavePolicyPage /></RequireAdmin>}
              />
              <Route path="/admin/attendance-policies">
                <Route
                  index
                  element={<RequireAdmin><AttendancePoliciesPage /></RequireAdmin>}
                />
              </Route>
              <Route
                path="/employees/:userId/payroll/preview"
                element={<RequireAdmin><PayrollPreviewPage /></RequireAdmin>}
              />
              <Route
                path="/payroll/:id"
                element={<RequireAdmin><PayrollRunDetailsPage /></RequireAdmin>}
              />
              <Route
                path="/payroll"
                element={<RequireAdmin><PayrollRunsListPage /></RequireAdmin>}
              />


<Route
  path="/admin/allowances"
  element={<RequireAdmin><AllowancesPage /></RequireAdmin>}
/>
<Route path="/admin/statutory" element={<RequireAdmin><StatutoryPage /></RequireAdmin>} />

<Route
  path="/salary-advances"
  element={
    <RequireAdmin>
      <SalaryAdvancesPage />
    </RequireAdmin>
  }
/>

<Route
  path="/salary-advances/settings"
  element={
    <RequireAdmin>
      <AdvanceSettingsPage />
    </RequireAdmin>
  }
/>


              {/* ================= أي يوزر مسجل دخول (أدمن أو موظف) ================= */}
              <Route
                path="/profile/:id"
                element={<RequireAuth><UserProfile /></RequireAuth>}
              />
              <Route
                path="/notifications"
                element={<RequireAuth><Notifications /></RequireAuth>}
              />
              <Route
                path="/leaves/:id"
                element={<RequireAuth><DetailsLeavePage /></RequireAuth>}
              />
              <Route
                path="/admin/employees/:userId/leave-profile"
                element={<RequireAuth><EmployeeLeaveProfile /></RequireAuth>}
              />

              {/* ================= موظفين عاديين فقط (مش VIEW_CONTROL admin) ================= */}
              <Route
                path="/attendance"
                element={
                  <RequireAuth>
                    <RequireStaffOnly>
                      <Attendance />
                    </RequireStaffOnly>
                  </RequireAuth>
                }
              />
              <Route
                path="/my-leaves"
                element={
                  <RequireAuth>
                    <RequireStaffOnly>
                      <MyLeavesPage />
                    </RequireStaffOnly>
                  </RequireAuth>
                }
              />
              <Route
                path="/request-leave"
                element={
                  <RequireAuth>
                    <RequireStaffOnly>
                      <SubmitLeavePage />
                    </RequireStaffOnly>
                  </RequireAuth>
                }
              />

              {/* ================= Platform (لوحة تحكم الأدمن العام) ================= */}
              <Route
                path="/platform/login"
                element={<PlatformPublicRoute><PlatformLogin /></PlatformPublicRoute>}
              />
              <Route
                path="/platform/activate/:token"
                element={
                  <PublicPassthroughRoute>
                    <ActivateCompanyAccount />
                  </PublicPassthroughRoute>
                }
              />
              <Route
                path="/platform/dashboard"
                element={<PlatformProtectedRoute><PlatformDashboard /></PlatformProtectedRoute>}
              />
              <Route
                path="/platform/tenants"
                element={<PlatformProtectedRoute><PlatformTenants /></PlatformProtectedRoute>}
              />
              <Route
                path="/platform/plans"
                element={<PlatformProtectedRoute><PlatformPlans /></PlatformProtectedRoute>}
              />
              <Route
                path="/platform/tenants/:id"
                element={<PlatformProtectedRoute><PlatformTenantDetails /></PlatformProtectedRoute>}
              />

              {/* ================= صفحات الخطأ ================= */}
              <Route path="/not-found" element={<NotFound />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </div>
        {!isNoFooterRoute && <AppFooter />}
        {!isNoNavbarRoute && localStorage.getItem('token') && <MobileBottomNav />}
      </>
    );
  }

  return (
    <Router>
      <Layout />
    </Router>
  );
}

export default App;