// Shows alerts for the panel, even when it is closed. It keeps nothing and does not touch the public website.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch { /* shows the plain title */ }
  e.waitUntil(self.registration.showNotification(d.title || 'MantejTech', { body: d.body || '', icon: '/assets/admin/icon-192.png', badge: '/assets/admin/badge.png', tag: d.tag || undefined, renotify: !!d.tag, data: { url: typeof d.url === 'string' && d.url.startsWith('/admin') ? d.url : '/admin' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const url = e.notification.data?.url || '/admin';
  e.waitUntil((async () => {
    const open = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).find(c => new URL(c.url).pathname.startsWith('/admin'));
    if (open) { await open.focus(); open.postMessage({ open: url.split('#')[1] || 'today' }); } else await self.clients.openWindow(url);
  })());
});
