import { getTokenPayload } from './auth';

// بنقرأ الـ token مرة واحدة ونحتفظ بالنتيجة، عشان 50 أفاتار في صفحة
// ما يعملوش 50 decode. بيتحدّث لوحده لو الـ token اتغيّر (login/logout).
let lastToken = null;
let lastViewer = null;

function getViewer() {
  const token = localStorage.getItem('token');
  if (token !== lastToken) {
    lastToken = token;
    const p = token ? getTokenPayload() : null;
    lastViewer = p
      ? { id: String(p.id || p._id || p.userId || ''), isAdmin: p.role === 'admin' }
      : null;
  }
  return lastViewer;
}

/** المسار المسموح للمشاهد الحالي، أو null لو مش مسموح */
export function getProfilePath(userId) {
  const viewer = getViewer();
  if (!viewer || !userId) return null;

  const target = String(userId);
  if (target === viewer.id) return '/profile/me';
  return viewer.isAdmin ? `/profile/${target}` : null;
}