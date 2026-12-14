// Cada despliegue: sube VERSION (si no, los móviles siguen con la caché vieja).
const VERSION = 'v5';
const CACHE = 'myrpg-' + VERSION;
// Lista explícita de la app; tests/sw.test.mjs comprueba que no falte ningún fichero.
const FILES = [
  './', 'index.html', 'manifest.webmanifest',
  'assets/icon-192.png',
  'assets/icon-512.png',
  'assets/logo-mask.png',
  'assets/map.svg',
  'css/base.css',
  'css/decor.css',
  'css/themes.css',
  'js/app.js',
  'js/calc.js',
  'js/data/classes.js',
  'js/data/races.js',
  'js/data/skills.js',
  'js/dice.js',
  'js/importer.js',
  'js/spells.js',
  'js/state.js',
  'js/tabs/ajustes.js',
  'js/tabs/caract.js',
  'js/tabs/conjuros.js',
  'js/tabs/dado.js',
  'js/tabs/efectos.js',
  'js/tabs/equipo.js',
  'js/tabs/habilidades.js',
  'js/tabs/importar.js',
  'js/tabs/inicio.js',
  'js/tabs/mascotas.js',
  'js/tabs/personaje.js',
  'js/tabs/rasgos.js',
  'js/tabs/texto.js',
  'js/tabs/usos.js',
  'js/ui/decor.js',
  'js/ui/fields.js',
  'js/ui/format.js',
  'js/ui/lists.js',
  'js/ui/picker.js',
  'js/ui/stat.js',
  'js/ui/tabs.js',
  'js/util.js',
];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' }))))));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('myrpg-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('message', e => { if (e.data?.type === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => hit ?? fetch(r).catch(() =>
    r.mode === 'navigate' ? caches.match('index.html', { ignoreSearch: true }) : Response.error())));
});
