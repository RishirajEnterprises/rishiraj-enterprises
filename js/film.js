/* The opening film: 84 rendered frames scrubbed by scroll, blended so it never steps.
   Frames are packed six to a sheet (three across, two down), 14 sheets per screen shape.
   Frames 0-11 draw the plan (plays once on load); 12-83 build the house. */
(() => {
  'use strict';
  const { $, $$, clamp, lerp, reduced } = RE, N = 84, INTRO = 12;
  const pad = n => String(n).padStart(2, '0');
  const F = RE.film = { sheets: [], pos: 0, target: 0, ready: false };

  F.pick = () => innerWidth / innerHeight < .92 || RE.filmWide === false ? 'p' : 'l';

  /* Sheets arrive as closed packets. The few the scroll is about to need are unpacked away from the main thread and let go
     again once they are well behind, so the film never stops the finger and never fills the memory of a phone.
     A browser that cannot do that draws straight from the picture. */
  const off = typeof createImageBitmap === 'function' && typeof fetch === 'function', roomy = (navigator.deviceMemory || 4) > 3; F.ver = 0; let at = -1, dir = 1;
  /* the smaller kind of picture, where the browser can open it. asked once, answered in a few milliseconds */
  const kind = off ? fetch('data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAHgAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAgAAAAIAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAAJm1kYXQSAAoIGAA2iAhoNCAyEBxHh4Xd0000wsAAAJA1jjc=').then(r => r.blob()).then(createImageBitmap).then(b => { b.close(); return 'avif'; }).catch(() => 'webp') : Promise.resolve('webp');
  const picture = (o, url) => new Promise(r => { const im = new Image(); im.decoding = 'async'; im.onload = () => { o.im = im; F.ver++; r(); }; im.onerror = () => r(); im.src = url; });
  F.load = n => { let o = F.sheets[n]; if (!o) { const url = `assets/film/${F.set}-${pad(n)}.${F.ext}`; o = F.sheets[n] = { url }; const plain = url.replace(/avif$/, 'webp'), take = u => fetch(u).then(r => r.ok ? r.blob() : Promise.reject()).then(b => { o.blob = b; F.ver++; }); o.p = off ? take(url).catch(() => plain === url ? Promise.reject() : take(plain)).catch(() => picture(o, plain)) : picture(o, plain); } return o.p; };
  const unpack = n => { const o = F.sheets[n]; if (!o?.blob || o.im) return; return o.busy ||= createImageBitmap(o.blob).then(b => { o.busy = null; if (F.sheets[n] !== o || at < 0) return b.close(); o.im = b; F.ver++; }, () => { o.blob = null; return picture(o, o.url.replace(/avif$/, 'webp')); }); };
  const pack = n => { const o = F.sheets[n]; if (o?.blob && o.im) { o.im.close(); o.im = null; } };
  const hold = sh => { if (sh !== at) { dir = sh < at ? -1 : 1; at = sh; } const L = [sh, sh + dir, sh - dir]; if (roomy) L.push(sh + 2 * dir); L.forEach(unpack); if (F.sheets[sh]?.im) F.sheets.forEach((o, i) => { if (!L.includes(i)) pack(i); }); };
  /* nothing of the film is near the screen: keep only the packets */
  const by = {}; F.near = (who, v, pos) => { by[who] = v; if (v) hold(Math.floor(pos / 6)); else if (!Object.values(by).some(Boolean)) { F.sheets.forEach((o, i) => pack(i)); at = -1; } };

  F.draw = (ctx, w, h, pos, reach = N) => {
    hold(Math.floor(pos / 6));
    const a = Math.floor(pos), t = pos - a, has = k => k >= 0 && k < N && F.sheets[Math.floor(k / 6)]?.im, near = k => { for (let d = 0; d < reach; d++) { if (has(k - d)) return k - d; if (has(k + d)) return k + d; } return -1; };
    const put = (k, al) => { const im = F.sheets[Math.floor(k / 6)].im, fw = (im.naturalWidth || im.width) / 3, fh = (im.naturalHeight || im.height) / 2, s = Math.max(w / fw, h / fh), sw = w / s, sh = h / s; ctx.globalAlpha = al; ctx.drawImage(im, (k % 3) * fw + (fw - sw) / 2, Math.floor((k % 6) / 3) * fh + (fh - sh) / 2, sw, sh, 0, 0, w, h); };
    const A = near(a), B = near(Math.min(N - 1, a + 1)); if (A < 0) return; put(A, 1); if (t > .02 && B !== A && B >= 0) put(B, t); ctx.globalAlpha = 1;
  };

  /* the size of the picture is noted when it changes. asking for it on every frame would make the browser lay the page out again */
  const SZ = new Map(), eye = new ResizeObserver(L => L.forEach(e => { const d = Math.min(devicePixelRatio || 1, innerWidth < 800 ? 1.6 : 1.5); SZ.set(e.target, [Math.round(Math.round(e.contentRect.width) * d), Math.round(Math.round(e.contentRect.height) * d)]); }));
  F.fit = c => { const z = SZ.get(c); if (!z) { if (z === undefined) { SZ.set(c, null); eye.observe(c); } return null; } const [w, h] = z; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; return true; } return false; };

  F.preload = async onp => {
    F.ext = await kind; F.set = F.pick(); const c0 = reduced ? 13 : Math.max(0, at), order = [...Array(14).keys()].sort((a, b) => Math.abs(a - c0) - Math.abs(b - c0) || b - a), first = order.splice(0, reduced ? 1 : 3); let n = 0; at = c0;
    await Promise.all(first.map(i => F.load(i).then(() => unpack(i)).then(() => onp(++n / first.length)))); F.ready = true;
    (async () => { while (order.length) await Promise.all(order.splice(0, 2).map(F.load)); })();
  };

  F.init = () => {
    const sec = $('#home'), c = $('#film'), ctx = c.getContext('2d', { alpha: false }), head = $('.film-head'), cap = $('.film-cap'), rail = $('.film-rail'), out = $('.datum output'), S = RE.filmStages;
    rail.innerHTML = S.map((s, i) => `<li><button type="button" data-i="${i}"><i></i><span>${s.k}</span></button></li>`).join('');
    const lis = $$('li', rail); let cur = -1, prog = 0, intro = reduced ? INTRO : 0, seen = true, dirty = true, ver = -1;
    const range = () => sec.offsetHeight - innerHeight, read = () => { const r = sec.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
    rail.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const s = S[+b.dataset.i], n = S[+b.dataset.i + 1]?.t ?? 1; RE.scrollTo(sec.offsetTop + range() * (s.t ? Math.min(.995, lerp(s.t, n, .55)) : 0), { d: 1.8 }); });
    /* the scroll hint can also be tapped: it glides to the first stage, or past the film where nothing moves */
    $('.film-go', sec).addEventListener('click', () => RE.scrollTo(sec.offsetTop + (reduced ? sec.offsetHeight : range() * lerp(S[1].t, S[2].t, .55)), { d: 2.4 }));
    if (reduced) { sec.style.height = '100svh'; $('.film-go span span', sec).textContent = ' to see our work'; }
    const update = p => {
      prog = reduced ? 0 : p; F.target = reduced ? N - 1 : INTRO + prog * (N - 1 - INTRO);
      let k = 0; S.forEach((s, i) => { if (prog >= s.t) k = i; const n = S[i + 1]?.t ?? 1; lis[i].style.setProperty('--p', clamp((prog - s.t) / (n - s.t))); });
      const h0 = 1 - RE.smooth(prog, .03, .1); head.style.opacity = h0; head.style.transform = `translateY(${(1 - h0) * -50}px)`; head.style.visibility = h0 < .02 ? 'hidden' : '';
      if (k) { const a = S[k].t, b = S[k + 1]?.t ?? 1.2, q = Math.min(RE.smooth(prog, a, a + .035), 1 - RE.smooth(prog, b - .035, b)); cap.style.opacity = q; cap.style.visibility = q > .01 ? 'visible' : 'hidden'; cap.style.transform = `translateY(${(1 - q) * 30}px)`; cap.style.pointerEvents = q > .6 && k === S.length - 1 ? 'auto' : ''; } else { cap.style.opacity = 0; cap.style.visibility = 'hidden'; }
      if (k !== cur) { cur = k; lis.forEach((l, i) => l.classList.toggle('on', i === k)); if (k) { cap.firstElementChild.textContent = S[k].h; cap.children[1].textContent = S[k].p; cap.lastElementChild.hidden = k !== S.length - 1; } }
      const n = S[cur + 1], lv = n ? lerp(S[cur].lvl, n.lvl, clamp((prog - S[cur].t) / (n.t - S[cur].t))) : S[cur].lvl; out.textContent = lv < .005 ? '±0.00' : '+' + lv.toFixed(2) + ' m'; dirty = true;
    };
    update(0); RE.follow(sec, read, update); RE.watch(sec, v => { seen = v; if (v) dirty = true; }); RE.watch(sec, v => F.near('home', v, F.pos), '1200px');
    let set = F.set; addEventListener('resize', () => { if (F.pick() !== set) { set = F.pick(); F.sheets.forEach((o, i) => pack(i)); F.sheets = []; F.preload(() => { dirty = true; }); } dirty = true; });
    gsap.ticker.add((t, dt) => { if (RE.covered()) return;
      if (!seen || document.hidden) return; const f = F.fit(c); if (f === null) return; if (f) dirty = true;
      if (F.ver !== ver) { ver = F.ver; dirty = true; }
      if (prog > .01) intro = INTRO;
      if (intro < INTRO) { if (F.play) intro = Math.min(INTRO, intro + dt * .0062); if (F.pos !== intro) { F.pos = intro; dirty = true; } }
      else { const d = F.target - F.pos; if (Math.abs(d) > .003) { F.pos += d * Math.min(1, dt * .012); dirty = true; } }
      if (dirty) { F.draw(ctx, c.width, c.height, F.pos); dirty = false; }
    });
  };

  /* the same house at dusk returns behind the contact heading */
  F.dusk = () => {
    const c = $('#dusk'), ctx = c.getContext('2d', { alpha: false }), box = $('.con-film'); let seen = false, was = -1, ver = -1; RE.watch(box, v => { seen = v; }); RE.watch(box, v => F.near('dusk', v, 60), '1200px');
    gsap.ticker.add(() => { if (!seen || !F.ready || RE.covered()) return; const r = box.getBoundingClientRect(), p = reduced ? 1 : clamp((innerHeight - r.top) / r.height), pos = lerp(57, 83, RE.smooth(p, .1, .86)); const f = F.fit(c); if (f || f === false && (ver !== F.ver || Math.abs(pos - was) > .01)) { F.draw(ctx, c.width, c.height, pos, 14); was = pos; ver = F.ver; } });
  };

  /* our story, with captions set in type rather than burned in */
  F.cinema = () => {
    const box = $('#cinema'); let v, lastFocus;
    const CAPS = [[.6, 4.2, 'It begins as a line'], [4.6, 9, 'Then the ground takes the load'], [9.9, 12.5, 'Stone, matched slab by slab'], [12.9, 15.5, 'Timber, fitted by our own joiners'], [15.900, 18.5, 'Rooms people remember'], [18.9, 21.5, 'Places that never close'], [21.9, 24.5, 'Buildings that welcome the rain'], [24.9, 29.4, 'Since 1985, across India'], [30.4, 90, 'Spaces built to last, designed to be felt']];
    const close = () => { v?.pause(); RE.fade(box, false, () => { box.replaceChildren(); RE.unlock(); }); lastFocus?.focus({ preventScroll: true }); };
    document.addEventListener('click', e => {
      if (!e.target.closest('[data-film-open]')) return; lastFocus = document.activeElement; RE.fade(box, true); RE.lock(); const tall = innerHeight > innerWidth * 1.15; box.classList.toggle('tall', tall); box.classList.remove('end');
      box.innerHTML = `<button class="sh-x" type="button">Close<b></b></button><video playsinline preload="auto" src="assets/video/story${tall ? '-p' : ''}.mp4" poster="${RE.img(tall ? 'clubhouse_p' : 'clubhouse')}"></video><div class="cin-end" aria-hidden="true">${RE.logoSVG()}</div><p class="cin-sub" aria-live="polite"></p><div class="tr"><button class="btn btn-hot" type="button">Pause</button><input type="range" min="0" max="1000" value="0" aria-label="Film position"></div>`;
      v = $('video', box); const cap = $('.cin-sub', box), pb = $('.tr button', box), rg = $('.tr input', box); $('.sh-x', box).focus();
      const label = () => { pb.textContent = v.ended ? 'Play again' : v.paused ? 'Play' : 'Pause'; }; ['play', 'pause', 'ended'].forEach(n => v.addEventListener(n, () => { label(); box.classList.toggle('end', v.ended); }));
      v.addEventListener('timeupdate', () => { const c = CAPS.find(c => v.currentTime >= c[0] && v.currentTime < c[1]); cap.style.opacity = c ? 1 : 0; if (c && cap.textContent !== c[2]) cap.textContent = c[2]; if (v.duration && document.activeElement !== rg) rg.value = v.currentTime / v.duration * 1000; });
      rg.addEventListener('input', () => { if (v.duration) v.currentTime = rg.value / 1000 * v.duration; }); pb.addEventListener('click', () => { v.paused ? v.play() : v.pause(); }); v.addEventListener('click', () => { v.paused ? v.play() : v.pause(); });
      v.play().catch(label); $('.sh-x', box).addEventListener('click', close);
    });
    document.addEventListener('keydown', e => { if (box.hidden) return; if (e.key === 'Escape') close(); RE.trap(box, e); });
  };
})();
