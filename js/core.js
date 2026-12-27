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
  const NF = {}, num = (n, d = 0, m = 0) => (NF[d + '.' + m] ||= new Intl.NumberFormat('en-IN', { minimumFractionDigits: m, maximumFractionDigits: d })).format(n), fmt = n => num(Math.round(n));
  Object.assign(RE, { $, $$, reduced, fine, clamp, lerp, smooth, esc, arrow, img, pic, fmt, num });

  RE.logoSVG = () => { const [x, y, w, h] = RE.logo.box.split(' '); return `<svg viewBox="${x} ${y} ${w} ${h}" aria-hidden="true">${RE.logo.letters.map((d, i) => `<path pathLength="1" style="--i:${i}" fill-rule="evenodd" d="${d}"/>`).join('')}</svg>`; };

  /* words slide up from behind a line */
  RE.split = el => { if (el.dataset.done) return; el.dataset.done = 1; const t = el.textContent.trim(); el.setAttribute('aria-label', t); el.innerHTML = t.split(/\s+/).map((w, i) => `<span class="w" aria-hidden="true" style="--i:${i}"><i>${esc(w)}</i></span>`).join(' '); el.classList.add('split'); };

  /* services, handbook pages and calculators also live at an address of their own (data/pages.js), so they can be found
     and shared. on this page the same links open in place */
  RE.path = id => RE.paths?.[id] || RE.also?.[id] || '#' + id;
  /* on the website itself every page that opens over the home page shows its own proper address, with no # in it.
     (the private preview has no address bar, so there it keeps the short form) */
  RE.clean = !!document.querySelector('base[data-home]'); RE.live = /(^|\.)rishiraj\.co\.in$|^localhost$|^127\./.test(location.hostname);
  RE.codeAt = (c, tool = 'sample') => { const id = 'tool-' + tool, k = c ? '-' + c : '', a = c ? '?code=' + c : ''; try { if (RE.clean) history.replaceState({ ...history.state, id: id + k }, '', '/' + RE.paths[id] + a); else if (RE.pageScroll) history.replaceState(history.state, '', location.pathname + (RE.live ? a : location.search + '#' + id + k)); else history.replaceState(history.state, '', '#' + id + k); } catch { } };
  /* what a visitor has seen once stays on the device, so the next visit opens at once, even on a weak signal (sw.js) */
  RE.keepClose = () => { if (!/(^|\.)rishiraj\.co\.in$/.test(location.hostname) && !RE.keepTest || !('serviceWorker' in navigator)) return; addEventListener('load', () => setTimeout(() => navigator.serviceWorker.register('/sw.js').catch(() => { }), 3500)); };
  RE.own = id => /(^|\.)rishiraj\.co\.in$/.test(location.hostname) && !RE.path(id).startsWith('#') ? 'https://rishiraj.co.in/' + RE.path(id) : null;
  RE.link = (id, cls, rest = '', inner = '') => RE.paths?.[id] ? `<a class="${cls}" href="${RE.paths[id]}" draggable="false" data-open="${id}" ${rest}>${inner}</a>` : `<button class="${cls}" type="button" data-open="${id}" ${rest}>${inner}</button>`;

  let io;
  RE.reveal = (root = document, scroller = null) => {
    const els = $$('.rise, .wipe, [data-split]', root); $$('[data-split]', root).forEach(RE.split);
    if (reduced || !('IntersectionObserver' in window)) return els.forEach(e => e.classList.add('in'));
    const ob = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); ob.unobserve(e.target); } }), { root: scroller, rootMargin: '0px 0px -8% 0px', threshold: .01 });
    els.forEach(e => ob.observe(e)); if (!scroller) io = ob; return ob;
  };

  /* call fn(visible) as an element enters and leaves the screen */
  RE.watch = (el, fn, margin = '120px') => new IntersectionObserver(es => es.forEach(e => fn(e.isIntersecting)), { rootMargin: margin }).observe(el);

  /* one place for everything that moves with the scroll. first every part reads where it stands, then every part moves,
     so the browser lays the page out once for a frame and not once for each part. what is far from the screen is left alone */
  const FO = []; let due = 0; const stir = () => { due ||= requestAnimationFrame(() => { due = 0; const L = FO.filter(o => o.on), v = L.map(o => o.read()); L.forEach((o, i) => o.write(v[i])); }); };
  RE.follow = (el, read, write, margin = '300px') => { const o = { on: !el, read, write }; FO.push(o); if (el) RE.watch(el, v => { o.on = v; if (v) stir(); }, margin); else stir(); };
  addEventListener('scroll', stir, { passive: true }); addEventListener('resize', stir);

  RE.toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(RE._tt); RE._tt = setTimeout(() => t.classList.remove('show'), 2800); };
  RE.copy = async (v, what = 'Copied') => { try { await navigator.clipboard.writeText(v); RE.toast(what); } catch { RE.toast(v); } };

  /* true while a page, menu or viewer covers the home page, so nothing behind it keeps drawing */
  RE.covered = () => document.documentElement.classList.contains('locked') && !RE.isClosing?.();
  RE.lock = () => { document.documentElement.classList.add('locked'); RE.lenis?.stop(); };
  RE.unlock = () => { if ($('#sheet').hidden && $('#lightbox').hidden && $('#cinema').hidden && !document.documentElement.classList.contains('menu-open')) { document.documentElement.classList.remove('locked'); RE.lenis?.start(); } };

  /* viewers fade in and out instead of blinking */
  RE.fade = (box, on, done, now) => {
    box._fx?.cancel(); box._fx = null;
    if (on) { box.hidden = false; box.style.pointerEvents = ''; if (!reduced && box.animate) box._fx = box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 340, easing: 'ease-out' }); return done?.(); }
    const end = () => { box.hidden = true; box.style.pointerEvents = ''; done?.(); }; if (reduced || now || !box.animate) return end();
    box.style.pointerEvents = 'none'; const fx = box._fx = box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' }); fx.onfinish = () => { box._fx = null; end(); fx.cancel(); };
  };

  /* keep keyboard focus inside an open layer */
  RE.trap = (box, e) => { if (e.key !== 'Tab') return; const f = $$('a[href], button:not([disabled]), input:not([type=hidden]), select, textarea, [tabindex="0"]', box).filter(x => x.offsetParent !== null); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } };

  RE.scrollTo = (target, o = {}) => { const el = typeof target === 'string' ? $(target) : target; if (el == null) return; const y = typeof el === 'number' ? el : el.getBoundingClientRect().top + scrollY + (o.offset || 0); if (RE.lenis && !reduced) RE.lenis.scrollTo(y, { duration: o.d || 1.5, force: true, lock: false }); else scrollTo(0, y); };

  const place = (el, off = 0) => typeof el === 'number' ? el : el.getBoundingClientRect().top + scrollY + off;
  /* move the page at once, for when something is covering it */
  RE.jump = (target, off) => { const el = typeof target === 'string' ? $(target) : target; if (el == null) return; const y = Math.max(0, place(el, off)); if (RE.lenis) RE.lenis.scrollTo(y, { immediate: true, force: true }); scrollTo(0, y); };
  /* go to a section. near ones glide. far ones would race past ten screens of pictures and 3D, so the
     colour of the section you asked for rises over the page and the section settles into place under it */
  let veil = null;
  RE.travel = (target, off = 0) => {
    const el = typeof target === 'string' ? $(target) : target; if (el == null) return; const y = Math.max(0, place(el, off)), far = Math.abs(y - scrollY), vh = innerHeight, near = Math.min(vh * .22, 170), up = y < scrollY;
    if (reduced) return scrollTo(0, y); if (far < vh * 4.5) return RE.scrollTo(el, { offset: off, d: Math.min(1.7, .9 + far / 6000) });
    const settle = () => { RE.jump(Math.max(0, y + (up ? near : -near))); RE.scrollTo(el, { offset: off, d: 1 }); };
    if (RE._underMenu) return settle(); if (veil) return;
    veil = document.createElement('div'); veil.id = 'veil'; const own = getComputedStyle(typeof el === 'number' ? $('#home') : el).backgroundColor; veil.style.background = own === 'rgba(0, 0, 0, 0)' ? 'var(--basalt)' : own; document.body.append(veil);
    veil.animate([{ transform: `translateY(${up ? -100 : 100}%)` }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.6, 0, .15, 1)', fill: 'both' }).onfinish = () => { settle(); veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 480, delay: 90, easing: 'ease-in-out', fill: 'both' }).onfinish = () => { veil.remove(); veil = null; }; };
  };

  RE.sections = [['home', 'Home'], ['about', 'About'], ['services', 'Services'], ['studio', 'Stone studio'], ['tool-room', 'Room viewer'], ['tool-stones', 'Material library'], ['samples', 'Window samples'], ['massing', 'Explore 3D'], ['blueprint', 'Floor plans'], ['projects', 'Projects'], ['handbook', 'Handbook'], ['control', 'Site control'], ['estimator', 'Planner'], ['tools', 'Site calculators'], ['reviews', 'Reviews'], ['faq', 'FAQ'], ['contact', 'Contact']];

  RE.initCore = () => {
    $$('[data-logo]').forEach(e => { if (!e.firstElementChild) e.innerHTML = RE.logoSVG(); });
    $$('[data-year]').forEach(e => { e.textContent = new Date().getFullYear(); });
    
    if (window.Lenis && !reduced) {
      const l = RE.lenis = new Lenis({ lerp: .11, wheelMultiplier: 1, anchors: false, prevent: n => n.closest?.('#sheet, #menu, #lightbox') });
      gsap.ticker.add(t => l.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    }
    /* header hides on the way down, returns on the way up */
    let last = 0, down = false; const top = $('#top'), wa = $('#wa'); wa.href = `https://wa.me/${RE.site.whatsapp}?text=${encodeURIComponent('Hello Rishiraj Enterprises, I would like to discuss a project.')}`;
    const con = $('#contact'), home = $('#home');
    RE.follow(null, () => [scrollY, home.offsetHeight, con.getBoundingClientRect().top], ([y, h, c]) => { top.classList.toggle('mid', y > innerHeight * .9); if (Math.abs(y - last) > 6) { down = y > last; top.classList.toggle('hide', down && y > innerHeight * .9 && !document.documentElement.classList.contains('menu-open')); last = y; } const off = (down && innerWidth < 800) || y < h - innerHeight * .3 || c < innerHeight * .6; wa.classList.toggle('off', off); $('#dock')?.classList.toggle('off', off); });
    /* current section in the header links */
    const links = $$('.quick a'); links.forEach(a => { const s = $(a.getAttribute('href')); if (s) new IntersectionObserver(e => a.classList.toggle('on', e[0].isIntersecting), { rootMargin: '-45% 0px -50% 0px' }).observe(s); });

    /* links inside the page */
    document.addEventListener('click', e => {
      const o = e.target.closest('[data-open]'); if (o) { if (o.href && (e.metaKey || e.ctrlKey || e.shiftKey)) return; e.preventDefault(); return RE.open(o.dataset.open, o); }
      const a = e.target.closest('a[href^="#"]'); if (!a) return; const id = a.getAttribute('href').slice(1); if (!id) return e.preventDefault();
      if (RE.route(id)) { e.preventDefault(); return RE.open(id, a); }
      const el = document.getElementById(id); if (!el) return; e.preventDefault(); const go = id === 'home' ? 0 : el, menu = document.documentElement.classList.contains('menu-open'); RE.menu(false); if (RE.leaveTo?.(go)) return;
      RE._underMenu = menu; RE.travel(go); RE._underMenu = false;
    });

    initMenu(); dock(); initCursor(); initEggs(); initArrows();
  };

  /* on a phone: call, WhatsApp or write, always one tap away. it steps aside while reading down */
  function dock() { const wa = $('#wa'), tel = $('#menu a[href^="tel:"]'); if (!tel) return; const n = document.createElement('nav'); n.id = 'dock'; n.className = 'off'; n.setAttribute('aria-label', 'Contact us'); n.innerHTML = `<a href="${tel.getAttribute('href')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l1.500 4.500-2.200 1.600a12 12 0 0 0 5.600 5.600l1.600-2.200L20 15v4a1.500 1.500 0 0 1-1.600 1.500C10.500 20 4 13.500 3.500 5.600A1.500 1.500 0 0 1 5 4Z"/></svg>Call</a><a href="${wa.href}" target="_blank" rel="noopener">${wa.querySelector('svg').outerHTML}WhatsApp</a><a class="hot" href="#contact">Get a quote</a>`; wa.after(n); }

  function initMenu() {
    const root = document.documentElement, b = $('#menu-btn'), m = $('#menu');
    const count = { services: RE.services.length, projects: RE.projects.length, handbook: RE.pillars.length, samples: RE.sampleDesigns.length, 'tool-stones': RE.sampleStones.filter(s => !s.hide).length, tools: RE.tools.filter(t => !t.own).length };
    $('.menu-list').innerHTML = RE.sections.map(([id, n]) => `<a href="#${id}">${n}${count[id] ? `<small>${count[id]}</small>` : ''}</a>`).join('');
    $('[data-contacts]').innerHTML = RE.site.phones.map(p => `<li><a href="tel:${p.tel}">${p.show}</a></li>`).join('') + RE.site.emails.map(x => `<li><a href="mailto:${x}">${x}</a></li>`).join('');
    RE.menu = on => { root.classList.toggle('menu-open', on); b.setAttribute('aria-expanded', on); b.firstElementChild.textContent = on ? 'Close' : 'Menu'; if (on) { RE.lock(); m.scrollTop = 0; } else RE.unlock(); };
    b.addEventListener('click', () => RE.menu(!root.classList.contains('menu-open')));
    document.addEventListener('keydown', e => { if (!root.classList.contains('menu-open')) return; if (e.key === 'Escape') { RE.menu(false); b.focus(); } });
    /* search */
    const idx = [...RE.services.map(s => ['service-' + s.id, s.name, 'Service', s.short + ' ' + s.lede + ' ' + s.scope.join(' ')]), ...RE.projects.map(p => ['project-' + p.id, p.name, 'Project', [p.type, p.place, p.line, ...p.packages].join(' ')]), ...RE.materials.map(x => ['material-' + x.id, x.name, 'Material', [x.kind, x.from, x.use, x.line].join(' ')]), ...RE.pillars.map(x => ['pillar-' + x.id, x.name, 'Handbook', x.line + x.lede + JSON.stringify(x.blocks)]), ...RE.capabilities.map(x => ['capability-' + x.id, x.title, 'Engineering', x.line]), ...RE.tools.map(x => ['tool-' + x.id, x.name, 'Tool', x.short + ' ' + x.key]), ...RE.sampleStones.filter(x => !x.hide).map(x => ['tool-stones-' + x.id, x.name, RE.stoneFamilies.find(f => f[0] === x.fam)[1].split(',')[0], [x.line, x.from, x.fam === 'mota' ? 'motto mota' : ''].join(' ')]), ...RE.sampleDesigns.map(x => ['tool-sample-' + x.id, x.name, x.id, x.line + ' ' + x.id + ' window door frame patti']), ['all-projects', 'The project record', 'Projects', RE.record.flatMap(g => g.rows.map(r => r.n + ' ' + r.at + ' ' + (r.by || ''))).join(' ')], ['about-us', 'Our story', 'Company', 'history leadership vision mission values team directors strengths']];
    const out = $('.find-out'); $('#find').addEventListener('input', e => { const q = e.target.value.trim().toLowerCase(); if (q.length < 2) return out.replaceChildren(); const hit = idx.map(r => [r, r[1].toLowerCase().includes(q) ? 2 : r[3].toLowerCase().includes(q) ? 1 : 0]).filter(r => r[1]).sort((a, b) => b[1] - a[1]).slice(0, 6); out.innerHTML = hit.length ? hit.map(([r]) => `<a href="#${r[0]}">${esc(r[1])}<span>${r[2]}</span></a>`).join('') : '<p>Nothing matches yet. Try stone, hotel, seismic or teak.</p>'; });
  }

  function initCursor() {
    if (!fine || reduced) return; const c = $('#cur'), i = c.firstElementChild, x = gsap.quickTo(c, 'x', { duration: .35, ease: 'power3' }), y = gsap.quickTo(c, 'y', { duration: .35, ease: 'power3' });
    const name = e => { const t = e.target.closest?.('[data-cursor]'); if (t) i.textContent = t.dataset.cursor; c.classList.toggle('on', !!t); };
    addEventListener('pointermove', e => { x(e.clientX); y(e.clientY); name(e); }, { passive: true });
    /* the page can move under a still mouse, and a press can open something over it. the label must not be left behind */
    addEventListener('pointerover', name, { passive: true }); addEventListener('click', () => c.classList.remove('on'), true);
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
