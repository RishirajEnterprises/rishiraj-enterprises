/* Counts visits for the dashboard: what was opened, tapped and shared, and for how long.
   It keeps no names and no cookies, and it never touches how the page looks or works. */
(() => {
  'use strict';
  const TO = 'https://bllwojntymcasmedycgw.supabase.co/functions/v1/api/', W = window, D = document, me = D.currentScript?.dataset.page || '';
  const start = () => {
    let L, S; try { L = localStorage; S = sessionStorage; } catch { }
    /* the firm's own phones can be left out: open rishiraj.co.in/?team=1 once on each */
    const team = /[?&]team=([01])/.exec(location.search)?.[1]; if (team && L) { team === '1' ? L.setItem('re-team', '1') : L.removeItem('re-team'); const t = D.querySelector('#toast'); if (t) { t.textContent = team === '1' ? 'Visits from this phone are not counted' : 'Visits from this phone are counted again'; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 4000); } }
    if (!TO || navigator.webdriver || L?.getItem('re-team') || W.top !== W) return;

    /* one visit goes on across pages, and ends after half an hour of nothing */
    const now = Date.now(), host = r => { try { const h = new URL(r).host; return h === location.host ? '' : h; } catch { return ''; } }; let v; try { v = JSON.parse(S.getItem('re-visit')); } catch { }
    if (!v || now - v.last > 18e5) { v = { id: [...crypto.getRandomValues(new Uint8Array(14))].map(x => (x % 36).toString(36)).join(''), t0: now, s: 0, r: host(D.referrer), u: /[?&]utm_source=([\w-]+)/.exec(location.search)?.[1] || '', b: 0, f: 0, o: {}, c: {}, h: {} }; try { v.b = L.getItem('re-been') ? 1 : 0; L.setItem('re-been', '1'); } catch { } }
    const w = matchMedia('(pointer: coarse)').matches ? Math.min(screen.width, screen.height) < 600 ? 'phone' : 'tablet' : 'computer', z = Intl.DateTimeFormat().resolvedOptions().timeZone;
    let cur = '', dirty = true, sent = 0, still = now; const RE = W.RE || {};
    const keep = () => { v.last = Date.now(); try { S.setItem('re-visit', JSON.stringify(v)); } catch { } };
    const send = bye => { if (!dirty || (v.s < 3 && !bye)) return; dirty = false; sent = Date.now(); const body = JSON.stringify({ id: v.id, s: v.s, age: Math.round((Date.now() - v.t0) / 1000), r: v.r, u: v.u, w, z, b: v.b, f: v.f, o: Object.entries(v.o).map(([k, x]) => [k, ...x]), c: v.c, h: Object.entries(v.h).map(([k, n]) => [...k.split('|'), n]) }); try { if (!(bye && navigator.sendBeacon?.(TO + 'visit', body))) fetch(TO + 'visit', { method: 'POST', body, keepalive: true }).catch(() => { }); } catch { } };
    const did = k => { v.c[k] = (v.c[k] || 0) + 1; dirty = true; keep(); }, once = k => { if (!v.c[k]) did(k); }, shared = how => { const k = (cur || 'home') + '|' + how; v.h[k] = (v.h[k] || 0) + 1; dirty = true; keep(); }, reach = n => { if (v.f < n) { v.f = n; dirty = true; keep(); } };

    /* which page is open: a page of its own says so, and on the home page the address does */
    const byPath = {}; const where = () => { if (me) return me; const s = D.querySelector('#sheet'); if (!s || s.hidden) return ''; if (!byPath.n) { Object.entries({ ...RE.also, ...RE.paths }).forEach(([k, p]) => { byPath['/' + p] = k; }); byPath.n = 1; } return byPath[location.pathname] || (history.state?.id || location.hash.slice(1)).replace(/^(tool-(?:sample|room|stones))-.*/, '$1'); };
    const look = () => { const id = where(); if (id === cur) return; cur = id; if (id) { (v.o[id] ||= [0, 0])[0]++; dirty = true; keep(); } };
    setInterval(() => { if (D.hidden) return; look(); const film = [...D.querySelectorAll('video')].some(x => !x.paused && !x.muted); if (Date.now() - still > 6e4 && !film) return; v.s++; if (cur && v.o[cur]) v.o[cur][1]++; dirty = true; if (v.s % 5 === 0) keep(); if (v.s === 4 || Date.now() - sent > 2e4) send(); }, 1000);
    ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart'].forEach(e => addEventListener(e, () => { still = Date.now(); }, { passive: true, capture: true }));
    D.addEventListener('visibilitychange', () => { if (D.hidden) { look(); keep(); send(true); } }); addEventListener('pagehide', () => { keep(); send(true); });

    /* taps */
    D.addEventListener('click', e => { const a = e.target.closest?.('a[href]'), h = a?.getAttribute('href') || ''; if (/^tel:/.test(h)) did('call'); else if (/^mailto:/.test(h)) did('mail'); else if (/wa\.me\/\?/.test(h)) shared('wa'); else if (/wa\.me|whatsapp:/.test(h)) did('wa'); else if (/google\.[^/]+\/maps|maps\.app/.test(h)) did('map'); else if (a?.hasAttribute('download')) shared('save'); if (e.target.closest?.('[data-p="copy"]')) shared('copy'); const b = e.target.closest?.('button'); if (b?.matches('.rm [data-st], .rm [data-look]')) once('room'); else if (b?.matches('[data-heart], [data-heart2], .rm [data-add]')) once('heart'); }, true);
    D.addEventListener('play', e => { if (/story/.test(e.target.currentSrc || e.target.src)) once('film'); }, true);
    D.addEventListener('pointerdown', e => { if (e.target.closest?.('#massing canvas')) once('turn'); }, true);
    D.addEventListener('input', e => { const t = e.target; if (t.id === 'find') once('find'); else if (t.closest?.('.tool-page')) once({ 'tool-sample': 'studio', 'tool-stones': 'lib', 'tool-room': 'room' }[where()] || 'calc'); else if (t.closest?.('#form')) reach(2); }, true);
    const c = D.querySelector('#contact'); if (c && W.IntersectionObserver) new IntersectionObserver((x, o) => { if (x.some(i => i.isIntersecting) && !D.hidden) { reach(1); o.disconnect(); } }, { rootMargin: '-30% 0px' }).observe(c);
    if (navigator.share) { const go = navigator.share; try { navigator.share = function (d) { return go.call(navigator, d).then(r => { shared('share'); return r; }); }; } catch { } }
    if (RE.copy) { const go = RE.copy; RE.copy = (t, m) => { /@/.test(t) ? did('copy') : shared('copy'); return go(t, m); }; }
    RE.sent = () => reach(3); look(); keep();
  };
  /* the contact form also goes to the dashboard. the email copy is sent as before */
  if (W.RE) W.RE.toDashboard = data => TO ? fetch(TO + 'enquiry', { method: 'POST', body: JSON.stringify(data) }).then(r => r.json()).then(d => { if (d.success !== 'true') throw 0; }) : Promise.reject();
  if (D.prerendering) D.addEventListener('prerenderingchange', start, { once: true }); else start();
  /* the festival looks live in a file of their own. it is called from here because this file is on every page */
  const f = D.createElement('script'); f.src = 'js/festival.js'; D.body.append(f);
  /* and so do the banner and the notifications */
  const n = D.createElement('script'); n.src = 'js/notice.js'; n.dataset.page = me; D.body.append(n);
})();
