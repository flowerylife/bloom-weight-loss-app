// Bloom Service Worker — offline-first habit tracking
const CACHE_NAME = 'bloom-v1.0.0';
const ASSETS = [
  '/',
  '/index.html',
  '/design-system.css',
  '/pages.css',
  '/app.js',
  '/manifest.json',
  'https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,300;0,400;0,600;1,300;1,400&family=DM+Sans:wght@300;400;500;600&display=swap',
];

// Install — cache all assets
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(ASSETS.map(url => new Request(url, { cache: 'reload' })));
    }).then(() => self.skipWaiting())
  );
});

// Activate — clean old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Fetch — cache-first strategy
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(response => {
        if (!response || response.status !== 200 || response.type === 'opaque') return response;
        const clone = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        return response;
      }).catch(() => {
        // Offline fallback
        if (event.request.destination === 'document') {
          return caches.match('/index.html');
        }
      });
    })
  );
});

// Push notifications
self.addEventListener('push', event => {
  const messages = [
    { title: 'Bloom 🌸', body: 'Ready to add a tiny win today?', icon: '🌸' },
    { title: 'Your garden is waiting 🌱', body: 'One check-in keeps your streak alive.', icon: '🌱' },
    { title: 'Midday hydration 💧', body: 'How\'s your water today? Tap to log.', icon: '💧' },
    { title: 'Evening reflection 🌙', body: 'What\'s one thing you\'re proud of today?', icon: '🌙' },
    { title: 'A message from your future self 💌', body: 'Open Bloom to read it.', icon: '💌' },
  ];
  const msg = messages[Math.floor(Math.random() * messages.length)];
  const data = event.data ? event.data.json() : msg;

  event.waitUntil(
    self.registration.showNotification(data.title || msg.title, {
      body: data.body || msg.body,
      icon: '/icon-192.png',
      badge: '/badge.png',
      tag: 'bloom-daily',
      renotify: true,
      actions: [
        { action: 'open', title: 'Open Bloom' },
        { action: 'snooze', title: 'Later' }
      ],
      data: { url: '/' }
    })
  );
});

// Notification click
self.addEventListener('notificationclick', event => {
  event.notification.close();
  if (event.action === 'snooze') return;
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then(clientList => {
      if (clientList.length > 0) {
        clientList[0].focus();
      } else {
        clients.openWindow('/');
      }
    })
  );
});
