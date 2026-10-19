self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { /* Malformed push uses safe defaults. */ }
  if (!data || typeof data !== 'object') data = {};
  let target = new URL('/', self.location.origin);
  try {
    const candidate = new URL(data.url || '/', self.location.origin);
    if (candidate.origin === self.location.origin && ['http:', 'https:'].includes(candidate.protocol)) target = candidate;
  } catch { /* Never navigate to untrusted URLs. */ }
  event.waitUntil(self.registration.showNotification(data.title || 'Zahid Admission Care', {
    body: data.body || 'You have a new notification.',
    icon: '/logo.png?v=20261019',
    badge: '/logo.png?v=20261019',
    tag: data.tag,
    data: { url: target.href },
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) => {
    let target;
    try { target = new URL(event.notification.data?.url || '/', self.location.origin); } catch { return; }
    if (target.origin !== self.location.origin) return;
    const existing = windows.find(window => new URL(window.url).origin === self.location.origin);
    if (existing) return existing.navigate(target.href).then(() => existing.focus());
    return clients.openWindow(target.href);
  }));
});
