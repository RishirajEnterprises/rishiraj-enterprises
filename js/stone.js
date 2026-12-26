/* Stone studio: polish a slab, compose a floor, browse the material library */
(() => {
  'use strict';
  const { $, $$, clamp, esc, img, reduced, fmt } = RE;
  const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });

  /* ---- polishing ------------------------------------------------------- */
  function polish() {
    const st = $('.polish-stage'), c = $('#polish'), x = c.getContext('2d'), pad = $('.polish-pad'), say = $('#polish-say'), G = [60, 120, 220, 400, 800, 1500, 3000];
    $('.grits').innerHTML = G.map(g => `<li>${g}</li>`).join(''); const lis = $$('.grits li'), CX = 28, CY = 18; let raw, grid = new Float32Array(CX * CY), W, H, d, auto = 0, last = null, demo = false, lvl = -1;
    const cover = () => { W = c.clientWidth; H = c.clientHeight; d = Math.min(devicePixelRatio, 1.4); c.width = W * d; c.height = H * d; x.globalCompositeOperation = 'source-over'; if (raw) { const s = Math.max(c.width / raw.width, c.height / raw.height); x.drawImage(raw, (c.width - raw.width * s) / 2, (c.height - raw.height * s) / 2, raw.width * s, raw.height * s); } grid.fill(0); tell(); };
    const words = ['Rough sawn', 'Lines gone', 'Honed', 'Satin', 'Semi-polished', 'Polished', 'Mirror finish. You can see the windows in it.'];
    function tell() { let s = 0; for (const v of grid) s += Math.min(1, v); const p = s / grid.length, l = Math.min(6, Math.floor(p * 7.4)); if (l !== lvl) { lvl = l; lis.forEach((e, i) => e.classList.toggle('on', i <= l && p > .004)); say.textContent = words[l]; } return p; }
    const R = () => Math.max(74, Math.min(W, H) * .15);
    function rub(a, b, k = .34) {
      const r = R(), n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (r * .22))); x.globalCompositeOperation = 'destination-out';
      for (let i = 1; i <= n; i++) { const X = a[0] + (b[0] - a[0]) * i / n, Y = a[1] + (b[1] - a[1]) * i / n, g = x.createRadialGradient(X * d, Y * d, r * d * .15, X * d, Y * d, r * d); g.addColorStop(0, `rgba(0,0,0,${k})`); g.addColorStop(.7, `rgba(0,0,0,${k * .6})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(X * d, Y * d, r * d, 0, 7); x.fill();
        for (let gy = 0; gy < CY; gy++) for (let gx = 0; gx < CX; gx++) { const D = Math.hypot((gx + .5) / CX * W - X, (gy + .5) / CY * H - Y); if (D < r * .92) grid[gy * CX + gx] += k * (1 - D / r) * 1.15; } }
      tell();
    }
    const at = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, place = p => { pad.style.transform = `translate(${p[0]}px,${p[1]}px)`; pad.style.width = pad.style.height = R() * 1.5 + 'px'; pad.style.margin = `${-R() * .75}px`; };
    c.addEventListener('pointerdown', e => { stop(); last = at(e); place(last); pad.classList.add('on'); c.setPointerCapture?.(e.pointerId); rub(last, last); });
    c.addEventListener('pointermove', e => { const p = at(e); if (e.pointerType === 'mouse') { pad.classList.add('on'); place(p); if (last && !auto) rub(last, p, e.buttons ? .34 : .13); last = p; } else if (last) { place(p); rub(last, p); last = p; } });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => c.addEventListener(n, () => { last = null; if (!auto) pad.classList.remove('on'); }));
    function stop() { cancelAnimationFrame(auto); auto = 0; pad.classList.remove('on'); }
    function run(limit) { stop(); pad.classList.add('on'); let t0, pv = null; const f = t => { t0 ??= t; const u = (t - t0) / 1000, q = Math.min(1, u / (limit ? 3.6 : 7)), rows = limit ? 1.6 : 5.6, y = limit ? .3 : q, p = [W * (.5 + .52 * Math.sin(q * rows * Math.PI - (limit ? .6 : 1.57))), H * (limit ? .24 + q * .16 : .04 + y * .94)]; place(p); if (pv) rub(pv, p, .3); pv = p; if (q < 1) auto = requestAnimationFrame(f); else { stop(); if (!limit) { x.globalCompositeOperation = 'destination-out'; let k = 0; const fin = () => { x.fillStyle = 'rgba(0,0,0,.09)'; x.fillRect(0, 0, c.width, c.height); if (++k < 34) auto = requestAnimationFrame(fin); else { x.clearRect(0, 0, c.width, c.height); grid.fill(1); tell(); auto = 0; } }; fin(); } } }; auto = requestAnimationFrame(f); }
    $('#polish-auto').addEventListener('click', () => { if (reduced) { x.clearRect(0, 0, c.width, c.height); grid.fill(1); tell(); } else run(false); }); $('#polish-reset').addEventListener('click', () => { stop(); cover(); });
    let begun = false; RE.watch(st, async v => { if (!v) return stop(); if (!begun) { begun = true; raw = await load(img(innerWidth / innerHeight < .8 ? 'slab_raw_p' : 'slab_raw')) || await load(img('slab_raw')); cover(); hello(); addEventListener('resize', () => { if (Math.abs(c.clientWidth - W) > 2) cover(); }); } }, '600px');
    let near = false; const hello = () => { if (near && raw && !demo && !reduced) { demo = true; setTimeout(() => { if (!last && !auto) run(true); }, 450); } }; new IntersectionObserver(e => { near = e[0].isIntersecting; hello(); }, { threshold: .6 }).observe(st);
  }

  /* ---- floor designer --------------------------------------------------- */
  const sq = (x, y, w, h = w) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const mid = p => [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length];
  const PAT = {
    checker: { n: 'Checker', waste: 10, f(W, H, t, add) { for (let j = 0; j * t < H; j++) for (let i = 0; i * t < W; i++) add(sq(i * t, j * t, t), (i + j) % 2); } },
    herringbone: { n: 'Herringbone', waste: 15, f(W, H, t, add) { const n = 4, u = t / 2.1, R = p => p.map(([x, y]) => [(x - y) * .7071 * u + W / 2, (x + y) * .7071 * u - H * .1]), L = Math.ceil((W + H) / u); for (let k = -L; k < L; k++) for (let m = -L; m < L; m++) { const x = k + m * 2 * n, A = R(sq(x, k, n, 1)), c = mid(A), z = n * u; if (c[0] > -z && c[0] < W + z && c[1] > -z && c[1] < H + z) add(A, 0); const B = R(sq(x + n, k - n + 1, 1, n)), e = mid(B); if (e[0] > -z && e[0] < W + z && e[1] > -z && e[1] < H + z) add(B, 1); } } },
    basket: { n: 'Basket weave', waste: 12, f(W, H, t, add) { const b = t * 1.2, s = b / 3; for (let j = 0; j * b < H; j++) for (let i = 0; i * b < W; i++) for (let k = 0; k < 3; k++) (i + j) % 2 ? add(sq(i * b, j * b + k * s, b, s), 0) : add(sq(i * b + k * s, j * b, s, b), 1); } },
    hex: { n: 'Hexagon', waste: 15, f(W, H, t, add) { const r = t * .58, w = r * Math.sqrt(3); for (let j = -1; j * r * 1.5 < H + r; j++) for (let i = -1; i * w < W + w; i++) { const cx = i * w + (j & 1 ? w / 2 : 0), cy = j * r * 1.5, q = i - ((j - (j & 1)) / 2); add([...Array(6)].map((_, k) => [cx + r * Math.sin(k * Math.PI / 3), cy - r * Math.cos(k * Math.PI / 3)]), (((q - j) % 3) + 3) % 3); } } },
    cube: { n: 'Tumbling block', waste: 18, f(W, H, t, add) { const r = t * .66, w = r * Math.sqrt(3); for (let j = -1; j * r * 1.5 < H + r; j++) for (let i = -1; i * w < W + w; i++) { const cx = i * w + (j & 1 ? w / 2 : 0), cy = j * r * 1.5, v = [...Array(6)].map((_, k) => [cx + r * Math.sin(k * Math.PI / 3), cy - r * Math.cos(k * Math.PI / 3)]), o = [cx, cy]; add([v[5], v[0], v[1], o], 0); add([v[1], v[2], v[3], o], 1); add([v[3], v[4], v[5], o], 2); } } },
    cabochon: { n: 'Cabochon', waste: 12, f(W, H, t, add) { const k = t * .2; for (let j = 0; j * t < H; j++) for (let i = 0; i * t < W; i++) { const x = i * t, y = j * t; add([[x + k, y], [x + t - k, y], [x + t, y + k], [x + t, y + t - k], [x + t - k, y + t], [x + k, y + t], [x, y + t - k], [x, y + k]], 0); } for (let j = 0; j * t < H + t; j++) for (let i = 0; i * t < W + t; i++) add([[i * t, j * t - k], [i * t + k, j * t], [i * t, j * t + k], [i * t - k, j * t]], 1); } },
    inlay: { n: 'Arc inlay', waste: 20, arc: true, f(W, H, t, add) { for (let j = 0; j * t < H; j++) for (let i = 0; i * t < W; i++) add(sq(i * t, j * t, t), 0, (i * 7 + j * 13 + ((i * j) % 5)) % 2); } }
  };
  function floor() {
    const c = $('#floor-c'), x = c.getContext('2d'), stage = $('.floor-stage'), by = Object.fromEntries(RE.materials.map(m => [m.id, m])), S = { pat: 'cabochon', m: ['makrana', 'nero', 'jaisalmer'], t: 450, j: 2 }, tex = {}; let W = 0, H = 0, d = 1, tiles = [], waves = [], seen = false, dirty = true, mx = .5, my = .3;
    const out = $('.tally');
    /* small pattern icons use the same generators */
    $('.pats').innerHTML = Object.entries(PAT).map(([k, p]) => { let s = ''; p.f(60, 60, 22, (pts, col, rot) => { s += `<path d="M${pts.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L')}Z" fill="${['#f8f6f2', '#4a4c50', '#b3a893'][col]}"/>`; if (p.arc) { const [a, b] = pts[0], t = 22, r = t / 2; s += rot ? `<path d="M${a + r} ${b}A${r} ${r} 0 0 1 ${a} ${b + r}M${a + t} ${b + r}A${r} ${r} 0 0 0 ${a + r} ${b + t}" fill="none" stroke="#4a4c50" stroke-width="6"/>` : `<path d="M${a + r} ${b}A${r} ${r} 0 0 0 ${a + t} ${b + r}M${a} ${b + r}A${r} ${r} 0 0 1 ${a + r} ${b + t}" fill="none" stroke="#4a4c50" stroke-width="6"/>`; } }); return `<button type="button" role="radio" data-p="${k}" aria-checked="${k === S.pat}"><svg viewBox="0 0 60 60" aria-hidden="true">${s}</svg>${p.n}</button>`; }).join('');
    const pick = $('.mats-pick'), names = ['Field', 'Accent', 'Third']; const drawPick = () => { const n = /hex|cube/.test(S.pat) ? 3 : 2; pick.innerHTML = names.slice(0, n).map((nm, i) => `<div><label id="ml${i}">${nm}<br><span class="mut">${by[S.m[i]].name}</span></label><div class="sws" role="radiogroup" aria-labelledby="ml${i}">${RE.materials.map(m => `<button type="button" role="radio" data-i="${i}" data-m="${m.id}" aria-checked="${S.m[i] === m.id}" aria-label="${esc(m.name)}" title="${esc(m.name)}" style="background-image:url(${img('sw_' + m.id)})"></button>`).join('')}</div></div>`).join(''); };
    const texture = id => tex[id] ||= load(img('tx_' + id)).then(i => { tex[id].im = i; dirty = true; return i; });
    const mm = () => (W < 520 ? 3400 : 4600) / W; /* millimetres per css pixel */
    function build() { W = stage.clientWidth; H = stage.clientHeight; d = Math.min(devicePixelRatio, 1.6); c.width = W * d; c.height = H * d; tiles = []; const t = S.t / mm(); PAT[S.pat].f(W, H, t, (p, col, rot) => { const m = mid(p); tiles.push({ p, col, rot, x: m[0], y: m[1], r: Math.random(), q: Math.random(), f: 0 }); }); dirty = true; count(); }
    function count() { const L = clamp(+$('#room-l').value || 0, 0, 1000), B = clamp(+$('#room-w').value || 0, 0, 1000), a = L * B, w = PAT[S.pat].waste, k = { herringbone: () => { const u = S.t / 2.1; return u * u * 4; }, basket: () => (S.t * 1.2) ** 2 / 3, hex: () => { const r = S.t * .58; return 2.598 * r * r; }, cube: () => { const r = S.t * .66; return .866 * r * r; }, cabochon: () => S.t * S.t / 2 }[S.pat]?.() ?? S.t * S.t, n = Math.ceil(a * 92903 / k * (1 + w / 100)); out.innerHTML = a ? `<b>${fmt(a)} sq ft</b> needs about <b>${fmt(n)} pieces</b>, or <b>${fmt(a * (1 + w / 100))} sq ft</b> of stone with ${w}% cutting waste.` : 'Enter a room size to get a count.'; $('[for=tile-s] output').textContent = S.t + ' mm'; $('[for=tile-j] output').textContent = S.j + ' mm'; S.sum = `${PAT[S.pat].n} in ${by[S.m[0]].name} and ${by[S.m[1]].name}${/hex|cube/.test(S.pat) ? ' and ' + by[S.m[2]].name : ''}, ${S.t} mm tile, ${S.j} mm joint, ${fmt(a)} sq ft room`; }
    function paint(now) {
      x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#77736c'; x.fillRect(0, 0, c.width, c.height); const pats = S.m.map(id => tex[id]?.im ? x.createPattern(tex[id].im, 'repeat') : null), g = Math.max(.45, S.j / mm() * 1.0) / 2; let live = false;
      waves = waves.filter(w => now - w.t < 3200);
      for (const t of tiles) {
        let sc = 1, flips = t.f; for (const w of waves) { const D = Math.hypot(t.x - w.x, t.y - w.y), a = (now - w.t - D * 1.25) / 520; if (a > 1) { if (!w.done.has(t)) { w.done.add(t); t.f++; flips = t.f; } } else { live = true; if (a > 0) { sc = Math.abs(Math.cos(a * Math.PI)); if (a > .5) flips = t.f + 1; } } }
        const nM = /hex|cube/.test(S.pat) ? 3 : 2, col = PAT[S.pat].arc ? 0 : (t.col + flips) % nM, rot = PAT[S.pat].arc ? (t.rot + flips) % 2 : 0;
        x.save(); x.scale(d, d); x.translate(t.x, t.y); x.scale(Math.max(.02, sc), 1); 
        const fill = (k, path) => { const P = pats[k]; if (P) { const s = W < 520 ? .42 : .5; P.setTransform(new DOMMatrix().translate(t.r * 600, t.q * 600).rotate(t.r > .5 && !/teak|walnut|bamboo|brass|travertine/.test(S.m[k]) ? 180 : (Math.abs(t.p[1][0] - t.p[0][0]) < Math.abs(t.p[2][1] - t.p[1][1]) && /teak|walnut|bamboo/.test(S.m[k]) ? 90 : 0)).scale(s)); x.fillStyle = P; } else x.fillStyle = ['#d9d6cf', '#3a3c40', '#a99c84'][k]; x.fill(path); };
        const path = new Path2D(), sh = p => { const L = Math.hypot(p[0] - t.x, p[1] - t.y) || 1, k = 1 - g * 1.25 / L; return [(p[0] - t.x) * k, (p[1] - t.y) * k]; }; t.p.forEach((p, i) => { const q = sh(p); i ? path.lineTo(q[0], q[1]) : path.moveTo(q[0], q[1]); }); path.closePath(); fill(col, path);
        if (PAT[S.pat].arc) { const h = (t.p[1][0] - t.p[0][0]) / 2, b = h * .3, ring = (cx, cy, a) => { const p = new Path2D(); p.arc(cx, cy, h + b, a, a + Math.PI / 2); p.arc(cx, cy, h - b, a + Math.PI / 2, a, true); p.closePath(); return p; }; x.save(); x.clip(path); if (rot) { fill(1, ring(-h, -h, 0)); fill(1, ring(h, h, Math.PI)); } else { fill(1, ring(h, -h, Math.PI / 2)); fill(1, ring(-h, h, -Math.PI / 2)); } x.restore(); }
        /* each tile leans a fraction, so light catches it differently */
        const l = (t.r - .5) * .13 + (Math.hypot(t.x / W - mx, t.y / H - my) < .55 ? (.55 - Math.hypot(t.x / W - mx, t.y / H - my)) * .34 : 0); x.fillStyle = l > 0 ? `rgba(255,250,240,${l})` : `rgba(0,0,0,${-l})`; x.fill(path); x.restore();
      }
      return live;
    }
    const refresh = () => { S.m.forEach(texture); drawPick(); build(); };
    $('.pats').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.pat = b.dataset.p; $$('.pats button').forEach(q => q.setAttribute('aria-checked', q === b)); refresh(); });
    pick.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const sc = b.parentNode.scrollLeft, i = +b.dataset.i; S.m[i] = b.dataset.m; texture(b.dataset.m); drawPick(); $$('.sws', pick)[i].scrollLeft = sc; dirty = true; count(); });
    $('#tile-s').addEventListener('input', e => { S.t = +e.target.value; build(); }); $('#tile-j').addEventListener('input', e => { S.j = +e.target.value; dirty = true; count(); }); ['#room-l', '#room-w'].forEach(q => $(q).addEventListener('input', count));
    $('#floor-mix').addEventListener('click', () => { const k = Object.keys(PAT), r = a => a[Math.floor(Math.random() * a.length)]; S.pat = r(k.filter(q => q !== S.pat)); const ids = RE.materials.map(m => m.id).sort(() => Math.random() - .5); S.m = ids.slice(0, 3); S.t = 200 + 50 * Math.floor(Math.random() * 10); $('#tile-s').value = S.t; $$('.pats button').forEach(q => q.setAttribute('aria-checked', q.dataset.p === S.pat)); refresh(); wave(W / 2, H / 2); });
    $('#floor-use').addEventListener('click', () => RE.enquire({ service: 'Marble, Granite & Natural Stone', message: 'I designed a floor on your website: ' + S.sum + '.' }));
    /* out and back, so the floor always returns to the stones you chose */
    function wave(a, b) { send(a, b); setTimeout(() => send(a, b), reduced ? 0 : 1150); }
    function send(a, b) { if (reduced) return; waves.push({ x: a, y: b, t: performance.now(), done: new Set() }); if (waves.length > 6) waves.shift(); dirty = true; }
    let dn = null; stage.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY]; }); stage.addEventListener('pointerup', e => { if (dn && Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) < 10) { const r = c.getBoundingClientRect(); wave(e.clientX - r.left, e.clientY - r.top); } }); stage.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); mx = (e.clientX - r.left) / W; my = (e.clientY - r.top) / H; dirty = true; });
    drawPick(); count(); let first = true; RE.watch(stage, v => { seen = v; if (v && first) { first = false; refresh(); } }, '500px'); addEventListener('resize', () => { if (!first && Math.abs(stage.clientWidth - W) > 2) build(); });
    let greeted = false; new IntersectionObserver(e => { if (e[0].isIntersecting && !greeted && !reduced) { greeted = true; setTimeout(() => wave(W * .2, H * .8), 700); } }, { threshold: .5 }).observe(stage);
    gsap.ticker.add(() => { if (seen && dirty && tiles.length && !RE.covered()) dirty = paint(performance.now()); });
  }

  RE.initStone = () => { polish(); floor(); $('.mats-row').innerHTML = RE.materials.map(m => `<button class="mat" type="button" role="listitem" data-open="material-${m.id}" data-cursor="Open"><span class="im"><img src="${img('sw_' + m.id)}" alt="${esc(m.name)}, ${m.kind.toLowerCase()} sample" loading="lazy" width="600" height="600"></span><span><h4>${esc(m.name)}</h4><span>${esc(m.kind)}, ${esc(m.from)}</span></span></button>`).join(''); };
})();
