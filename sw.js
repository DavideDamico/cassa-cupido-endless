const VERSIONE = "2026-12-21T20:57:35.441Z"
const FILE = ["./","manifest.webmanifest","icone/icona-180.png","icone/icona-192.png","icone/icona-512.png","icone/icona.svg","assets/index-BarWAN55.js","assets/index-DCaq8DYx.css"]
// VERSIONE e FILE sono aggiunti durante la build (vite.config.ts).
// Conserva solo i file dell'app. I dati dei conti non passano mai di qui.
const CACHE = 'cassa-' + VERSIONE

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(FILE.map((f) => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((nomi) => Promise.all(nomi.filter((n) => n.startsWith('cassa-') && n !== CACHE).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()))
})

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.endsWith('/versione.json')) return
  if (e.request.mode === 'navigate') {
    // Prima la rete, così l'app si aggiorna all'apertura; dopo 4 secondi o senza rete, la copia salvata.
    const salvata = () => caches.match('./')
    e.respondWith(
      fetch(e.request, { cache: 'no-cache', signal: AbortSignal.timeout(4000) })
        .then((r) => (r.ok ? r : salvata().then((c) => c || r)))
        .catch(() => salvata().then((c) => c || Response.error())),
    )
  } else {
    e.respondWith(caches.match(e.request).then((c) => c || fetch(e.request)))
  }
})
