/* =========================================================
   sw.js - Service Worker for English Master PWA
   - Network-first for same-origin app assets (fresh updates)
   - Offline cache fallback so the app works without signal
   - Never intercepts Firebase / cross-origin API calls
   ========================================================= */
const CACHE_NAME = 'english-master-pwa-v8.1';
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./js/ai-config.js",
  "./js/ai-writing.js",
  "./js/app.js",
  "./js/audio.js",
  "./js/cloud-sync.js",
  "./js/conversation.js",
  "./js/exams.js",
  "./js/exercises.js",
  "./js/firebase-config.js",
  "./js/grammar-guide.js",
  "./js/levels.js",
  "./js/profiles.js",
  "./js/pwa.js",
  "./js/readings.js",
  "./js/storage.js",
  "./css/styles.css",
  "./data/b2/unit01.js",
  "./data/b2/unit02.js",
  "./data/b2/unit03.js",
  "./data/b2/unit04.js",
  "./data/b2/unit05.js",
  "./data/b2/unit06.js",
  "./data/b2/unit07.js",
  "./data/b2/unit08.js",
  "./data/b2/unit09.js",
  "./data/b2/unit10.js",
  "./data/b2/unit11.js",
  "./data/b2/unit12.js",
  "./data/grammar/grammar_manual.js",
  "./data/a1/unit01.js",
  "./data/a1/unit02.js",
  "./data/a1/unit03.js",
  "./data/a1/unit04.js",
  "./data/a1/unit05.js",
  "./data/a1/unit06.js",
  "./data/a1/unit07.js",
  "./data/a1/unit08.js",
  "./data/a1/unit09.js",
  "./data/a1/unit10.js",
  "./data/a2/unit01.js",
  "./data/a2/unit02.js",
  "./data/a2/unit03.js",
  "./data/a2/unit04.js",
  "./data/a2/unit05.js",
  "./data/a2/unit06.js",
  "./data/a2/unit07.js",
  "./data/a2/unit08.js",
  "./data/a2/unit09.js",
  "./data/a2/unit10.js",
  "./data/a2/unit11.js",
  "./data/a2/unit12.js",
  "./data/exams/a1_exams.js",
  "./data/exams/a2_exams.js",
  "./data/exams/a2_exams_extra.js",
  "./data/exams/b1_exams.js",
  "./data/exams/b1_exams_extra.js",
  "./data/exams/b2_exams.js",
  "./data/exams/c1_exams.js",
  "./data/exams/c2_exams.js",
  "./data/exams/ef_mastery_exams.js",
  "./data/b1/unit01.js",
  "./data/b1/unit02.js",
  "./data/b1/unit03.js",
  "./data/b1/unit04.js",
  "./data/b1/unit05.js",
  "./data/b1/unit06.js",
  "./data/b1/unit07.js",
  "./data/b1/unit08.js",
  "./data/b1/unit09.js",
  "./data/b1/unit10.js",
  "./data/b1/unit11.js",
  "./data/b1/unit12.js",
  "./data/readings/a1_readings.js",
  "./data/readings/a2_readings.js",
  "./data/readings/b1_readings.js",
  "./data/readings/b2_readings.js",
  "./data/readings/c1_readings.js",
  "./data/readings/c2_readings.js",
  "./data/c1/unit01.js",
  "./data/c1/unit02.js",
  "./data/c1/unit03.js",
  "./data/c1/unit04.js",
  "./data/c1/unit05.js",
  "./data/c1/unit06.js",
  "./data/c1/unit07.js",
  "./data/c1/unit08.js",
  "./data/c1/unit09.js",
  "./data/c1/unit10.js",
  "./data/c2/unit01.js",
  "./data/c2/unit02.js",
  "./data/c2/unit03.js",
  "./data/c2/unit04.js",
  "./data/c2/unit05.js",
  "./data/c2/unit06.js",
  "./data/c2/unit07.js",
  "./data/c2/unit08.js",
  "./data/conversation/topics.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png"
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((cached) => cached || caches.match('./index.html'))
      )
  );
});
