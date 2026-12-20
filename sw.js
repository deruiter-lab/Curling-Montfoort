/* Curling Montfoort: werkt ook zonder internet na het eerste bezoek */
const VER = '1.048';
const PRE = /-test\//i.test(self.registration.scope) ? 'curling-test-' : 'curling-montfoort-';
const CACHE = PRE + VER;
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  './fonts/russo-one-latin-400-normal.woff2', './fonts/barlow-latin-400-normal.woff2', './fonts/barlow-latin-500-normal.woff2', './fonts/barlow-latin-600-normal.woff2', './fonts/barlow-latin-700-normal.woff2',
  './img/welkom.webp', './img/welkom-groot.webp', './img/uitleg.webp', './img/gooit.webp', './img/meet.webp', './img/juicht.webp', './img/bezem.webp', './img/scorebord.webp', './img/stop.webp', './img/denkt.webp', './img/schouders.webp', './img/horloge.webp', './img/beker.webp',
  './audio/start-welkom.mp3', './audio/snelstart-0-intro.mp3', './audio/snelstart-1-doel.mp3', './audio/snelstart-2-veilig.mp3', './audio/snelstart-3-schuiven.mp3', './audio/snelstart-4-omenom.mp3', './audio/snelstart-5-dichtstbij.mp3', './audio/snelstart-6-tellen.mp3', './audio/snelstart-7-afsluiting.mp3'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PRE) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  if (r.mode === 'navigate') { /* nieuwste versie als er internet is, anders de bewaarde */
    e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp)); return res; }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => {
    if (res.ok && r.url.startsWith(self.location.origin)) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); }
    return res;
  }).catch(() => hit)));
});
