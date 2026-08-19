#!/usr/bin/env node
/**
 * فحص آلي: أي <Route element={...}> غير ملفوف بـ RequireAuth/RequireAdmin/RequireGuest
 * (باستثناء المسارات المسموح لها تكون عامة صراحة) يفشل الـ CI.
 * شغّله: node check-unguarded-routes.js src/App.jsx
 */
const fs = require('fs');

const filePath = process.argv[2];
if (!filePath) {
  console.error('Usage: node check-unguarded-routes.js <path-to-App.jsx>');
  process.exit(1);
}

const src = fs.readFileSync(filePath, 'utf8');

// مسارات مسموح تكون بدون أي guard (عامة فعلاً)
const ALLOWLIST = [
  '/', '/login', '/forgot-password', '/not-found', '*',
  '/activate/:token', '/reset-password/:token',
  '/platform/login', '/platform/activate/:token',
];

const GUARD_NAMES = ['RequireAuth', 'RequireAdmin', 'RequireGuest', 'ResetPasswordRoute', 'PlatformProtectedRoute', 'PlatformPublicRoute'];

// يلقط كل <Route path="..." element={...} /> بشكل تقريبي (regex بسيط كفاية للفحص السريع)
const routeRegex = /<Route\s+(?:index\s+)?path=["']([^"']+)["']\s+element=\{([\s\S]*?)\}\s*\/?>/g;

let match;
let violations = [];

while ((match = routeRegex.exec(src)) !== null) {
  const routePath = match[1];
  const elementCode = match[2];

  if (ALLOWLIST.includes(routePath)) continue;

  const isGuarded = GUARD_NAMES.some(g => elementCode.includes(g));

  if (!isGuarded) {
    violations.push(routePath);
  }
}

if (violations.length > 0) {
  console.error('❌ فيه راوتس بدون أي حماية (guard) واضحة:\n');
  violations.forEach(v => console.error('   - ' + v));
  console.error('\nلازم كل راوت يتلف بـ RequireAuth أو RequireAdmin أو RequireGuest،');
  console.error('أو يتضاف صراحة للـ ALLOWLIST في السكريبت لو فعلاً المفروض يكون عام.');
  process.exit(1);
} else {
  console.log('✅ كل الراوتس محمية أو موجودة في الـ allowlist بشكل صريح.');
}
