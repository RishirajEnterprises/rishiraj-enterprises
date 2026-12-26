/* The opening film: 84 rendered frames scrubbed by scroll, blended so it never steps.
   Frames are packed six to a sheet (three across, two down), 14 sheets per screen shape.
   Frames 0-11 draw the plan (plays once on load); 12-83 build the house. */
(() => {
  'use strict';
  const { $, $$, clamp, lerp, reduced } = RE, N = 84, INTRO = 12;
  const pad = n => String(n).padStart(2, '0');
  const F = RE.film = { sheets: [], pos: 0, target: 0, ready: false };

  F.pick = () => innerWidth / innerHeight < .92 || RE.filmWide === false ? 'p' : 'l';
  F.load = n => F.sheets[n]?.p || (F.sheets[n] = (() => { const im = new Image(), o = { im, ok: false }; im.decoding = 'async'; o.p = new Promise(r => { im.onload = () => { (im.decode && n < 3 ? im.decode() : Promise.resolve()).catch(() => {}).then(() => { o.ok = F.fresh = true; r(o); }); }; im.onerror = () => r(o); }); im.src = `assets/film/${F.set}-${pad(n)}.webp`; return o; })()).p;

  /* decode the neighbouring sheets just before they are needed, so phones never hold them all in memory */
  let was = -1;
  F.draw = (ctx, w, h, pos) => {
    const sh = Math.floor(pos / 6); if (sh !== was) { was = sh; [sh + 1, sh - 1].forEach(i => { const q = F.sheets[i]; if (q?.ok) q.im.decode?.().catch(() => {}); }); }
    const a = Math.floor(pos), t = pos - a, has = k => k >= 0 && k < N && F.sheets[Math.floor(k / 6)]?.ok, near = k => { for (let d = 0; d < N; d++) { if (has(k - d)) return k - d; if (has(k + d)) return k + d; } return -1; };
    const put = (k, al) => { if (k < 0) return; const im = F.sheets[Math.floor(k / 6)].im, fw = im.naturalWidth / 3, fh = im.naturalHeight / 2, s = Math.max(w / fw, h / fh), sw = w / s, sh = h / s; ctx.globalAlpha = al; ctx.drawImage(im, (k % 3) * fw + (fw - sw) / 2, Math.floor((k % 6) / 3) * fh + (fh - sh) / 2, sw, sh, 0, 0, w, h); };
    const A = near(a), B = near(Math.min(N - 1, a + 1)); put(A, 1); if (t > .02 && B !== A) put(B, t); ctx.globalAlpha = 1;
  };

  F.fit = c => { const d = Math.min(devicePixelRatio || 1, innerWidth < 800 ? 1.6 : 1.5), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; return true; } };

  F.preload = async onp => {
    F.set = F.pick(); const first = reduced ? [13] : [0, 1, 2]; let n = 0;
    await Promise.all(first.map(i => F.load(i).then(() => onp(++n / first.length)))); F.ready = true;
    (async () => { for (let i = 3; i < 14; i += 2) await Promise.all([F.load(i), i < 13 && F.load(i + 1)]); })();
  };

  F.init = () => {
    const sec = $('#home'), c = $('#film'), ctx = c.getContext('2d', { alpha: false }), head = $('.film-head'), cap = $('.film-cap'), rail = $('.film-rail'), out = $('.datum output'), S = RE.filmStages;
    rail.innerHTML = S.map((s, i) => `<li><button type="button" data-i="${i}"><i></i><span>${s.k}</span></button></li>`).join('');
    const lis = $$('li', rail); let cur = -1, prog = 0, intro = reduced ? INTRO : 0, seen = true, dirty = true;
    const range = () => sec.offsetHeight - innerHeight;
    rail.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const s = S[+b.dataset.i], n = S[+b.dataset.i + 1]?.t ?? 1; RE.scrollTo(sec.offsetTop + range() * (s.t ? Math.min(.995, lerp(s.t, n, .55)) : 0), { d: 1.8 }); });
    if (reduced) { sec.style.height = '100svh'; }
    const update = () => {
      prog = reduced ? 0 : clamp((scrollY - sec.offsetTop) / range()); F.target = reduced ? N - 1 : INTRO + prog * (N - 1 - INTRO);
      let k = 0; S.forEach((s, i) => { if (prog >= s.t) k = i; const n = S[i + 1]?.t ?? 1; lis[i].style.setProperty('--p', clamp((prog - s.t) / (n - s.t))); });
      const h0 = 1 - RE.smooth(prog, .03, .1); head.style.opacity = h0; head.style.transform = `translateY(${(1 - h0) * -50}px)`; head.style.visibility = h0 < .02 ? 'hidden' : '';
      if (k) { const a = S[k].t, b = S[k + 1]?.t ?? 1.2, q = Math.min(RE.smooth(prog, a, a + .035), 1 - RE.smooth(prog, b - .035, b)); cap.style.opacity = q; cap.style.transform = `translateY(${(1 - q) * 30}px)`; cap.style.pointerEvents = q > .6 && k === S.length - 1 ? 'auto' : ''; } else cap.style.opacity = 0;
      if (k !== cur) { cur = k; lis.forEach((l, i) => l.classList.toggle('on', i === k)); if (k) { cap.firstElementChild.textContent = S[k].h; cap.children[1].textContent = S[k].p; cap.lastElementChild.hidden = k !== S.length - 1; } }
      const n = S[cur + 1], lv = n ? lerp(S[cur].lvl, n.lvl, clamp((prog - S[cur].t) / (n.t - S[cur].t))) : S[cur].lvl; out.textContent = lv < .005 ? '±0.00' : '+' + lv.toFixed(2) + ' m'; dirty = true;
    };
    addEventListener('scroll', update, { passive: true }); update(); RE.watch(sec, v => { seen = v; if (v) dirty = true; });
    let set = F.set; addEventListener('resize', () => { if (F.pick() !== set) { set = F.set = F.pick(); F.sheets = []; F.preload(() => { dirty = true; }); } dirty = true; update(); });
    gsap.ticker.add((t, dt) => { if (RE.covered()) return;
      if (!seen || document.hidden) return; if (F.fit(c)) dirty = true;
      if (F.fresh) { F.fresh = false; dirty = true; }
      if (prog > .01) intro = INTRO;
      if (intro < INTRO) { if (F.play) intro = Math.min(INTRO, intro + dt * .0062); if (F.pos !== intro) { F.pos = intro; dirty = true; } }
      else { const d = F.target - F.pos; if (Math.abs(d) > .003) { F.pos += d * Math.min(1, dt * .012); dirty = true; } }
      if (dirty) { F.draw(ctx, c.width, c.height, F.pos); dirty = false; }
    });
  };

  /* the same house at dusk returns behind the contact heading */
  F.dusk = () => {
    const c = $('#dusk'), ctx = c.getContext('2d', { alpha: false }), box = $('.con-film'); let seen = false, was = -1; RE.watch(box, v => { seen = v; });
    gsap.ticker.add(() => { if (!seen || !F.ready || RE.covered()) return; const r = box.getBoundingClientRect(), p = reduced ? 1 : clamp((innerHeight - r.top) / r.height), pos = lerp(57, 83, RE.smooth(p, .1, .86)); if (F.fit(c) || Math.abs(pos - was) > .01) { F.draw(ctx, c.width, c.height, pos); was = pos; } });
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
