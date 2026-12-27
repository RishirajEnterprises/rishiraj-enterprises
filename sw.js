/* Keeps on the visitor's device what they have already opened, so the next visit is instant and a weak signal does not matter.
   Pages always come fresh from the website when it answers. Files with a version mark never change, so they are used straight away.
   Pictures are shown from the device and refreshed quietly behind. To switch all of this off, replace this file with:
   self.addEventListener('activate', e => e.waitUntil(self.registration.unregister())); */
const V = 'rishiraj-1', PAGES = V + '-pages', FILES = V + '-files', OLD = 36e5;
addEventListener('install', () => skipWaiting());
addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('rishiraj-') && !k.startsWith(V)) await caches.delete(k); await clients.claim(); })()));
const good = r => r && r.ok && r.status === 200 && r.type === 'basic';
let puts = 0; const put = async (name, key, r) => { try { const c = await caches.open(name); await c.put(key, r); if (++puts % 40 === 0) { const k = await c.keys(); if (k.length > 420) await Promise.all(k.slice(0, k.length - 320).map(x => c.delete(x))); } } catch { } };
const page = async e => {
  const u = new URL(e.request.url), key = u.origin + u.pathname, had = await caches.match(key, { cacheName: PAGES });
  /* always asks the website itself, so a change that was just put online shows at once */
  const net = (async () => { const r = await fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' }); if (r.redirected) return Response.redirect(r.url); if (good(r)) e.waitUntil(put(PAGES, key, r.clone())); return r; })();
  if (!had) return net.catch(async x => await caches.match(u.origin + '/', { cacheName: PAGES }) || Promise.reject(x));
  net.catch(() => { }); return Promise.race([net.then(r => r.status >= 500 ? had : r).catch(() => had), new Promise(ok => setTimeout(() => ok(had), 3000))]);
};
const file = async (e, marked) => {
  const had = await caches.match(e.request, { cacheName: FILES }), get = async () => { const r = await fetch(e.request); if (good(r)) await put(FILES, e.request, r.clone()); return r; };
  if (!had) { const r = await fetch(e.request); if (good(r)) e.waitUntil(put(FILES, e.request, r.clone())); return r; }
  if (!marked && Date.now() - Date.parse(had.headers.get('date') || 0) > OLD) e.waitUntil(get().catch(() => { })); return had;
};
addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin || q.headers.has('range') || /\.(mp4|xml|txt)$|^\/admin/.test(u.pathname)) return;
  if (q.mode === 'navigate') return e.respondWith(page(e)); if (/^\/(assets|js|css|data)\//.test(u.pathname)) e.respondWith(file(e, /[?&][vr]=/.test(u.search)));
});
