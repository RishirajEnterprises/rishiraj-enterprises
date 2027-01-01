/* Dresses the website for a festival: an accent colour, a garland under the header, a short opening and a greeting.
   The dashboard (Festivals) decides which one shows and when. With none showing, or no answer, the page stays as it always is.
   To look at one without switching it on, add ?festival=diwali to the address (newyear, holi, diwali, christmas). */
(() => {
  'use strict';
  const FROM = 'https://bllwojntymcasmedycgw.supabase.co/functions/v1/api/', W = window, D = document, root = D.documentElement;
  const NAMES = { newyear: 'Happy New Year', holi: 'Happy Holi', diwali: 'Happy Diwali', christmas: 'Merry Christmas' }, look = /[?&]festival=(\w+)/.exec(location.search)?.[1], trying = Object.hasOwn(NAMES, look || '') ? look : '';
  /* the website is rebuilt in a browser steered by a program. a festival must never end up inside the saved pages */
  if (navigator.webdriver && !trying) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, box = k => { try { return W[k]; } catch { return null; } }, L = box('localStorage'), S = box('sessionStorage');
  const read = (s, k) => { try { return JSON.parse(s.getItem(k)); } catch { return null; } }, keep = (s, k, v) => { try { s.setItem(k, JSON.stringify(v)); } catch { } };
  const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format();

  /* hot: the accent, ink on top of it is always #17120e. deep: the same colour for words on the light ground */
  const LOOK = {
    newyear: { hot: '#f5c04a', soft: '#f8cf70', deep: '#7c5600', lit: '#ffd777', wire: '#d9a93a', set: ['#ffd777', '#fff1cc', '#ff9a4a', '#a9d3f7'] },
    holi: { hot: '#ff5fa8', soft: '#ff7db8', deep: '#b0155f', lit: '#ff8cc2', wire: '', set: ['#ff3d93', '#ffc21f', '#16b8c9', '#7ccb3a', '#9a5bea'] },
    diwali: { hot: '#ffa51f', soft: '#ffb64a', deep: '#964700', lit: '#ffb84d', wire: '#5d7a2c', set: ['#ffc45c', '#ff8f1f', '#ffe3a1'] },
    christmas: { hot: '#ff6257', soft: '#ff7c72', deep: '#a8191d', lit: '#ff9a90', wire: '#2f6b45', set: ['#ffffff', '#e8f2fb'] }
  };
  const CSS = `
html.fest:not(.bp) { --orange: var(--fest); } html.fest:not(.bp) .mark { color: #ff6a06; } html.fest-holi:not(.bp) #top .mark { color: #fff; }
html.fest.menu-open:not(.bp) #top .mark { color: #17120e; } html.menu-open .fest-hi { visibility: hidden; }
html.fest:not(.bp) .g-marble { --hot: var(--fest-deep); } html.fest:not(.bp) .g-blue { --hot: var(--fest-lit); } html.fest:not(.bp) .g-orange { --panel: var(--fest-soft); }
.fest-top { position: absolute; left: 0; top: 0; width: 100%; height: 210px; overflow: hidden; pointer-events: none; z-index: 53; } .fest-top svg, .fest-top canvas { display: block; position: absolute; left: 0; top: 0; max-width: none; background: none; }
.fest-sky { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 53; transition: opacity 1.6s; }
.fest-hi { position: fixed; z-index: 58; right: max(var(--gut), env(safe-area-inset-right, 0px)); bottom: 96px; width: min(400px, calc(100vw - 2 * var(--gut))); display: grid; grid-template-columns: 76px 1fr; gap: 16px; align-items: center; padding: 16px 20px 16px 18px; border-radius: 16px; background: #222428; color: #f1efeb; box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .13), 0 16px 50px rgba(0, 0, 0, .38); }
.fest-hi b { display: block; font: 350 1.5rem/1.1 var(--display); letter-spacing: -.02em; margin: 0 24px 5px 0; } .fest-hi p { font-size: .95rem; line-height: 1.42; color: #bcbdbf; }
.fest-hi button { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; position: absolute; right: 4px; top: 4px; } .fest-hi button svg { width: 16px; height: 16px; } .fest-hi .em { width: 76px; height: 76px; overflow: visible; }
@media (max-width: 799px) { .fest-hi { right: auto; left: 50%; margin-left: calc(min(400px, 100vw - 2 * var(--gut)) / -2); bottom: auto; top: 148px; grid-template-columns: 60px 1fr; gap: 14px; padding-left: 14px; } .fest-hi .em { width: 60px; height: 60px; } .fest-hi.low { top: auto; bottom: calc(88px + env(safe-area-inset-bottom, 0px)); } }
@media (prefers-reduced-motion: no-preference) {
  .fest-first .fest-top { animation: fest-drop 1.1s cubic-bezier(.16, 1, .3, 1) both; } @keyframes fest-drop { from { transform: translateY(-46px); opacity: 0; } }
  .fest-hi { animation: fest-in .7s cubic-bezier(.16, 1, .3, 1) both; } @keyframes fest-in { from { transform: translateY(26px); opacity: 0; } } .fest-hi.off { opacity: 0; transform: translateY(14px); transition: .4s; animation: none; }
  .fest-hi .em [pathLength] { stroke-dasharray: 1; stroke-dashoffset: 1; animation: fest-plot 1.3s .35s cubic-bezier(.76, 0, .24, 1) forwards, fest-ink .6s 1.35s both; } @keyframes fest-plot { to { stroke-dashoffset: 0; } } @keyframes fest-ink { from { fill-opacity: 0; } to { fill-opacity: 1; } }
  .fest-top .sw { transform-box: fill-box; transform-origin: 50% 0; animation: fest-sway 4.6s ease-in-out infinite alternate; } @keyframes fest-sway { from { transform: rotate(-2.4deg); } to { transform: rotate(2.4deg); } }
  .fest-top .tw { animation: fest-tw 2.8s ease-in-out infinite alternate; } @keyframes fest-tw { from { opacity: 1; } to { opacity: .35; } }
  .fest-top .fl { transform-box: fill-box; transform-origin: 50% 100%; animation: fest-fl .9s ease-in-out infinite alternate; } @keyframes fest-fl { from { transform: scale(1) rotate(-2deg); } to { transform: scale(.9, 1.1) rotate(3deg); } }
}
@media print { .fest-top, .fest-sky, .fest-hi { display: none !important; } }`;

  /* the same garland on every page, not a new one each time */
  const dice = (s = 7) => () => (s = s * 16807 % 2147483647) / 2147483647, r1 = v => Math.round(v * 10) / 10;
  const ring = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * Math.PI * 2, i));
  const star = (x, y, R, r, n = 4) => 'M' + ring(n * 2, (a, i) => { const q = i % 2 ? r : R; return `${r1(x + Math.sin(a) * q)} ${r1(y - Math.cos(a) * q)}`; }).join('L') + 'Z';

  /* ---- what hangs under the header ---- */
  const DRAW = {
    /* marigolds and mango leaves, with a clay lamp at the lowest point of each length */
    diwali(w, y, small) {
      const n = Math.max(2, Math.round(w / (small ? 200 : 300))), len = w / n, sag = small ? 20 : 30, gap = small ? 13 : 16, R = small ? 7.5 : 9.5, leaves = [], buds = [], lamps = [];
      for (let k = 0; k < n; k++) {
        const x0 = k * len, m = Math.round(len / gap), at = u => [x0 + u * len, y + sag * 4 * u * (1 - u)];
        for (let i = 0; i <= m; i++) { const [x, q] = at(i / m), c = i % 2 ? ['#ff8a1a', '#e86a00'] : ['#ffc02e', '#f09a0a']; if (i % 4 === 2 && Math.abs(i / m - .5) > .09) leaves.push(`<path d="M${r1(x)} ${r1(q + 3)}c${-R * .8} ${R} ${-R * .6} ${R * 2.6} 0 ${R * 3.5}c${R * .6} ${-R * .9} ${R * .8} ${-R * 2.5} 0 ${-R * 3.5}z" fill="#4d7a2a"/><path d="M${r1(x)} ${r1(q + 5)}v${R * 2.7}" stroke="#a9c76a" stroke-width=".8"/>`); buds.push(`<g fill="${c[0]}"><circle cx="${r1(x)}" cy="${r1(q)}" r="${R * .8}"/>${ring(9, a => `<circle cx="${r1(x + Math.cos(a) * R * .72)}" cy="${r1(q + Math.sin(a) * R * .72)}" r="${r1(R * .36)}"/>`).join('')}</g><circle cx="${r1(x)}" cy="${r1(q)}" r="${r1(R * .46)}" fill="${c[1]}"/>`); }
        const [x, q] = at(.5), t = q + (small ? 24 : 34), s = small ? .78 : 1; lamps.push(`<g class="sw" style="animation-delay:${-k * 1.3}s"><path d="M${r1(x)} ${r1(q)}V${r1(t - 13 * s)}M${r1(x)} ${r1(t - 13 * s)}l${-15 * s} ${14 * s}M${r1(x)} ${r1(t - 13 * s)}l${15 * s} ${14 * s}" stroke="#d9a441" stroke-width="1" fill="none"/><circle cx="${r1(x)}" cy="${r1(t - 4 * s)}" r="${34 * s}" fill="url(#fest-g)"/><g transform="translate(${r1(x)} ${r1(t)}) scale(${s})"><path d="M-17 1Q-15 14 0 14Q15 14 17 1Z" fill="#b5562a"/><path d="M-17 1Q0 6 17 1Q0 -3 -17 1Z" fill="#7d3415"/><path class="fl" d="M0 2C-6 -3 -3 -9 0 -16C3 -9 6 -3 0 2Z" fill="#ffb02e"/><path d="M0 1C-2.600 -2 -1.400 -5 0 -8C1.400 -5 2.600 -2 0 1Z" fill="#fff3c9"/></g></g>`);
      }
      return `<defs><radialGradient id="fest-g"><stop offset="0" stop-color="#ffc766" stop-opacity=".62"/><stop offset="1" stop-color="#ffb02e" stop-opacity="0"/></radialGradient></defs>${leaves.join('')}${lamps.join('')}${buds.join('')}`;
    },
    /* fir twigs on a wire, with lamps that glow slowly in turn */
    christmas(w, y, small) {
      const rnd = dice(11), n = Math.max(2, Math.round(w / (small ? 210 : 330))), len = w / n, sag = small ? 18 : 28, C = ['#ff5a4f', '#ffd27a', '#4fb37a', '#ffd27a'], fir = ['', '', ''], bulbs = []; let c = 0;
      for (let k = 0; k < n; k++) {
        const at = u => [(k + u) * len, y + sag * 4 * u * (1 - u)], m = Math.round(len / 2.6), b = Math.round(len / (small ? 42 : 52));
        for (let i = 0; i < m; i++) { const [x, q] = at(i / m), a = (rnd() - .5) * 2.5 + (i % 2 ? Math.PI / 2 : -Math.PI / 2), l = (small ? 7 : 9) + rnd() * 6; fir[i % 3] += `M${r1(x)} ${r1(q)}l${r1(Math.cos(a) * l + 3)} ${r1(Math.sin(a) * l)}`; }
        for (let i = 0; i < b; i++) { const [x, q] = at((i + .5) / b), f = C[c++ % 4], s = small ? .8 : 1; bulbs.push(`<g class="tw" style="animation-delay:${r1(-rnd() * 5)}s"><circle cx="${r1(x)}" cy="${r1(q + 17 * s)}" r="${22 * s}" fill="${f}" opacity=".2"/><circle cx="${r1(x)}" cy="${r1(q + 17 * s)}" r="${13 * s}" fill="${f}" opacity=".26"/></g><g transform="translate(${r1(x)} ${r1(q)}) scale(${s})"><path d="M-3 4h6v6h-6z" fill="#22302a"/><path d="M0 9C7 11 8 20 0 27C-8 20 -7 11 0 9Z" fill="${f}"/><path d="M-2.500 14q-1.500 3 0 6" stroke="#fff" stroke-opacity=".75" stroke-width="1.400" fill="none" stroke-linecap="round"/></g>`); }
      }
      return fir.map((d, i) => `<path d="${d}" stroke="${['#1f5236', '#2f7049', '#438a5e'][i]}" stroke-width="1.5" stroke-linecap="round" fill="none"/>`).join('') + bulbs.join('');
    },
    /* brass stars and discs on threads of different length, like samples hung up to catch the light */
    newyear(w, y, small) {
      const rnd = dice(23), n = Math.round(w / (small ? 30 : 46)), sag = small ? 12 : 18, out = [`<path d="M0 ${y}Q${w / 2} ${y + sag * 2} ${w} ${y}" stroke="#d9a93a" stroke-width="1.200" fill="none"/>`];
      for (let i = 0; i < n; i++) {
        const u = (i + .5) / n, x = u * w, q = y + sag * 4 * u * (1 - u), t = q + (small ? 10 : 14) + [0, 26, 11, 40, 18, 32][i % 6] * (small ? .62 : 1) + rnd() * 6, R = (small ? 6.5 : 9) + rnd() * 4, k = i % 3;
        out.push(`<g class="sw" style="animation-delay:${r1(-rnd() * 6)}s;animation-duration:${r1(3.6 + rnd() * 2.6)}s"><path d="M${r1(x)} ${r1(q)}V${r1(t)}" stroke="#d9a93a" stroke-width=".9" opacity=".8"/>${k === 0 ? `<path d="${star(x, t + R, R * 1.25, R * .36)}" fill="#ffd777"/>` : k === 1 ? `<circle cx="${r1(x)}" cy="${r1(t + R * .6)}" r="${r1(R * .6)}" fill="#e0aa35"/><path d="M${r1(x)} ${r1(t)}a${r1(R * .6)} ${r1(R * .6)} 0 0 1 0 ${r1(R * 1.2)}z" fill="#fbe2a0"/>` : `<path d="${star(x, t + R, R, R * .42, 8)}" fill="none" stroke="#ffe3a0" stroke-width="1.300" stroke-linejoin="round"/>`}</g>`);
      }
      return out.join('');
    }
  };
  /* Holi has no garland: it has colour thrown at the top of the page. powder is drawn grain by grain */
  function powder(box, w, small) {
    const c = D.createElement('canvas'), d = Math.min(W.devicePixelRatio || 1, 2), g = c.getContext('2d'), rnd = dice(5), C = LOOK.holi.set, H = 210, n = Math.max(5, Math.round(w / (small ? 84 : 150))), bell = () => (rnd() + rnd() + rnd() + rnd() - 2) / 1.15; c.width = w * d; c.height = H * d; c.style.cssText = `width:${w}px;height:${H}px`; g.scale(d, d);
    for (let i = 0; i < n; i++) {
      const x = (i + .5 + (rnd() - .5) * .5) / n * w, y = small ? 44 + rnd() * 26 : 40 + rnd() * 44, R = (small ? 52 : 88) + rnd() * 40, f = C[i % 5]; const G = g.createRadialGradient(x, y, 0, x, y, R); G.addColorStop(0, f + '8c'); G.addColorStop(.45, f + '4a'); G.addColorStop(1, f + '00'); g.fillStyle = G; g.fillRect(x - R, y - R, R * 2, R * 2);
      g.fillStyle = f; for (let k = 0; k < (small ? 420 : 900); k++) { const px = x + bell() * R * 1.15, py = y + bell() * R * .95; g.globalAlpha = .25 + rnd() * .6; g.beginPath(); g.arc(px, py, .35 + rnd() * rnd() * 1.9, 0, 7); g.fill(); } g.globalAlpha = 1;
    } box.append(c);
  }

  /* ---- the sign on the greeting: set out with compasses first, then filled, like everything here ---- */
  const SIGN = {
    diwali: () => `<g fill="none" stroke="#ffb84d" stroke-width="1.400"><circle pathLength="1" cx="50" cy="50" r="47"/>${ring(8, a => `<path pathLength="1" fill="#ff8f1f" transform="rotate(${r1(a * 57.2958)} 50 50)" d="M50 32C40 24 42 12 50 5C58 12 60 24 50 32Z"/>`).join('')}${ring(8, a => `<path pathLength="1" fill="#ffd777" transform="rotate(${r1(a * 57.2958 + 22.5)} 50 50)" d="M50 32C45 27 46 21 50 17C54 21 55 27 50 32Z"/>`).join('')}<circle pathLength="1" cx="50" cy="50" r="15"/><path pathLength="1" fill="#ffe3a1" d="M50 60C41 53 46 46 50 39C54 46 59 53 50 60Z"/></g>`,
    /* an eight-pointed star in two stones, as in an inlaid floor */
    christmas: () => `<g stroke="#ffd7a0" stroke-width="1.300" stroke-linejoin="round" fill="none"><circle pathLength="1" cx="50" cy="50" r="47"/>${ring(8, (a, i) => { const t = `transform="rotate(${i * 45} 50 50)"`, R = i % 2 ? 16 : 5; return `<path pathLength="1" fill="#ff6257" ${t} d="M50 50L50 ${R}L42.300 31.500Z"/><path pathLength="1" fill="#fbf3e6" ${t} d="M50 50L50 ${R}L57.700 31.500Z"/>`; }).join('')}</g>`,
    holi: () => `<g stroke-width="1.400" style="mix-blend-mode:screen">${ring(5, (a, i) => `<circle pathLength="1" cx="${r1(50 + Math.sin(a) * 21)}" cy="${r1(50 - Math.cos(a) * 21)}" r="25" fill="${LOOK.holi.set[i]}" fill-opacity=".8" stroke="${LOOK.holi.set[i]}" style="mix-blend-mode:screen"/>`).join('')}</g>`,
    newyear: () => `<g stroke="#ffd777" stroke-width="1.700" stroke-linecap="round" fill="none">${ring(24, (a, i) => { const R = [47, 32, 40, 30][i % 4], q = 15; return `<path pathLength="1" d="M${r1(50 + Math.sin(a) * q)} ${r1(50 - Math.cos(a) * q)}L${r1(50 + Math.sin(a) * R)} ${r1(50 - Math.cos(a) * R)}"/>`; }).join('')}${ring(6, a => `<circle pathLength="1" cx="${r1(50 + Math.sin(a) * 47)}" cy="${r1(50 - Math.cos(a) * 47)}" r="2" fill="#ff9a4a" stroke="none"/>`).join('')}<path pathLength="1" fill="#fff1cc" stroke="none" d="${star(50, 50, 11, 4)}"/></g>`
  };

  /* ---- the opening: a few seconds, once per visit ---- */
  let sky, bits = [], going = 0, began = 0, feed = null;
  function canvas() { if (sky) return; const c = D.createElement('canvas'); c.className = 'fest-sky'; c.setAttribute('aria-hidden', 'true'); sky = { c, g: c.getContext('2d'), d: Math.min(W.devicePixelRatio || 1, 1.5) }; fit(); D.body.append(c); }
  function fit() { if (!sky) return; sky.w = innerWidth; sky.h = innerHeight; sky.c.width = sky.w * sky.d; sky.c.height = sky.h * sky.d; }
  const any = a => a[Math.random() * a.length | 0], R = (a, b) => a + Math.random() * (b - a);
  const puff = (x, y, n, size, f = any(LOOK.holi.set)) => { bits.push({ k: 'cloud', x, y, r: size * .3, R: size, f, a: 0, l: 1.9 }); for (let i = 0; i < n; i++) { const a = R(0, 6.283), v = R(.2, 1) * size * 2.1; bits.push({ k: 'dust', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - size * .3, r: R(.6, 2.6), f, a: 0, l: R(.9, 2.1) }); } };
  const shot = (x, y, size, C) => { const n = 44, f = any(C), e = any(C); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + R(-.03, .03), v = size * (i % 2 ? 1 : .62) * R(.92, 1.06); bits.push({ k: 'ray', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, f: i % 2 ? f : e, a: 0, l: R(1.5, 2.1) }); } };
  const OPEN = {
    diwali: { s: 13, run: (t, st) => { if (bits.length < 60 && Math.random() < .3) bits.push({ k: 'ember', x: R(0, sky.w), y: sky.h + 8, vx: R(-8, 8), vy: -R(38, 105), r: R(1, 2.7), f: any(LOOK.diwali.set), a: 0, l: R(5, 9), p: R(0, 6) }); } },
    christmas: { s: 17, run: (t, st) => { if (bits.length < Math.min(110, sky.w / 9) && Math.random() < .5) bits.push({ k: 'snow', x: R(-20, sky.w), y: -8, vx: R(-6, 12), vy: R(34, 92), r: R(1, 3.4), f: any(LOOK.christmas.set), a: 0, l: 30, p: R(0, 6) }); } },
    newyear: { s: 8, run: (t, st) => { if (t > (st.n || 0) * .95) { st.n = (st.n || 0) + 1; shot(sky.w * [.72, .3, .86, .52, .16, .68, .4, .82, .24][st.n % 9], sky.h * R(.2, .44), Math.min(sky.w, sky.h) * R(.3, .46), LOOK.newyear.set); } } },
    holi: { s: 3.6, run: (t, st) => { if (t > (st.n || 0) * .42) { st.n = (st.n || 0) + 1; const l = st.n % 2; puff(sky.w * (l ? R(.02, .34) : R(.66, .98)), sky.h * R(.3, .92), 110, Math.min(sky.w, 900) * R(.13, .22), LOOK.holi.set[st.n % 5]); } } }
  };
  function paint(now) {
    if (!sky) { going = 0; return; } const { g, d, w, h } = sky, dt = Math.min(.05, (now - (paint.t || now)) / 1000); paint.t = now; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    if (feed) { const t = (now - began) / 1000; if (t < feed.s) feed.run(t, feed.st); else feed = null; }
    bits = bits.filter(b => (b.a += dt) < b.l && b.y < h + 30); for (const b of bits) {
      const u = b.a / b.l; g.fillStyle = g.strokeStyle = b.f;
      if (b.k === 'cloud') { const q = b.r + (b.R - b.r) * (1 - Math.pow(1 - u, 3)), G = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, q); g.globalAlpha = Math.pow(1 - u, 1.4) * .62; G.addColorStop(0, b.f); G.addColorStop(.5, b.f + '88'); G.addColorStop(1, b.f + '00'); g.fillStyle = G; g.fillRect(b.x - q, b.y - q, q * 2, q * 2); continue; }
      if (b.k === 'ray') { const s = Math.exp(-2.1 * dt), x = b.x, y = b.y; b.vx *= s; b.vy = b.vy * s + 26 * dt; b.x += b.vx * dt; b.y += b.vy * dt; g.globalAlpha = Math.pow(1 - u, 1.3); g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - b.vx * .13, y - b.vy * .13); g.lineTo(b.x, b.y); g.stroke(); continue; }
      if (b.k === 'dust') { const s = Math.exp(-2.6 * dt); b.vx *= s; b.vy = b.vy * s + 40 * dt; g.globalAlpha = (1 - u) * .85; } else { b.vx += Math.sin(b.a * 1.3 + b.p) * 12 * dt; g.globalAlpha = b.k === 'ember' ? Math.sin(Math.PI * u) * (.7 + .3 * Math.sin(b.a * 9 + b.p)) : .86 * Math.min(1, b.a * 3); }
      b.x += b.vx * dt; b.y += b.vy * dt; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill();
    } g.globalAlpha = 1;
    /* nothing runs once the last one has gone */
    if (feed || bits.length) going = requestAnimationFrame(paint); else { going = 0; sky.c.remove(); sky = null; }
  }
  const wake = () => { canvas(); if (!going) { paint.t = 0; going = requestAnimationFrame(paint); } };
  /* on Holi a tap leaves a little colour. not on the drawing boards and forms, where a tap means something */
  const tap = e => { if (e.isPrimary === false || e.target.closest?.('canvas, input, select, textarea, label, video, .fest-hi')) return; wake(); puff(e.clientX, e.clientY, 34, 70); };

  let up = null, wide = 0, timer, style;
  function hang() { const t = D.querySelector('.fest-top'); if (!t || !up) return; const w = D.documentElement.clientWidth, small = w < 800, y = small ? 76 : 84; if (w === wide) return; wide = w; t.textContent = ''; if (up === 'holi') return powder(t, w, small); t.innerHTML = `<svg width="${w}" height="210" viewBox="0 0 ${w} 210" fill="none">${DRAW[up](w, y, small)}</svg>`; }
  function off() { if (!up) return; up = null; wide = 0; feed = null; bits = []; clearTimeout(timer); root.classList.remove('fest', 'fest-holi', 'fest-first'); D.querySelectorAll('.fest-top, .fest-hi').forEach(e => e.remove()); removeEventListener('pointerdown', tap); }
  function greet(x, first) {
    if (!first || !x.title) return; const b = D.createElement('div'); b.className = D.querySelector('.film, .sh-hero') ? 'fest-hi' : 'fest-hi low'; /* without a picture at the top, a phone would have its headline covered */ b.setAttribute('role', 'status'); b.innerHTML = `<svg class="em" viewBox="0 0 100 100" aria-hidden="true">${SIGN[x.id]()}</svg><div><b></b><p></p></div><button type="button" aria-label="Close greeting"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button>`;
    b.querySelector('b').textContent = x.title; b.querySelector('p').textContent = x.text || ''; D.body.append(b);
    const bye = () => { clearTimeout(timer); b.classList.add('off'); setTimeout(() => b.remove(), still ? 0 : 420); }, wait = s => { clearTimeout(timer); timer = setTimeout(bye, s); }; b.querySelector('button').onclick = bye; wait(11000); ['pointerenter', 'focusin'].forEach(e => b.addEventListener(e, () => clearTimeout(timer))); ['pointerleave', 'focusout'].forEach(e => b.addEventListener(e, () => wait(4000)));
  }
  function on(x) {
    off(); const k = LOOK[x.id]; if (!k) return; up = x.id; const first = trying || read(S, 're-fest-seen') !== x.id;
    if (!style) { style = D.createElement('style'); style.textContent = CSS; D.head.append(style); } for (const [n, v] of [['--fest', k.hot], ['--fest-deep', k.deep], ['--fest-lit', k.lit], ['--fest-soft', k.soft]]) root.style.setProperty(n, v); root.classList.add('fest'); root.classList.toggle('fest-holi', x.id === 'holi');
    const t = D.createElement('div'); t.className = 'fest-top'; t.setAttribute('aria-hidden', 'true'); D.body.append(t); hang();
    /* the home page opens with its own drawing. the festival waits until that has finished */
    const load = D.querySelector('#loader'), go = () => { if (up !== x.id) return; if (first) { root.classList.add('fest-first'); greet(x, first); keep(S, 're-fest-seen', x.id); if (!still) { feed = { ...OPEN[x.id], st: {} }; began = performance.now(); wake(); } } if (x.id === 'holi' && !still) addEventListener('pointerdown', tap, { passive: true }); };
    if (!load || load.classList.contains('done')) return go(); new MutationObserver((_, o) => { if (load.classList.contains('done')) { o.disconnect(); setTimeout(go, 500); } }).observe(load, { attributes: true, attributeFilter: ['class'] });
  }
  addEventListener('resize', () => { fit(); hang(); });

  if (trying) { const x = read(L, 're-festival-look'); return on(x?.id === trying ? x : { id: trying, title: NAMES[trying] }); }
  /* what was up on the last page is put up at once, then the dashboard is asked whether that still holds */
  const had = read(L, 're-fest'); if (had?.until >= today()) on(had);
  const ask = () => fetch(FROM + 'festival', { cache: 'no-store' }).then(r => r.ok ? r.json() : Promise.reject()).then(d => { const x = d.show, same = up && x && JSON.stringify(x) === JSON.stringify(read(L, 're-fest')); if (x) keep(L, 're-fest', x); else try { L.removeItem('re-fest'); } catch { } if (same) return; if (x) on(x); else off(); }).catch(() => { });
  if (FROM) D.prerendering ? D.addEventListener('prerenderingchange', ask, { once: true }) : ask();
})();
