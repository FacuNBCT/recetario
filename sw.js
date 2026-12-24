// Guarda la app completa en el teléfono para usarla sin internet. VERSION la escribe armar-app.js.
const VERSION = 'recetario-9146e15e14', FUENTES = 'recetario-fuentes', PROPIOS = ["./","cocina/","reposteria/","plan/","plan/datos.js","plan/plan.js","nutri.js","nutricion.js","instagram.js","filtros.js","extra.js","extra.css","conservas.js","conservas.css","manifest.webmanifest","iconos/icono-180.png","iconos/icono-192.png","iconos/icono-512.png"], HOJAS = ["https://fonts.googleapis.com/css2?family=Bitter:wght@400;500;600;700&family=Shrikhand&display=swap","https://fonts.googleapis.com/css2?family=Oleo+Script:wght@400;700&family=Zilla+Slab:wght@400;500;600;700&display=swap"];
const base = u => new URL(u, self.registration.scope).href;
async function fuentes() {
  const c = await caches.open(FUENTES);
  for (const h of HOJAS) {
    if (await c.match(h)) continue;
    const r = await fetch(h, {mode: 'cors'}); if (!r.ok) continue;
    const css = await r.clone().text();
    // cada alfabeto viene tras un comentario; el español usa solo "latin"
    const urls = [...css.matchAll(/\/\* latin \*\/[^}]*?url\((https:[^)]+)\)/g)].map(m => m[1]);
    await Promise.all([...new Set(urls)].map(async u => { const f = await fetch(u, {mode: 'cors'}); if (f.ok) await c.put(u, f); }));
    await c.put(h, r);
  }
}
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(VERSION);
  await c.addAll(PROPIOS.map(u => new Request(base(u), {cache: 'reload'})));
  await fuentes().catch(() => {});   // sin tipografías la app igual funciona
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('recetario-') && k !== VERSION && k !== FUENTES) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open(FUENTES).then(async c => (await c.match(r.url)) || fetch(r).then(x => { if (x.ok) c.put(r.url, x.clone()); return x; })));
  } else if (u.origin === location.origin) {
    e.respondWith(caches.open(VERSION).then(async c => (await c.match(r, {ignoreSearch: true})) || fetch(r)));
  }
});
