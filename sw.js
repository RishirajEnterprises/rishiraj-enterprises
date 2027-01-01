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
/* ---- notifications. written by website-changes/live.py, the source is in the dashboard's repository ---- */
const LOOK = async f => { const c = await caches.open('re-look'), o = await (await c.match('/re-look'))?.json().catch(() => null) || {}; if (f) { f(o); await c.put('/re-look', new Response(JSON.stringify(o))); } return o; };
/* something this visitor began and did not finish, or looked at for a while. worked out here on the phone. at most every third day, and once for each thing */
const reminder = (o, now = Date.now()) => {
  const H = 36e5, D = 24 * H, ago = t => t ? now - t : 0, fits = t => ago(t) > 10 * H && ago(t) < 10 * D; if (o.done && ago(o.done) < 30 * D || o.told && ago(o.told) < 3 * D - 2 * H) return null;
  if (fits(o.form) && o.was !== 'form' + o.form) return { was: 'form' + o.form, t: 'Your message to us is not sent yet', b: 'It takes a minute to finish. We usually answer within one business day.', u: '/#contact', p: '' };
  const l = o.last; if (!l || !fits(l.at) || o.was === l.id) return null; const k = l.id.split('-')[0], w = k === 'material' ? [`Still thinking about ${l.name}?`, 'Have another look, and see what it goes well with.'] : k === 'project' ? [`You were looking at ${l.name}`, 'Want a space like this one? Tell us the city and the size.'] : k === 'service' ? [`${l.name}: still on your list?`, 'Tell us about the job. We usually answer within one business day.'] : l.id === 'tool-sample' ? ['Your window sample is where you left it', 'Open it again, change the stone or the edge, and share it.'] : ['Your room is where you left it', 'Open it again and try another stone on the floor.'];
  return { was: l.id, t: w[0], b: w[1], u: l.url, p: l.img || '' };
};
addEventListener('push', e => e.waitUntil((async () => {
  let d = {}; try { d = e.data.json(); } catch { } if (!d.t) d = { t: 'Rishiraj Enterprises', b: 'There is something new on the website.', u: '/' };
  if (d.soft) { const r = reminder(await LOOK().catch(() => ({}))); if (r) { d = { ...d, ...r, i: '' }; await LOOK(o => { o.was = r.was; o.told = Date.now(); }).catch(() => { }); } }
  await registration.showNotification(d.t, { body: d.b || '', icon: d.i || '/assets/icons/icon-192.png', badge: '/assets/icons/badge-96.png', ...(d.p ? { image: d.p } : {}), tag: d.k === 'daily' ? 'daily' : d.m || 're', data: { u: d.u || '/', m: d.m || '', to: d.to || '' }, actions: [{ action: 'open', title: 'Have a look' }, { action: 'stop', title: 'Stop these' }] });
})()));
addEventListener('notificationclick', e => { const { u, m, to } = e.notification.data || {}; e.notification.close(); e.waitUntil((async () => {
  const s = await registration.pushManager.getSubscription(), tell = (p, b) => s && to ? fetch(to + p, { method: 'POST', body: JSON.stringify({ endpoint: s.endpoint, ...b }) }).catch(() => { }) : null;
  if (e.action === 'stop') { await tell('phone/off'); return s?.unsubscribe(); } const x = new URL(u || '/', location.origin); await Promise.all([clients.openWindow(/^https?:$/.test(x.protocol) ? x.href : '/'), tell('phone/tap', { m })]);
})()); });
/* the browser sometimes changes a phone's address by itself */
addEventListener('pushsubscriptionchange', e => e.waitUntil((async () => { const o = await LOOK(); if (!o.key || !o.to) return; const k = Uint8Array.from(atob(o.key.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), s = e.newSubscription || await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k }), j = s.toJSON(); if (e.oldSubscription) await fetch(o.to + 'phone/off', { method: 'POST', body: JSON.stringify({ endpoint: e.oldSubscription.endpoint }) }).catch(() => { }); await fetch(o.to + 'phone', { method: 'POST', body: JSON.stringify({ endpoint: j.endpoint, key: j.keys.p256dh, auth: j.keys.auth }) }); })()));
