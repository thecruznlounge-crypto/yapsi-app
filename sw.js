// Yapsi service worker — cache-first for instant launch, refreshed in the background.
const CACHE = 'yapsi-v4-16';
const CORE = [
  './', './index.html', './app.js', './vocab.js', './letters.js', './fun.js', './practice.js', './sounds.js', './colors.js', './manifest.json', './privacy.html',
  './icon-192.png', './icon-512.png', './icon-maskable-192.png', './icon-maskable-512.png', './apple-touch-icon.png', './badge-96.png',
];
self.addEventListener('install', (e) =>
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())),
);
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('yapsi-') && k !== CACHE && !['yapsi-state', 'yapsi-thumbs', 'yapsi-places', 'yapsi-voice', 'yapsi-tts'].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || /(\.php$|^\/api\/?$)/.test(url.pathname)) return;
  const key = req.mode === 'navigate' ? './index.html' : req;
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const hit = await cache.match(key, { ignoreSearch: req.mode === 'navigate' });
      const fresh = fetch(req, { cache: 'no-store' })
        .then((res) => {
          if (res.ok && res.type === 'basic') cache.put(key, res.clone());
          return res;
        })
        .catch(() => null);
      if (hit) {
        e.waitUntil(fresh);
        return hit;
      }
      return (await fresh) || (req.mode === 'navigate' ? cache.match('./index.html') : Response.error());
    }),
  );
});

// ---------- Daily reminder (offline-capable) ----------
const day = () => new Date().toLocaleDateString('en-CA');
async function dailyReminder(force) {
  const c = await caches.open('yapsi-state');
  const r = await c.match('/__state');
  const st = r ? await r.json().catch(() => null) : null;
  if (!st || (!st.on && !force)) return;
  const now = new Date();
  if (!force && (st.last === day() || st.practicedToday || now.getHours() < st.hour || now.getHours() > 22)) return;
  const body = st.streak
    ? `🔥 Keep your ${st.streak}-day streak alive — ${st.due || 'a few'} cards are ready.`
    : st.due
      ? `${st.due} cards are waiting. 5 minutes is all it takes.`
      : 'Point your camera at something new and learn its name.';
  await self.registration.showNotification(`${st.flag || ''} Time for ${st.lang || 'Yapsi'}!`.trim(), {
    body,
    icon: 'icon-192.png',
    badge: 'badge-96.png',
    tag: 'yapsi-daily',
    renotify: false,
    data: { url: '/?open=dictionary' },
  });
  st.last = day();
  await c.put('/__state', new Response(JSON.stringify(st), { headers: { 'Content-Type': 'application/json' } }));
}
self.addEventListener('periodicsync', (e) => {
  if (e.tag === 'yapsi-daily') e.waitUntil(dailyReminder());
});
self.addEventListener('message', (e) => {
  if (e.data === 'test-reminder') e.waitUntil(dailyReminder(true));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = e.notification.data?.url || '/';
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      const w = list.find((c) => 'focus' in c);
      if (w) {
        w.navigate?.(url);
        return w.focus();
      }
      return self.clients.openWindow(url);
    }),
  );
});
