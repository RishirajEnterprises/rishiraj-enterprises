/* The stand-alone pages (services/…, tools/…, handbook/…): menu, header, questions,
   picture viewer, and the calculator where the page has one. The home page does not use this file. */
(() => {
  'use strict';
  const d = document, root = d.documentElement, $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, R = window.RE;

  if (/(^|\.)rishiraj\.co\.in$/.test(location.hostname) && 'serviceWorker' in navigator) addEventListener('load', () => setTimeout(() => navigator.serviceWorker.register('/sw.js').catch(() => { }), 3500));
  const year = new Date().getFullYear(); $$('[data-year]').forEach(e => { e.textContent = year; }); $$('[data-since]').forEach(e => { e.textContent = year - 1985; });

  /* a page refreshed after it was opened from the home page shares its history with the home page.
     going back then only changes the address, so the right page is fetched for it */
  const mine = location.pathname; addEventListener('popstate', () => { if (location.pathname !== mine) location.reload(); });

  /* these pages melt into one another. the home page has an opening of its own, so the change to it is left plain */
  addEventListener('pageswap', e => { const v = e.viewTransition; if (!v) return; [v.ready, v.finished, v.updateCallbackDone].forEach(q => q?.catch(() => {})); const to = e.activation?.entry?.url; if (!to || new URL(to).pathname.replace(/index\.html$/, '') === new URL('./', document.baseURI).pathname) v.skipTransition(); });

  /* header leaves on the way down and returns on the way up */
  let last = 0; const top = $('#top'), prog = $('.pg-prog'); addEventListener('scroll', () => { const y = scrollY; top.classList.toggle('mid', y > 60); if (Math.abs(y - last) > 6) { top.classList.toggle('hide', y > last && y > 60 && !root.classList.contains('menu-open')); last = y; } const m = root.scrollHeight - innerHeight; prog?.style.setProperty('--p', m > 0 ? y / m : 0); }, { passive: true });

  /* menu */
  const b = $('#menu-btn'), m = $('#menu'), menu = on => { root.classList.toggle('menu-open', on); root.classList.toggle('locked', on); b.setAttribute('aria-expanded', on); b.firstElementChild.textContent = on ? 'Close' : 'Menu'; if (on) m.scrollTop = 0; };
  b.addEventListener('click', () => menu(!root.classList.contains('menu-open'))); addEventListener('pageshow', () => menu(false));

  /* picture viewer */
  const box = $('#lightbox'); let was = null; const fade = (on, done) => { if (on) { box.hidden = false; if (!still) box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 340, easing: 'ease-out' }); return; } if (still) { box.hidden = true; return done?.(); } const f = box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }); f.onfinish = () => { box.hidden = true; f.cancel(); done?.(); }; };
  const shut = () => { fade(false, () => { box.replaceChildren(); root.classList.remove('locked'); }); was?.focus({ preventScroll: true }); };
  const look = t => { was = t; const l = t.dataset.lb.split(','), arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 12h15m-6-7 7 7-7 7"/></svg>'; root.classList.add('locked'); fade(true); box.innerHTML = `<button class="sh-x" type="button">Close<b></b></button><div class="lb-row">${l.map((g, i) => `<figure><img src="assets/img/${g}.webp" alt="Image ${i + 1} of ${l.length}"></figure>`).join('')}</div><div class="arrows"><button class="round" type="button" data-step="-1" aria-label="Previous image" style="transform:scaleX(-1)">${arrow}</button><button class="round" type="button" data-step="1" aria-label="Next image">${arrow}</button></div>`; const c = t.closest('.photos')?.querySelectorAll('figcaption') || []; box.querySelectorAll('figure').forEach((f, i) => { if (!c[i]) return; const x = document.createElement('figcaption'); x.textContent = f.firstElementChild.alt = c[i].textContent; f.append(x); }); $('.lb-row', box).scrollLeft = innerWidth * t.dataset.i; $('.sh-x', box).focus(); };

  /* questions: open one, fold the others, and keep the tapped one where it is */
  const ask = q => { const a = q.parentNode, on = !a.classList.contains('open'), y0 = q.getBoundingClientRect().top, t0 = performance.now(); $$('.acc.open', a.parentNode).forEach(x => { if (x !== a) { x.classList.remove('open'); x.firstElementChild.setAttribute('aria-expanded', false); $('p', x).inert = true; } }); a.classList.toggle('open', on); q.setAttribute('aria-expanded', on); $('p', a).inert = !on; let go = true; addEventListener('touchmove', () => { go = false; }, { once: true, passive: true }); addEventListener('wheel', () => { go = false; }, { once: true, passive: true }); const f = () => { const v = q.getBoundingClientRect().top - y0; if (go && Math.abs(v) > .5) scrollBy(0, v); if (go && performance.now() - t0 < 700) requestAnimationFrame(f); }; requestAnimationFrame(f); };

  d.addEventListener('click', e => {
    const q = e.target.closest('.acc > button'); if (q) return ask(q);
    const l = e.target.closest('[data-lb]'); if (l) return look(l);
    const s = e.target.closest('[data-step]'); if (s && !box.hidden) return $('.lb-row', box).scrollBy({ left: +s.dataset.step * innerWidth, behavior: still ? 'auto' : 'smooth' });
    if (!box.hidden && e.target.closest('#lightbox .sh-x') && was) return shut();
    /* Start a project: the form on the home page opens with this page already written in */
    const a = e.target.closest('[data-ask]'); if (a) { try { sessionStorage.setItem('re-ask', JSON.stringify({ service: a.dataset.ask, message: a.dataset.msg || '' })); } catch { } if (!a.href) location.href = './#contact'; return; }
    const o = e.target.closest('button[data-open]'); if (o) location.href = R?.path ? R.path(o.dataset.open) : './#' + o.dataset.open;
  });
  d.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!box.hidden && was) shut(); else if (root.classList.contains('menu-open')) { menu(false); b.focus(); } });
  /* WhatsApp button: after the first screen, out of the way while reading down on a phone, and never over a calculator's answer */
  const wa = $('#wa'), tel = $('#menu a[href^="tel:"]'); if ($('[data-tool]')) wa.remove(); else { const n = d.createElement('nav'); if (tel) { n.id = 'dock'; n.className = 'off'; n.setAttribute('aria-label', 'Contact us'); n.innerHTML = `<a href="${tel.getAttribute('href')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l1.500 4.500-2.200 1.600a12 12 0 0 0 5.600 5.600l1.600-2.200L20 15v4a1.500 1.500 0 0 1-1.600 1.500C10.500 20 4 13.500 3.500 5.600A1.500 1.500 0 0 1 5 4Z"/></svg>Call</a><a href="${wa.href}" target="_blank" rel="noopener">${wa.querySelector('svg').outerHTML}WhatsApp</a><a class="hot" href="./#contact">Get a quote</a>`; wa.after(n); } let y0 = 0, down = true; const see = () => { const y = scrollY; if (Math.abs(y - y0) > 6) { down = y > y0; y0 = y; } const off = y < innerHeight * .6 || (down && innerWidth < 800); wa.classList.toggle('off', off); n.classList.toggle('off', off); }; addEventListener('scroll', see, { passive: true }); see(); }

  /* calculator pages: the figures on the page become live */
  const t = $('[data-tool]'); if (!t || !R?.toolPage) return;
  R.lock = () => root.classList.add('locked'); R.unlock = () => root.classList.remove('locked');
  R.pageScroll = { get scrollTop() { return scrollY; }, scrollTo: o => window.scrollTo(o), addEventListener: (...a) => addEventListener(...a), removeEventListener: (...a) => removeEventListener(...a) };
  const arg = /^#tool-(?:sample|room|stones)[-/]([A-Za-z0-9-]+)$/.exec(location.hash)?.[1] || /[?&]code=([A-Za-z0-9-]+)/.exec(location.search)?.[1], p = R.toolPage[t.dataset.tool](arg), crumbs = $('.crumbs', t), more = $('.tl-more', t), extra = $('[data-extra]', t); t.innerHTML = p.h; if (crumbs) $('.tl-head .wrap', t)?.prepend(crumbs); if (more) { $('.tl-more', t)?.replaceWith(more); if (extra) more.closest('section').before(extra); } p.init?.(t);
})();
