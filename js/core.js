/* Shared helpers, scrolling, navigation, hash routes. */
window.RE = window.RE || {};
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 12h15m-6-7 7 7-7 7"/></svg>';
  const img = n => `assets/img/${n}.webp`;
  /* full-screen pictures get an upright crop on phones */
  const pic = (n, o = '') => RE.upright.includes(n) ? `<picture><source media="(max-aspect-ratio: 4/5)" srcset="${img(n + '_p')}"><img src="${img(n)}" ${o}></picture>` : `<img src="${img(n)}" ${o}>`;
  const fmt = n => Math.round(n).toLocaleString('en-IN');
  Object.assign(RE, { $, $$, reduced, fine, clamp, lerp, smooth, esc, arrow, img, pic, fmt });

  RE.logoSVG = () => { const [x, y, w, h] = RE.logo.box.split(' '); return `<svg viewBox="${x} ${y} ${w} ${h}" aria-hidden="true">${RE.logo.letters.map((d, i) => `<path pathLength="1" style="--i:${i}" fill-rule="evenodd" d="${d}"/>`).join('')}</svg>`; };

  /* words slide up from behind a line */
  RE.split = el => { if (el.dataset.done) return; el.dataset.done = 1; const t = el.textContent.trim(); el.setAttribute('aria-label', t); el.innerHTML = t.split(/\s+/).map((w, i) => `<span class="w" aria-hidden="true" style="--i:${i}"><i>${esc(w)}</i></span>`).join(' '); el.classList.add('split'); };

  let io;
  RE.reveal = (root = document, scroller = null) => {
    const els = $$('.rise, .wipe, [data-split]', root); $$('[data-split]', root).forEach(RE.split);
    if (reduced || !('IntersectionObserver' in window)) return els.forEach(e => e.classList.add('in'));
    const ob = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); ob.unobserve(e.target); } }), { root: scroller, rootMargin: '0px 0px -8% 0px', threshold: .01 });
    els.forEach(e => ob.observe(e)); if (!scroller) io = ob; return ob;
  };

  /* call fn(visible) as an element enters and leaves the screen */
  RE.watch = (el, fn, margin = '120px') => new IntersectionObserver(es => es.forEach(e => fn(e.isIntersecting)), { rootMargin: margin }).observe(el);

  RE.toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(RE._tt); RE._tt = setTimeout(() => t.classList.remove('show'), 2800); };
  RE.copy = async (v, what = 'Copied') => { try { await navigator.clipboard.writeText(v); RE.toast(what); } catch { RE.toast(v); } };

  /* true while a page, menu or viewer covers the home page, so nothing behind it keeps drawing */
  RE.covered = () => document.documentElement.classList.contains('locked');
  RE.lock = () => { document.documentElement.classList.add('locked'); RE.lenis?.stop(); };
  RE.unlock = () => { if ($('#sheet').hidden && $('#lightbox').hidden && $('#cinema').hidden && !document.documentElement.classList.contains('menu-open')) { document.documentElement.classList.remove('locked'); RE.lenis?.start(); } };

  /* keep keyboard focus inside an open layer */
  RE.trap = (box, e) => { if (e.key !== 'Tab') return; const f = $$('a[href], button:not([disabled]), input:not([type=hidden]), select, textarea, [tabindex="0"]', box).filter(x => x.offsetParent !== null); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } };

  RE.scrollTo = (target, o = {}) => { const el = typeof target === 'string' ? $(target) : target; if (el == null) return; const y = typeof el === 'number' ? el : el.getBoundingClientRect().top + scrollY + (o.offset || 0); if (RE.lenis && !reduced) RE.lenis.scrollTo(y, { duration: o.d || 1.5, force: true, lock: false }); else scrollTo(0, y); };

  RE.sections = [['home', 'Home'], ['about', 'About'], ['services', 'Services'], ['studio', 'Stone studio'], ['samples', 'Window samples'], ['massing', 'Explore 3D'], ['blueprint', 'Floor plans'], ['projects', 'Projects'], ['handbook', 'Handbook'], ['control', 'Site control'], ['estimator', 'Planner'], ['tools', 'Site calculators'], ['reviews', 'Reviews'], ['faq', 'FAQ'], ['contact', 'Contact']];

  RE.initCore = () => {
    $$('[data-logo]').forEach(e => { e.innerHTML = RE.logoSVG(); });
    $$('[data-year]').forEach(e => { e.textContent = new Date().getFullYear(); });
    
    if (window.Lenis && !reduced) {
      const l = RE.lenis = new Lenis({ lerp: .11, wheelMultiplier: 1, anchors: false, prevent: n => n.closest?.('#sheet, #menu, #lightbox') });
      gsap.ticker.add(t => l.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    }
    /* header hides on the way down, returns on the way up */
    let last = 0, down = false; const top = $('#top'), wa = $('#wa'); wa.href = `https://wa.me/${RE.site.whatsapp}?text=${encodeURIComponent('Hello Rishiraj Enterprises, I would like to discuss a project.')}`;
    const con = $('#contact'), home = $('#home');
    addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - last) > 6) { down = y > last; top.classList.toggle('hide', down && y > innerHeight * .9 && !document.documentElement.classList.contains('menu-open')); last = y; } wa.classList.toggle('off', (down && innerWidth < 800) || y < home.offsetHeight - innerHeight * .3 || con.getBoundingClientRect().top < innerHeight * .6); }, { passive: true });
    /* current section in the header links */
    const links = $$('.quick a'); links.forEach(a => { const s = $(a.getAttribute('href')); if (s) new IntersectionObserver(e => a.classList.toggle('on', e[0].isIntersecting), { rootMargin: '-45% 0px -50% 0px' }).observe(s); });

    /* links inside the page */
    document.addEventListener('click', e => {
      const o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); return RE.open(o.dataset.open, o); }
      const a = e.target.closest('a[href^="#"]'); if (!a) return; const id = a.getAttribute('href').slice(1); if (!id) return e.preventDefault();
      if (RE.route(id)) { e.preventDefault(); return RE.open(id, a); }
      const el = document.getElementById(id); if (!el) return; e.preventDefault(); RE.menu(false); if (!$('#sheet').hidden) { RE.closeSheet(true); }
      requestAnimationFrame(() => RE.scrollTo(id === 'home' ? 0 : el, { d: Math.min(2.2, 1 + Math.abs(el.getBoundingClientRect().top) / 9000) }));
    });

    initMenu(); initCursor(); initEggs(); initArrows();
  };

  function initMenu() {
    const root = document.documentElement, b = $('#menu-btn'), m = $('#menu');
    const count = { services: RE.services.length, projects: RE.projects.length, handbook: RE.pillars.length, samples: RE.sampleDesigns.length, tools: RE.tools.length - 1 };
    $('.menu-list').innerHTML = RE.sections.map(([id, n]) => `<a href="#${id}">${n}${count[id] ? `<small>${count[id]}</small>` : ''}</a>`).join('');
    $('[data-contacts]').innerHTML = RE.site.phones.map(p => `<li><a href="tel:${p.tel}">${p.show}</a></li>`).join('') + RE.site.emails.map(x => `<li><a href="mailto:${x}">${x}</a></li>`).join('');
    RE.menu = on => { root.classList.toggle('menu-open', on); b.setAttribute('aria-expanded', on); b.firstElementChild.textContent = on ? 'Close' : 'Menu'; if (on) { RE.lock(); m.scrollTop = 0; } else RE.unlock(); };
    b.addEventListener('click', () => RE.menu(!root.classList.contains('menu-open')));
    document.addEventListener('keydown', e => { if (!root.classList.contains('menu-open')) return; if (e.key === 'Escape') { RE.menu(false); b.focus(); } });
    /* search */
    const idx = [...RE.services.map(s => ['service-' + s.id, s.name, 'Service', s.short + ' ' + s.lede + ' ' + s.scope.join(' ')]), ...RE.projects.map(p => ['project-' + p.id, p.name, 'Project', [p.type, p.place, p.line, ...p.packages].join(' ')]), ...RE.materials.map(x => ['material-' + x.id, x.name, 'Material', [x.kind, x.from, x.use, x.line].join(' ')]), ...RE.pillars.map(x => ['pillar-' + x.id, x.name, 'Handbook', x.line + x.lede + JSON.stringify(x.blocks)]), ...RE.capabilities.map(x => ['capability-' + x.id, x.title, 'Engineering', x.line]), ...RE.tools.map(x => ['tool-' + x.id, x.name, 'Tool', x.short + ' ' + x.key]), ...RE.sampleDesigns.map(x => ['tool-sample-' + x.id, x.name, x.id, x.line + ' ' + x.id + ' window door frame patti']), ['about-us', 'Our story', 'Company', 'history leadership vision mission values team directors']];
    const out = $('.find-out'); $('#find').addEventListener('input', e => { const q = e.target.value.trim().toLowerCase(); if (q.length < 2) return out.replaceChildren(); const hit = idx.map(r => [r, r[1].toLowerCase().includes(q) ? 2 : r[3].toLowerCase().includes(q) ? 1 : 0]).filter(r => r[1]).sort((a, b) => b[1] - a[1]).slice(0, 6); out.innerHTML = hit.length ? hit.map(([r]) => `<a href="#${r[0]}">${esc(r[1])}<span>${r[2]}</span></a>`).join('') : '<p>Nothing matches yet. Try stone, hotel, seismic or teak.</p>'; });
  }

  function initCursor() {
    if (!fine || reduced) return; const c = $('#cur'), i = c.firstElementChild, x = gsap.quickTo(c, 'x', { duration: .35, ease: 'power3' }), y = gsap.quickTo(c, 'y', { duration: .35, ease: 'power3' });
    addEventListener('pointermove', e => { x(e.clientX); y(e.clientY); const t = e.target.closest?.('[data-cursor]'); if (t) i.textContent = t.dataset.cursor; c.classList.toggle('on', !!t); }, { passive: true });
  }

  function initArrows() { document.addEventListener('click', e => { const b = e.target.closest('.arrows .round'); if (!b) return; const row = document.getElementById(b.parentNode.dataset.for) || b.closest('#lightbox')?.querySelector('.lb-row'); if (!row) return; const dir = b === b.parentNode.firstElementChild ? -1 : 1, w = row.firstElementChild.getBoundingClientRect().width; row.scrollBy({ left: dir * (w + 14), behavior: reduced ? 'auto' : 'smooth' }); });
    document.addEventListener('keydown', e => { const r = e.target.closest?.('.rev-row, .mats-row'); if (r && /Arrow(Left|Right)/.test(e.key)) { e.preventDefault(); r.scrollBy({ left: (e.key === 'ArrowLeft' ? -1 : 1) * 320, behavior: 'smooth' }); } }); }

  function initEggs() {
    const seq = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']; let buf = [], taps = [];
    const flip = m => { const on = document.documentElement.classList.toggle('bp'); RE.toast(on ? m : 'Blueprint mode off'); };
    document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return; buf = [...buf, e.key.length === 1 ? e.key.toLowerCase() : e.key].slice(-10); if (buf.join() === seq.join()) { flip('You found it: blueprint mode'); buf = []; } });
    $('.mark').addEventListener('click', () => { const n = Date.now(); taps = [...taps.filter(t => n - t < 900), n]; if (taps.length > 2) { flip('Blueprint mode on'); taps = []; } });
  }
})();
