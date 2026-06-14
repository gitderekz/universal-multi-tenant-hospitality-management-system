// Service Worker for Web Push Notifications
// Place this file at the root of your frontend public directory
// Then register it in your React app's main entry point

// Type declarations for Service Worker scope
declare const self: ServiceWorkerGlobalScope;

const CACHE_NAME = 'nguzo-camp-v1';
const OFFLINE_URL = '/offline.html';

// ── Install ───────────────────────────────────────────────────────────────────
self.addEventListener('install', (event: ExtendableEvent) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(['/']);
    })
  );
  self.skipWaiting();
});

// ── Activate ──────────────────────────────────────────────────────────────────
self.addEventListener('activate', (event: ExtendableEvent) => {
  event.waitUntil(
    caches.keys().then(cacheNames =>
      Promise.all(cacheNames.filter(name => name !== CACHE_NAME).map(name => caches.delete(name)))
    )
  );
  self.clients.claim();
});

// ── Push notification handler ─────────────────────────────────────────────────
self.addEventListener('push', (event: PushEvent) => {
  let data: { title?: string; body?: string; icon?: string; badge?: string; tag?: string; data?: Record<string, unknown> } = {};

  try {
    data = event.data?.json() ?? {};
  } catch {
    data = { title: 'Nguzo Camp', body: event.data?.text() || 'New notification' };
  }

  const title = data.title || 'Nguzo Camp Hotel';
  const options: NotificationOptions = {
    body: data.body || 'You have a new notification',
    icon: data.icon || '/icon-192.png',
    badge: data.badge || '/badge-72.png',
    tag: data.tag || 'nguzo-notification',
    data: data.data,
    vibrate: [200, 100, 200],
    actions: [
      { action: 'view', title: 'View' },
      { action: 'dismiss', title: 'Dismiss' },
    ],
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

// ── Notification click handler ────────────────────────────────────────────────
self.addEventListener('notificationclick', (event: NotificationEvent) => {
  event.notification.close();

  if (event.action === 'dismiss') return;

  const url = (event.notification.data as any)?.url || '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clients => {
      for (const client of clients) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          client.focus();
          (client as WindowClient).postMessage({ type: 'notification_click', data: event.notification.data });
          return;
        }
      }
      return self.clients.openWindow(url);
    })
  );
});

// ── Background sync (for offline support) ─────────────────────────────────────
self.addEventListener('sync', (event: SyncEvent) => {
  if (event.tag === 'sync-orders') {
    event.waitUntil(syncPendingOrders());
  }
});

async function syncPendingOrders(): Promise<void> {
  // In production: get pending orders from IndexedDB and sync to server
  console.log('Background sync: syncing pending orders...');
}

// ── Message from frontend ─────────────────────────────────────────────────────
self.addEventListener('message', (event: ExtendableMessageEvent) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

export {};
