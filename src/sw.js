import { precacheAndRoute, createHandlerBoundToURL } from 'workbox-precaching';
import { registerRoute, NavigationRoute } from 'workbox-routing';

// vite-plugin-pwa بيحقن قائمة الملفات دي وقت الـ build
precacheAndRoute(self.__WB_MANIFEST);

registerRoute(
  new NavigationRoute(createHandlerBoundToURL('/index.html'), {
    denylist: [/^\/api\//],
  })
);
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

/**
 * أهم جزء: بيتنفذ حتى لو مفيش ولا tab مفتوح — ده اللي بيحل مشكلتك.
 */
self.addEventListener('push', (event) => {
  if (!event.data) return;

  let data;
  try {
    data = event.data.json();
  } catch {
    data = { title: 'WorkGuard', body: event.data.text() };
  }

  const { title, body, url, badgeCount } = data;

  event.waitUntil(
    (async () => {
      // 1) الإشعار الفعلي في notification tray
      await self.registration.showNotification(title || 'WorkGuard', {
        body,
        icon: '/icons/icon-192.png',
        badge: '/icons/badge-72.png', // أيقونة صغيرة monochrome للـ status bar (Android)
        data: { url: url || '/notifications' },
        tag: data.tag || undefined, // لو عايز تجمع إشعارات متشابهة فوق بعض
      });

      // 2) الرقم على أيقونة التطبيق نفسه — ده الـ Badge API
      if ('setAppBadge' in self.registration) {
        if (badgeCount > 0) {
          await self.registration.setAppBadge(badgeCount);
        } else {
          await self.registration.clearAppBadge();
        }
      }

      // 3) لو فيه tabs مفتوحة، ابعتلهم رسالة يحدّثوا الـ state بتاعهم
      const clientsList = await self.clients.matchAll({ type: 'window' });
      clientsList.forEach((client) =>
        client.postMessage({ type: 'PUSH_RECEIVED', badgeCount })
      );
    })()
  );
});

// دوس على الإشعار → يفتح/يركز التاب على اللينك المناسب
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/';

  event.waitUntil(
    (async () => {
      const clientsList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const existing = clientsList.find((c) => c.url.includes(self.location.origin));
      if (existing) {
        existing.focus();
        existing.navigate(targetUrl);
      } else {
        self.clients.openWindow(targetUrl);
      }
    })()
  );
});