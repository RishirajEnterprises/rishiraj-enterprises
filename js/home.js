/* Ribbon, numbers, manifesto weather, about, services rack, clients, reviews, FAQ, footer */
(() => {
  'use strict';
  const { $, $$, clamp, esc, img, fmt, reduced, arrow } = RE;

  /* endless strips that lean into scroll speed */
  let top = 0; addEventListener('scroll', () => { top = scrollY; }, { passive: true });
  function strip(el, dir, speed) { let x = 0, w = 0, seen = false, last = 0; new ResizeObserver(() => { w = el.scrollWidth / 2; }).observe(el); RE.watch(el.parentNode, v => { seen = v; }); if (reduced) return; gsap.ticker.add((t, dt) => { const v = top - last; last = top; if (!seen || !w || RE.covered()) return; x -= (speed * dt * .06 + Math.abs(v) * .22) * dir; if (x <= -w) x += w; if (x > 0) x -= w; el.style.transform = `translate3d(${x}px,0,0)`; }); }

  RE.initHome = () => {
    const rb = $('.ribbon-t'), one = RE.ribbon.map(t => `<span>${esc(t)}</span>`).join(''); rb.innerHTML = one + one; strip(rb, 1, .9);
    const lg = $('.logos'), l1 = RE.clients.map(([n, f, k]) => `<div class="${k}"><img src="assets/logos/${f}.webp" alt="${esc(n)}" loading="lazy"></div>`).join(''); lg.innerHTML = l1 + l1.replace(/alt="[^"]*"/g, 'alt=""'); strip(lg, 1, .7);

    /* numbers: each digit is a reel */
    const G = $('.nums-g'); G.innerHTML = RE.stats.map(s => { const v = fmt(s.n()); return `<div class="num"><strong role="img" aria-label="${v}${s.suffix}">${[...v].map((c, i) => /\d/.test(c) ? `<span class="rl" aria-hidden="true" style="--i:${i}"><i data-d="${c}">${[...Array(10).keys(), ...Array(10).keys()].map(d => `<b>${d}</b>`).join('')}</i></span>` : `<span aria-hidden="true">${c}</span>`).join('')}<span aria-hidden="true">${s.suffix}</span></strong><div><h3 aria-level="2">${s.label}</h3><p>${s.note}</p></div></div>`; }).join('');
    $$('.num', G).forEach(n => { const go = () => $$('i[data-d]', n).forEach(i => { i.style.transform = `translateY(${-(+i.dataset.d + 10) * 5}%)`; }); const ob = new IntersectionObserver(e => { if (e[0].isIntersecting) { go(); ob.disconnect(); } }, { threshold: .35 }); ob.observe(n); });

    manifesto(); rack(); parallax();

    $('.leaders').innerHTML = RE.leaders.map((l, i) => `<button class="leader rise" style="--d:${i}" type="button" data-open="about-us"><span class="pic"><img src="assets/team/${l.img}.webp" width="480" height="480" alt="Portrait of ${esc(l.name)}" loading="lazy"></span><span><h3>${esc(l.name)}</h3><span class="role">${esc(l.role)}</span></span><p class="mut bio">${esc(l.bio)}</p></button>`).join('');

    $('.rev-row').innerHTML = RE.reviews.map(r => `<figure class="review" role="listitem" style="margin:0"><img src="${img(r.img)}" alt="" loading="lazy" width="1120" height="700"><div><blockquote>“${esc(r.q)}”</blockquote><figcaption><strong>${esc(r.who)}</strong><span class="mut">${esc(r.role)}</span></figcaption></div></figure>`).join('');
    $('.faq-l').innerHTML = RE.accordion(RE.faq);
    document.addEventListener('click', e => { const b = e.target.closest('.acc > button'); if (!b) return; const a = b.parentNode, on = !a.classList.contains('open'); if (on && a.parentNode.querySelector('.acc.open')) hold(b); $$('.acc.open', a.parentNode).forEach(x => { x.classList.remove('open'); x.firstElementChild.setAttribute('aria-expanded', false); $('p', x).inert = true; }); a.classList.toggle('open', on); b.setAttribute('aria-expanded', on); $('p', a).inert = !on; });
    footer();
  };
  /* when an answer above folds up, keep the question you tapped under your finger */
  function hold(b) { const box = b.closest('#sheet'), top = b.getBoundingClientRect().top, t0 = performance.now(); let on = true; const off = () => { on = false; ['wheel', 'touchmove', 'keydown'].forEach(n => removeEventListener(n, off)); }; ['wheel', 'touchmove', 'keydown'].forEach(n => addEventListener(n, off, { passive: true })); const f = () => { if (!on) return; const d = b.getBoundingClientRect().top - top; if (Math.abs(d) > .5) { if (box) box.scrollTop += d; else if (RE.lenis) RE.lenis.scrollTo(scrollY + d, { immediate: true, force: true }); else scrollBy(0, d); } performance.now() - t0 < 700 ? requestAnimationFrame(f) : off(); }; requestAnimationFrame(f); }
  RE.accordion = list => list.map(([q, a]) => `<div class="acc"><button type="button" aria-expanded="false">${esc(q)}<i aria-hidden="true"></i></button><div class="acc-b"><p inert>${esc(a)}</p></div></div>`).join('');

  /* monsoon, tremor, then stillness */
  function manifesto() {
    const sec = $('.mani'), p = $('.mani-t'), c = $('#weather'), x = c.getContext('2d'); let k = 0;
    const walk = n => { [...n.childNodes].forEach(t => { if (t.nodeType === 3) { const f = document.createDocumentFragment(); t.textContent.split(/(\s+)/).forEach(w => { if (!w.trim()) return f.append(w); const s = document.createElement('span'); s.textContent = w; s.dataset.i = k++; f.append(s); }); t.replaceWith(f); } else walk(t); }); }; walk(p);
    const sp = $$('span', p), at = w => +$(`[data-w=${w}] span`, p).dataset.i / k, R = at('rain'), Q = at('quake'); let prog = 0, seen = false, W = 0, H = 0; const drops = Array.from({ length: 170 }, () => [Math.random(), Math.random(), .5 + Math.random()]);
    let lit = -1; const up = v => { prog = v; const n = reduced ? k : Math.ceil(prog * (k + 2)); if (n !== lit) { lit = n; sp.forEach((s, i) => s.classList.toggle('lit', i < n)); } }; up(0); RE.follow(sec, () => { const r = sec.getBoundingClientRect(); return clamp((-r.top + innerHeight * .25) / (r.height - innerHeight * .9)); }, up);
    RE.watch(sec, v => { seen = v; }); if (reduced) return;
    gsap.ticker.add((t, dt) => {
      if (RE.covered()) return;
      if (!seen) return; const d = Math.min(devicePixelRatio, 1.5), w = c.clientWidth, h = c.clientHeight; if (W !== w * d) { W = c.width = w * d; H = c.height = h * d; } x.clearRect(0, 0, W, H);
      const rain = RE.smooth(prog, R - .08, R + .05) * (1 - RE.smooth(prog, Q - .04, Q + .1)), quake = RE.smooth(prog, Q - .03, Q + .05) * (1 - RE.smooth(prog, Q + .13, Q + .26));
      if (rain > .01) { x.strokeStyle = `rgba(190,215,240,${.42 * rain})`; x.lineWidth = d; x.beginPath(); drops.forEach(q => { q[1] += dt * .0011 * q[2]; if (q[1] > 1.1) { q[1] = -.1; q[0] = Math.random() * 1.1; } const X = (q[0] - q[1] * .09) * W, Y = q[1] * H, L = 46 * q[2] * d; x.moveTo(X, Y); x.lineTo(X - L * .09, Y + L); }); x.stroke(); }
      /* seismograph */
      const y0 = H * .86; x.strokeStyle = '#ff6a06'; x.lineWidth = 1.6 * d; x.beginPath(); for (let i = 0; i <= 240; i++) { const u = i / 240, env = Math.exp(-Math.pow((u - .62 + (t * .22 % 1) * .24) * 5.5, 2)); const a = (Math.sin(i * 1.7 + t * 31) + Math.sin(i * .83 - t * 47) * .7) * env * quake * H * .075 + Math.sin(i * .11 + t * 1.6) * 1.4 * d; x[i ? 'lineTo' : 'moveTo'](u * W, y0 + a); } x.stroke();
      const s = quake * 7; p.style.transform = s > .05 ? `translate(${Math.sin(t * 61) * s}px, ${Math.cos(t * 53) * s * .5}px)` : '';
    });
  }

  function rack() {
    const r = $('.rack'); r.innerHTML = RE.services.map((s, i) => RE.link('service-' + s.id, 'slab' + (i ? '' : ' act'), 'data-cursor="Open"', `<img src="${img(s.img)}" alt="" loading="lazy" width="1120" height="700"><span class="slab-n" aria-hidden="true">${esc(s.name)}</span><span class="slab-b"><h3>${esc(s.name)}</h3><p>${esc(s.short)}</p><span>Open service</span></span>`)).join('');
    const S = $$('.slab', r), on = e => S.forEach(s => s.classList.toggle('act', s === e)); S.forEach(s => { s.addEventListener('pointerenter', () => on(s)); s.addEventListener('focus', () => on(s)); });
  }

  /* images drift inside their frames */
  function parallax() {
    if (reduced) return; const set = [...$$('[data-par]').map(e => [e, .08, 'scale(1.16) ']), ...(innerWidth <= 900 ? $$('.slab img').map(e => [e, .13, '']) : [])];
    set.forEach(([e, k, z]) => { const b = e.parentNode; RE.follow(b, () => { const r = b.getBoundingClientRect(); return (r.top + r.height / 2 - innerHeight / 2) / innerHeight * r.height * k; }, y => { e.style.transform = `${z}translate3d(0,${y.toFixed(1)}px,0)`; }, '400px'); });
  }

  function footer() {
    const S = RE.site, ic = { instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/>', linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 11v5M8 8v0M12 16v-5m0 2.500c0-1.500 1-2.500 2.500-2.500S17 12 17 13.500V16"/>', facebook: '<path d="M14 9h3V6h-3a3 3 0 0 0-3 3v2H8v3h3v6h3v-6h3l1-3h-4V9z"/>' };
    const soc = Object.entries(S.social).filter(([, u]) => u).map(([k, u]) => `<a class="round" href="${esc(u)}" target="_blank" rel="noopener" aria-label="${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">${ic[k]}</svg></a>`).join('');
    $('.foot-g').innerHTML = `<div><p class="h-s" style="max-width:17em;font-family:var(--display);line-height:1.25">Architecture, interior design, stone, joinery and turnkey construction. Working across India since ${S.since}.</p><div style="display:flex;gap:8px;margin-top:22px">${soc}</div></div>
      <div><h2>Studio</h2><ul>${[['about', 'About'], ['capabilities', 'Capabilities'], ['massing', 'Explore 3D'], ['blueprint', 'Floor plans'], ['projects', 'Projects'], ['estimator', 'Scope planner'], ['reviews', 'Reviews']].map(a => `<li><a href="#${a[0]}">${a[1]}</a></li>`).join('')}<li><a href="${RE.path('all-projects')}" data-open="all-projects">Project record</a></li></ul></div>
      <div><h2>Services</h2><ul>${RE.services.map(s => `<li><a href="${RE.path('service-' + s.id)}" data-open="service-${s.id}">${esc(s.name.split(',')[0].replace(' & Allied Works', ''))}</a></li>`).join('')}</ul></div>
      <div><h2>Contact</h2><ul>${S.emails.map(e => `<li><a href="mailto:${e}">${e}</a></li>`).join('')}${S.phones.map(p => `<li><a href="tel:${p.tel}">${p.show}</a></li>`).join('')}<li><a href="${S.map}" target="_blank" rel="noopener">Guwahati, Assam</a></li></ul></div>`;
  }
})();
