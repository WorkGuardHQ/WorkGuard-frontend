import { Navigate, useLocation } from 'react-router-dom';
import { isAdmin, isViewControlOnly, getTokenPayload } from '../helpers/auth';

// ✅ الأساس اللي كل الحمايات التانية بتتبني عليه.
// synchronous 100% — القرار بيتاخد أثناء الـ render نفسه،
// مفيش useEffect ومفيش أي frame بيترندر فيه children قبل التحقق.
function isAuthenticated() {
  return !!getTokenPayload(); // بيرجع null لو مفيش توكن أو منتهي أو تالف
}

// أي يوزر مسجل دخول (أدمن أو موظف) — يستبدل AuthenticatedRoute القديمة
export function RequireAuth({ children }) {
  const location = useLocation();
  if (!isAuthenticated()) {
    return <Navigate to="/" replace state={{ from: location }} />;
  }
  return children;
}

// أدمن بس — يستبدل ProtectedRoute القديمة
export function RequireAdmin({ children }) {
  if (!isAuthenticated()) {
    return <Navigate to="/" replace />;
  }
  if (!isAdmin()) {
    return <Navigate to="/not-found" replace />;
  }
  return children;
}

// موظف عادي بس (مش VIEW_CONTROL admin) — لازم يتلف مع RequireAuth
export function RequireStaffOnly({ children }) {
  if (isViewControlOnly()) {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return children;
}

// صفحات عامة (لوجن..) — تحويل بعيد لو already logged in
export function RequireGuest({ children, isActivation = false, isResetPassword = false }) {
  if (isActivation || isResetPassword) return children;
  if (isAuthenticated()) {
    return <Navigate to={isViewControlOnly() ? '/admin/dashboard' : '/attendance'} replace />;
  }
  return children;
}