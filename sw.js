/* Service worker - Cartes PPO (Cellule EPMS du 2e RMAT)
   Mode hors connexion : tous les fichiers sont gardes sur le telephone.
   Apres une mise a jour des fichiers, changez VERSION (ex. v2) pour forcer le rafraichissement. */
const VERSION = 'cartes-ppo-v2';
const FILES = [
  "./",
  "00_regle_du_jeu.jpg",
  "00_verso.jpg",
  "01_burpees_05.jpg",
  "01_burpees_10.jpg",
  "01_burpees_15.jpg",
  "01_burpees_20.jpg",
  "01_burpees_30.jpg",
  "02_squats_05.jpg",
  "02_squats_10.jpg",
  "02_squats_15.jpg",
  "02_squats_20.jpg",
  "02_squats_30.jpg",
  "03_climbers_05.jpg",
  "03_climbers_10.jpg",
  "03_climbers_15.jpg",
  "03_climbers_20.jpg",
  "03_climbers_30.jpg",
  "04_inchworms_05.jpg",
  "04_inchworms_10.jpg",
  "04_inchworms_15.jpg",
  "04_inchworms_20.jpg",
  "04_inchworms_30.jpg",
  "06_joker_plus10.jpg",
  "06_joker_plus2.jpg",
  "06_joker_plus20.jpg",
  "06_joker_x2.jpg",
  "camo.jpg",
  "logo.jpg",
  "barlow-condensed-latin-600-normal.woff2",
  "barlow-condensed-latin-700-normal.woff2",
  "barlow-condensed-latin-800-normal.woff2",
  "barlow-latin-400-normal.woff2",
  "barlow-latin-500-normal.woff2",
  "barlow-latin-600-italic.woff2",
  "barlow-latin-600-normal.woff2",
  "barlow-latin-700-normal.woff2",
  "black-ops-one-latin-400-normal.woff2",
  "icon-192.png",
  "icon-512.png",
  "index.html",
  "manifest.webmanifest",
  "music.js",
  "voice.js"
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

/* Reponse immediate depuis le telephone, puis mise a jour discrete en arriere-plan */
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const key = req.mode === 'navigate' ? './' : req;
    const cached = await cache.match(key, { ignoreSearch: true });
    const net = fetch(req).then(res => {
      if (res && res.ok) cache.put(key, res.clone());
      return res;
    }).catch(() => null);
    if (cached) { e.waitUntil(net); return cached; }
    return (await net) || new Response('Hors connexion', { status: 503 });
  }));
});
