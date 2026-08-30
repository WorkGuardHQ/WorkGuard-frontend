

// import { useNavigate } from "react-router-dom";
// import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
// import { useState, useEffect, lazy, Suspense } from 'react';

// const Notifications = lazy(() => import('./pages/Notifications'));

// import ScrollToTop from "./components/ScrollToTop";
// import useGlobalKeyboardShortcuts
// from "./hooks/useGlobalKeyboardShortcuts";
// import SubscriptionBanner from './components/subscription/SubscriptionBanner';
// // import { apiGet } from './helpers/api';
// import { isAdmin,isViewControlOnly  } from './helpers/auth';
// import Login from './pages/Login';
// // import Attendance from './pages/Attendance';
// const Attendance = lazy(() =>
//   import('./pages/Attendance')
// );
// import NotFound from './pages/NotFound';
// import Navbar from './components/Navbar';
// import AppFooter from './components/AppFooter';
// // import UserProfile from './pages/UserProfile';
// const UserProfile = lazy(() =>
//   import('./pages/UserProfile')
// );
// // import AdminDashboard from './pages/AdminDashboard';

// const DashboardPage = lazy(() =>
//   import('./pages/Dashboard/DashboardPage')
// );
// // import AdminBranches from './pages/AdminBranches';
// const AdminBranches = lazy(() =>
//   import('./pages/AdminBranches')
// );


// import ErrorBoundary from './components/ErrorBoundary';
// import ActivateAccount from './components/ActivateAccount';
// // import AddEmployee from './pages/AddEmployee';
// const AddEmployee = lazy(() =>
//   import('./pages/AddEmployee')
// );
// const BulkImportEmployeesPage = lazy(() =>
//   import('./pages/BulkImportEmployeesPage')
// );
// import ResetPassword from './components/ResetPassword';
// import ForgotPassword from './components/ForgotPassword';
// // import LeaveManagement from './pages/LeaveManagement';
// // import LeaveRequestForm from './pages/LeaveRequestForm';

// const EmployeeAttendancePage = lazy(() =>
//   import( './pages/AdminEmployeeAttendance/EmployeeAttendancePage')
// );

// // import EmployeeAttendancePage from './pages/AdminEmployeeAttendance/EmployeeAttendancePage';
// // import AdminDeviceControl from './pages/AdminDeviceControl';

// const AdminDeviceControl = lazy(() =>
//   import('./pages/AdminDeviceControl')
// );
// // Leave Pages
// // import LeavesAdminPage from './pages/leave/LeavesAdminPage';

// const LeavesAdminPage = lazy(() =>
//   import('./pages/leave/LeavesAdminPage')
// );
// // import MyLeavesPage from './pages/leave/MyLeavesPage';
// const MyLeavesPage = lazy(() =>
//   import('./pages/leave/MyLeavesPage')
// );

// // import DetailsLeavePage from './pages/leave/DetailsLeavePage';
// const DetailsLeavePage = lazy(() =>
//   import('./pages/leave/DetailsLeavePage')
// );
// import SubmitLeavePage from './pages/leave/SubmitLeavePage';
// // import LeavePoliciesPage from "./pages/LeavePoliciesPage";
// const LeavePoliciesPage = lazy(() =>
//   import('./pages/LeavePoliciesPage')
// );
// import EditLeavePolicyPage from "./components/leave/policy/EditLeavePolicyPage";
// import CreateLeavePolicyPage from "./components/leave/policy/CreateLeavePolicyPage";

// // import AttendancePoliciesPage from './pages/AttendancePolicies/AttendancePoliciesPage';
// const AttendancePoliciesPage = lazy(() =>
//   import('./pages/AttendancePolicies/AttendancePoliciesPage')
// );
// const PayrollPreviewPage = lazy(() =>
//   import('./pages/payroll/PayrollPreviewPage')
// );
// const PayrollRunDetailsPage = lazy(() =>
//   import('./pages/payroll/PayrollRunDetailsPage')
// );
// const PayrollRunsListPage = lazy(() =>
//   import('./pages/payroll/PayrollRunsListPage')
// );
// // import EmployeeLeaveProfile from "./pages/leave/EmployeeLeaveProfile";
// const EmployeeLeaveProfile = lazy(() =>
//   import('./pages/leave/EmployeeLeaveProfile')
// );

// import './index.css';
// import './style/table-responsive.css';

// import "bootstrap/dist/js/bootstrap.bundle.min.js";

// // import DashboardPage from './pages/Dashboard/DashboardPage';
// // import HolidaysPage from './pages/Holidays/HolidaysPage';
// const HolidaysPage = lazy(() =>
//   import('./pages/Holidays/HolidaysPage')
// );
// const DepartmentsPage = lazy(() =>
//   import('./pages/Departments/DepartmentsPage')
// );
// // import DepartmentsPage from "./pages/Departments/DepartmentsPage"
// // import RemotePermission from "./pages/RemotePermission";
// const RemotePermission = lazy(() =>
//   import('./pages/RemotePermission')
// );

// const EditEmployee = lazy(() =>
//   import('./pages/EditEmployee')
// );
// // import EmployeeDirectory from './pages/EmployeeDirectory';

// const EmployeeDirectory = lazy(() =>
//   import('./pages/EmployeeDirectory')
// );
// // import OvertimePoliciesPage from "./pages/Overtimepoliciespage";
// const OvertimePoliciesPage = lazy(() =>
//   import('./pages/Overtimepoliciespage')
// );
// const BonusPoliciesPage = lazy(() =>
//   import('./pages/BonusPoliciesPage')
// );
// // import BonusPoliciesPage from "./pages/BonusPoliciesPage";
// // import OvertimeEntriesPage from "./pages/OvertimeEntriesPage";
// const OvertimeEntriesPage = lazy(() =>
//   import('./pages/OvertimeEntriesPage')
// );
// const ReportPage = lazy(() =>
//   import('./pages/ReportsPage')
// );
// // import TenantEmailSettingsPage from './pages/TenantEmailSettingsPage';
// const TenantEmailSettingsPage = lazy(() =>
//   import('./pages/TenantEmailSettingsPage')
// );
// const AttendanceRepairPage = lazy(() =>
//   import('./pages/AdminEmployeeAttendance/attendance-repair/AttendanceRepairPage')
// );
// // import AttendanceRepairPage from './pages/AdminEmployeeAttendance/attendance-repair/AttendanceRepairPage';
// // import RecalculateDayCard from "./pages/AdminEmployeeAttendance/attendance-repair/RecalculateDayCard";
// // import CloseOpenAttendancesCard from "./pages/AdminEmployeeAttendance/attendance-repair/CloseOpenAttendancesCard";



// import PlatformLogin from "./pages/platform/PlatformLogin"
// // import PlatformProtectedRoute from './components/platform/PlatformProtectedRoute';
// // import PlatformPublicRoute    from './components/platform/PlatformPublicRoute';
// const PlatformDashboard = lazy(() =>
//   import('./pages/platform/PlatformDashboard')
// );
// const PlatformTenants = lazy(() =>
//   import('./pages/platform/PlatformTenants')
// );
// const PlatformPlans = lazy(() =>
//   import('./pages/platform/PlatformPlans')
// );
// import { PlatformProtectedRoute, PlatformPublicRoute } from './components/platform/PlatformRoutes';

// import ActivateCompanyAccount from './pages/platform/ActivateCompanyAccount'
// const PlatformTenantDetails = lazy(() =>
//   import('./pages/platform/PlatformTenantDetails')
// );






// // ✅ جديد — يمنع VIEW_CONTROL admin من صفحات خاصة بالموظفين العاديين
// function StaffOnlyRoute({ children }) {
//   return isViewControlOnly()
//     ? <Navigate to="/admin/dashboard" replace />
//     : children;
// }
// // ===========================================================
// // ✅ FIX: قائمة كل المسارات الحقيقية المعرّفة في التطبيق
// // -----------------------------------------------------------
// // السبب: كان فيه باج إن أي مسار "غلط" (زي /login بدل / أو أي
// // typo) بيوديك لصفحة NotFound فعلاً، لكن الشرط اللي بيخفي
// // الـ Navbar/Footer كان بيتأكد بس من مسارات معينة بالاسم
// // (زي '/not-found' بالظبط)، فلما location.pathname يبقى
// // '/login' (مسار مش موجود، مش '/not-found')، الشرط مبيتحققش،
// // فالـ Navbar والـ Footer كانوا بيظهروا فوق صفحة "Page not
// // found" حتى لو المستخدم مش عامل تسجيل دخول أصلاً.
// //
// // الحل: بدل ما نعتمد على أسماء مسارات محددة، بنعمل قائمة بكل
// // الـ patterns الحقيقية المعرّفة في <Routes> تحت، وأي مسار
// // مش موجود في القائمة دي بيتحسب تلقائيًا "مسار مجهول" =>
// // نتعامل معاه بالظبط زي صفحة NotFound (نخفي الـ Navbar/Footer).
// // ===========================================================
// const KNOWN_ROUTE_PATTERNS = [
//   '/',
//   '/login',
//   '/forgot-password',
//   '/activate/:token',
//   '/reset-password/:token',
//   '/admin/employees/:id/edit',
//   '/admin/employees',
//   '/attendance',
//   '/profile/:id',
//   '/adminbranches',
//   '/employee-attendance',
//   '/admin/attendance-repair',
//   '/admin/devices',
//   '/admin/RemotePermission',
//   '/admin/departments',
//   '/add-employee',
//   '/admin/employees/bulk-import',
//   '/my-leaves',
//   '/notifications',
//   '/leaves/:id',
//   '/admin/employees/:userId/leave-profile',
//   '/admin/dashboard',
//   '/admin/overtime-policies',
//   '/admin/bonus-policies',
//   '/admin/overtime-entries',
//   '/settings/email',
//   '/admin/reports',
//   '/admin/holidays',
//   '/admin/leaves',
//   '/admin/leave-policies',
//   '/admin/leave-policies/create',
//   '/admin/leave-policies/:id/edit',
//   '/admin/attendance-policies',
//   '/employees/:userId/payroll/preview',
//   '/payroll/:id',
//   '/payroll',
//   '/request-leave',
//   '/platform/login',
//   '/platform/activate/:token',
//   '/platform/dashboard',
//   '/platform/tenants',
//   '/platform/plans',
//   '/platform/tenants/:id',
//   '/not-found',
// ];

// // بيقارن مسار حقيقي (زي '/leaves/123') مع pattern فيه params
// // (زي '/leaves/:id') سيجمنت بسيجمنت
// function matchesPattern(pattern, pathname) {
//   const patternParts = pattern.split('/').filter(Boolean);
//   const pathParts = pathname.split('/').filter(Boolean);

//   if (patternParts.length !== pathParts.length) return false;

//   return patternParts.every(
//     (part, i) => part.startsWith(':') || part === pathParts[i]
//   );
// }

// function isKnownRoute(pathname) {
//   return KNOWN_ROUTE_PATTERNS.some((pattern) =>
//     matchesPattern(pattern, pathname)
//   );
// }

// // ProtectedRoute for admin-only pages
// function ProtectedRoute({ children }) {
//   return isAdmin()
//     ? children
//     : <Navigate to="/not-found" replace />;
// }
// // For protected pages (non-admin) - redirect to / if no token
// // function AuthenticatedRoute({ children }) {
// //   const navigate = useNavigate();
// //   useEffect(() => {
// //     const token = localStorage.getItem('token');
// //     if (!token) {
// //       navigate('/');
// //     }
// //   }, [navigate]);

// //   return children;
// // }
// // For public pages like login and activation - redirect to /dashboard if token exists
// function AuthenticatedRoute({ children }) {
//   const navigate = useNavigate();
//   const [status, setStatus] = useState('checking'); // checking | ok | denied

//   useEffect(() => {
//     const token = localStorage.getItem('token');

//     if (!token) {
//       setStatus('denied');
//       navigate('/', { replace: true });
//       return;
//     }

//     try {
//       const payload = JSON.parse(atob(token.split('.')[1]));
//       const isExpired = payload.exp && payload.exp * 1000 < Date.now();

//       if (isExpired) {
//         localStorage.removeItem('token');
//         setStatus('denied');
//         navigate('/', { replace: true });
//         return;
//       }

//       setStatus('ok');
//     } catch {
//       localStorage.removeItem('token');
//       setStatus('denied');
//       navigate('/', { replace: true });
//     }
//   }, [navigate]);

//   // ✅ الفرق الجوهري: منرندرش children إلا بعد التأكد الكامل
//   if (status !== 'ok') return null;

//   return children;
// }
// // For public pages like login and activation - redirect to /dashboard if token exists
// function PublicRoute({ children, isActivation = false, isResetPassword = false }) {
//   const navigate = useNavigate();
//   useEffect(() => {
//     const token = localStorage.getItem('token');

//     // لا تعيد التوجيه إذا كانت صفحة إعادة تعيين كلمة المرور أو تفعيل الحساب
//     if (token && !isActivation && !isResetPassword) {
//       navigate('/attendance');
//     }
//   }, [navigate, isActivation, isResetPassword]);

//   return children;
// }

// // مكون خاص لصفحات إعادة تعيين كلمة المرور (لا يحتاج auth)
// function ResetPasswordRoute({ children }) {
//   // لا نفعل أي شيء، فقط نعرض الأطفال
//   return children;
// }

// function App() {

//   const changeLanguage = (lang) => {
//     document.documentElement.setAttribute(
//       'dir',
//       lang === 'ar' ? 'rtl' : 'ltr'
//     );
//     document.documentElement.setAttribute('lang', lang);
//   };

//   useEffect(() => {
//     const lang = localStorage.getItem('lang') || 'en';

//     document.documentElement.setAttribute(
//       'dir',
//       lang === 'ar' ? 'rtl' : 'ltr'
//     );

//     document.documentElement.setAttribute('lang', lang);
//   }, []);

//   function Layout() {
//     useGlobalKeyboardShortcuts();


//     const location = useLocation();
//     const isPlatformRoute = location.pathname.startsWith('/platform');
//     useEffect(() => {
//       if (isPlatformRoute) {
//         document.body.classList.add('platform-page');
//       } else {
//         document.body.classList.remove('platform-page');
//       }
//     }, [isPlatformRoute]);

//     const noNavbarRoutes = [
//       '/',
//       '/login',
//       '/not-found',
//       '/forgot-password',
//       '/reset-password',
//       '/platform/login',

//       '/platform/dashboard',
//       '/platform/tenants',
//       '/platform/plans',
//       '/platform/tenants/:id',


//     ];
//     const noFooterRoutes = [
//       '/',
//       '/login',
//       '/forgot-password',
//       '/not-found',
//       '/platform/login',

//       '/platform/dashboard',
//       '/platform/tenants',
//       '/platform/plans',
//       '/platform/tenants/:id'


//     ];

//     // ✅ الشرط بقى بيتأكد كمان لو المسار مش موجود خالص في التطبيق
//     // (يعني هيرندر NotFound فعليًا) — مش بس المسارات المعروفة
//     const isNoNavbarRoute =
//       noNavbarRoutes.includes(location.pathname) ||
//       location.pathname.startsWith('/activate/') ||
//       location.pathname.startsWith('/reset-password/') ||
//       location.pathname.startsWith('/platform/activate/') ||
//       location.pathname.startsWith('/platform/tenants/') ||
//       !isKnownRoute(location.pathname);

//     const isNoFooterRoute =
//       noFooterRoutes.includes(location.pathname) ||
//       location.pathname.startsWith('/activate/') ||
//       location.pathname.startsWith('/reset-password/') ||
//       location.pathname.startsWith('/platform/activate/') ||
//       location.pathname.startsWith('/platform/') ||
//       !isKnownRoute(location.pathname);


//     return (
//       <>
//         <ScrollToTop />
//         {!isNoNavbarRoute && !isPlatformRoute && localStorage.getItem('token') && (
//           <SubscriptionBanner />
//         )}
//         {!isNoNavbarRoute && <Navbar changeLanguage={changeLanguage} />}
//         {/* <div className="container mt-4"> */}
//         <div style={{
//           paddingTop: isPlatformRoute ? 0 : undefined,
//           paddingBottom: isPlatformRoute ? 0 : undefined,
//         }}>
//           <Suspense fallback={<div>Loading...</div>}>
//             <Routes>
//               {/* الصفحات العامة */}
//               <Route path="/" element={<PublicRoute><Login /></PublicRoute>} />
//               {/* ✅ alias: /login هيوديك لنفس صفحة اللوجن بتاعة / */}
//               <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
//               <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />

//               {/* صفحات خاصة (لا تحتاج auth ولا تعيد توجيه) */}
//               <Route
//                 path="/activate/:token"
//                 element={
//                   <PublicRoute isActivation={true}>
//                     <ActivateAccount />
//                   </PublicRoute>
//                 }
//               />

//               <Route
//                 path="/reset-password/:token"
//                 element={
//                   <ResetPasswordRoute>
//                     <ResetPassword />
//                   </ResetPasswordRoute>
//                 }
//               />

//               {/* الصفحات المحمية للمستخدمين العاديين */}
//               <Route
//                 path="/admin/employees/:id/edit"
//                 element={
//                   <ProtectedRoute>
//                     <EditEmployee />
//                   </ProtectedRoute>
//                 }
//               />
//               <Route path="/admin/employees" element={<ProtectedRoute>
//                 <EmployeeDirectory />
//               </ProtectedRoute>} />


//               <Route path="/attendance" element={<AuthenticatedRoute>
//                 <StaffOnlyRoute>
//                 <Attendance />
//                 </StaffOnlyRoute>
//                 </AuthenticatedRoute>} />
//               <Route path="/profile/:id" element={<AuthenticatedRoute><UserProfile /></AuthenticatedRoute>} />
//               {/* الصفحات المحمية للمديرين فقط */}
//               <Route
//                 path="/adminbranches"
//                 element={
//                   <ProtectedRoute>
//                     <ErrorBoundary>
//                       <AdminBranches />
//                     </ErrorBoundary>
//                   </ProtectedRoute>
//                 }
//               />


//               <Route
//                 path="/employee-attendance"
//                 element={<ProtectedRoute>
//                   <EmployeeAttendancePage />
//                 </ProtectedRoute>}
//               />
//               <Route
//                 path="/admin/attendance-repair"
//                 element={
//                   <ProtectedRoute>
//                     <AttendanceRepairPage />
//                   </ProtectedRoute>
//                 }
//               />
//               <Route
//                 path="/admin/devices"
//                 element={
//                   <ProtectedRoute>
//                     <AdminDeviceControl />
//                   </ProtectedRoute>
//                 }
//               />

//               <Route
//                 path="/admin/RemotePermission"
//                 element={<ProtectedRoute>
//                   <RemotePermission />
//                 </ProtectedRoute>} />

//               <Route path="/admin/departments" element={<ProtectedRoute><DepartmentsPage /></ProtectedRoute>} />

//               <Route
//                 path="/add-employee"
//                 element={
//                   <ProtectedRoute>
//                     <ErrorBoundary>
//                       <AddEmployee />
//                     </ErrorBoundary>
//                   </ProtectedRoute>
//                 }
//               />


// <Route
//                 path="/admin/employees/bulk-import"
//                 element={
//                   <ProtectedRoute>
//                     <ErrorBoundary>
//                       <BulkImportEmployeesPage />
//                     </ErrorBoundary>
//                   </ProtectedRoute>
//                 }
//               />

//               {/* ================= Employee ================= */}
//               <Route path="/my-leaves" element={
//                 <AuthenticatedRoute>
//                   <StaffOnlyRoute>
//                   <MyLeavesPage />
//                   </StaffOnlyRoute>
//                 </AuthenticatedRoute>
//               } />

//               <Route
//                 path="/notifications"
//                 element={
//                   <AuthenticatedRoute>
//                     <Notifications />
//                   </AuthenticatedRoute>
//                 }
//               />

//               <Route path="/leaves/:id" element={
//                 <AuthenticatedRoute>
//                   <DetailsLeavePage />
//                 </AuthenticatedRoute>
//               } />



//               {/* أي يوزر logged in يقدر يدخل */}
//               <Route
//                 path="/admin/employees/:userId/leave-profile"
//                 element={
//                   <AuthenticatedRoute>
//                     <EmployeeLeaveProfile />
//                   </AuthenticatedRoute>
//                 }
//               />

//               {/* ================= Admin ================= */}

//               <Route
//                 path="/admin/dashboard"
//                 element={
//                   <ProtectedRoute>
//                     <DashboardPage />
//                   </ProtectedRoute>
//                 }
//               />

//               <Route
//                 path="/admin/overtime-policies"
//                 element={<ProtectedRoute>
//                   <OvertimePoliciesPage />
//                 </ProtectedRoute>} />

//               <Route
//                 path="/admin/bonus-policies"
//                 element={
//                   <ProtectedRoute>
//                     <BonusPoliciesPage />
//                   </ProtectedRoute>
//                 }
//               />
//               <Route
//                 path="/admin/overtime-entries"
//                 element={
//                   <ProtectedRoute>
//                     <OvertimeEntriesPage />
//                   </ProtectedRoute>
//                 }
//               />

//               <Route path="/settings/email" element={
//                 <ProtectedRoute>
//                   <TenantEmailSettingsPage />
//                 </ProtectedRoute>
//               } />



//               <Route
//                 path="/admin/reports"
//                 element={
//                   <ProtectedRoute>
//                     <ReportPage />
//                   </ProtectedRoute>
//                 }
//               />



//               {/* Holidays - Admin Only */}
//               <Route
//                 path="/admin/holidays"
//                 element={
//                   <ProtectedRoute>
//                     <HolidaysPage />
//                   </ProtectedRoute>
//                 }
//               />

//               {/* Leave Management - Admin Only */}
//               <Route
//                 path="/admin/leaves"
//                 element={
//                   <ProtectedRoute>
//                     <LeavesAdminPage />
//                   </ProtectedRoute>
//                 }
//               />

//               <Route
//                 path="/admin/leave-policies"
//                 element={<LeavePoliciesPage />}
//               />

//               <Route
//                 path="/admin/leave-policies/create"
//                 element={<CreateLeavePolicyPage />}
//               />

//               <Route
//                 path="/admin/leave-policies/:id/edit"
//                 element={<EditLeavePolicyPage />}
//               />
//               <Route path="/admin/attendance-policies">
//                 <Route index element={<AttendancePoliciesPage />} />
//               </Route>
//               <Route
//                 path="/employees/:userId/payroll/preview"
//                 element={<PayrollPreviewPage />}
//               />
//               <Route path="/payroll/:id" element={<PayrollRunDetailsPage />} />

//               <Route path="/payroll" element={<PayrollRunsListPage />} />

//               {/* ================= Submit Leave ================= */}
//               <Route
//                 path="/request-leave"
//                 element={
//                   <AuthenticatedRoute>
//                     <StaffOnlyRoute>
//                     <SubmitLeavePage />
//                     </StaffOnlyRoute>
//                   </AuthenticatedRoute>
//                 }
//               />


//               <Route path="/platform/login"
//                 element={<PlatformPublicRoute>
//                   <PlatformLogin /></PlatformPublicRoute>}
//               />


//               <Route
//                 path="/platform/activate/:token"
//                 element={
//                   <ResetPasswordRoute>
//                     <ActivateCompanyAccount />
//                   </ResetPasswordRoute>
//                 }
//               />


//               <Route path="/platform/dashboard"
//                 element={<PlatformProtectedRoute>
//                   <PlatformDashboard />
//                 </PlatformProtectedRoute>}
//               />
//               <Route path="/platform/tenants"
//                 element={<PlatformProtectedRoute>
//                   <PlatformTenants /></PlatformProtectedRoute>}
//               />
//               <Route path="/platform/plans"
//                 element={<PlatformProtectedRoute>
//                   <PlatformPlans /></PlatformProtectedRoute>}
//               />
//               <Route path="/platform/tenants/:id" element={<PlatformProtectedRoute><PlatformTenantDetails /></PlatformProtectedRoute>} />

//               {/* صفحات الخطأ */}
//               <Route path="/not-found" element={<NotFound />} />
//               <Route path="*" element={<NotFound />} />
//             </Routes>
//           </Suspense>
//         </div>
//         {!isNoFooterRoute && <AppFooter />}
//       </>
//     );
//   }

//   return (
//     <Router>

//       <Layout />

//     </Router>
//   );
// }

// export default App;








import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect, lazy, Suspense } from 'react';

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
import NotFound from './pages/NotFound';
import Navbar from './components/Navbar';
import AppFooter from './components/AppFooter';
import ActivateAccount from './components/ActivateAccount';
import ResetPassword from './components/ResetPassword';
import ForgotPassword from './components/ForgotPassword';
import SubmitLeavePage from './pages/leave/SubmitLeavePage';
import EditLeavePolicyPage from './components/leave/policy/EditLeavePolicyPage';
import CreateLeavePolicyPage from './components/leave/policy/CreateLeavePolicyPage';
import PlatformLogin from './pages/platform/PlatformLogin';
import ActivateCompanyAccount from './pages/platform/ActivateCompanyAccount';

import './index.css';
import './style/table-responsive.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

// ===========================================================
// Lazy-loaded pages
// ===========================================================
const Notifications = lazy(() => import('./pages/Notifications'));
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
const EmployeeLeaveProfile = lazy(() => import('./pages/leave/EmployeeLeaveProfile'));
const HolidaysPage = lazy(() => import('./pages/Holidays/HolidaysPage'));
const DepartmentsPage = lazy(() => import('./pages/Departments/DepartmentsPage'));
const RemotePermission = lazy(() => import('./pages/RemotePermission'));
const EditEmployee = lazy(() => import('./pages/EditEmployee'));
const EmployeeDirectory = lazy(() => import('./pages/EmployeeDirectory'));
const OvertimePoliciesPage = lazy(() => import('./pages/Overtimepoliciespage'));
const BonusPoliciesPage = lazy(() => import('./pages/BonusPoliciesPage'));
const OvertimeEntriesPage = lazy(() => import('./pages/OvertimeEntriesPage'));
const ReportPage = lazy(() => import('./pages/ReportsPage'));
const TenantEmailSettingsPage = lazy(() => import('./pages/TenantEmailSettingsPage'));
const AttendanceRepairPage = lazy(() =>
  import('./pages/AdminEmployeeAttendance/attendance-repair/AttendanceRepairPage')
);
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
  '/request-leave',
  '/platform/login',
  '/platform/activate/:token',
  '/platform/dashboard',
  '/platform/tenants',
  '/platform/plans',
  '/platform/tenants/:id',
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
          <Suspense fallback={<div>Loading...</div>}>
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