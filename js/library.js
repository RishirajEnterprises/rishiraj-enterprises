/* The material library (#tool-stones): search, filters, facts, look-alikes and one shortlist that also compares.
   Everything it knows is in data/stones.js. The shortlist is kept on the visitor's own device. */
(() => {
  'use strict';
  const { $, $$, esc } = RE, LIST = () => RE.sampleStones.filter(s => !s.hide), sto = id => RE.sampleStones.find(s => s.id === id), fam = k => RE.stoneFamilies.find(f => f[0] === k)[1];
  const USE = { F: 'Floor', W: 'Wall', K: 'Kitchen counter', B: 'Bathroom', S: 'Stairs', O: 'Outdoors' }, FIN = { P: 'Polished', H: 'Honed', L: 'Leather' };
  const TONE = [['white', 'White', '#f4f3f0'], ['beige', 'Beige', '#dccbb0'], ['gold', 'Gold', '#d79f45'], ['brown', 'Brown', '#6b4a33'], ['red', 'Red and pink', '#a2433a'], ['green', 'Green', '#3f6b4e'], ['blue', 'Blue', '#44597c'], ['grey', 'Grey', '#8c8d8f'], ['black', 'Black', '#161719']];
  const LOOK = [['plain', 'Plain'], ['vein', 'Veined'], ['speck', 'Speckled'], ['band', 'Banded'], ['pattern', 'Patterned']], COST = ['', 'Easy on the budget', 'Mid range', 'Premium', 'Top of the range'];
  const rs = n => `<span class="lb-rs" role="img" aria-label="Price level ${n} of 4">${'₹'.repeat(n)}<i aria-hidden="true">${'₹'.repeat(4 - n)}</i></span>`;
  const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.300C5.200 15.600 3 12.500 3 9.100A4.900 4.900 0 0 1 12 6.400a4.900 4.900 0 0 1 9 2.700c0 3.400-2.200 6.500-9 11.200Z"/></svg>';
  /* one word on each line of the comparison, from weak to strong */
  const LEVEL = { scratch: ['Soft', 'Soft', 'Fair', 'Good', 'Very hard'], stain: ['Marks easily', 'Marks easily', 'Needs sealing', 'Good', 'Excellent'], heat: ['Poor', 'Poor', 'Use a mat', 'Good', 'Excellent'], rain: ['Indoors only', 'Under cover', 'Under cover', 'Yes, matt', 'Yes'], care: ['A lot', 'A lot', 'Some', 'Little', 'Almost none'] };
  const bar = n => `<i class="lb-bar" style="--n:${n}" aria-hidden="true"></i>`;

  /* ---- shortlist, shared with the room viewer ----------------------------- */
  const KEEP = 'stones', saved = () => (RE.toolMem[KEEP] || []).filter(sto);
  RE.stoneList = { get: saved, has: id => saved().includes(id), toggle(id) { const l = saved(), on = !l.includes(id); if (on && l.length >= 12) { RE.toast('The shortlist holds 12. Take one off first.'); return false; } RE.toolSave(KEEP, on ? [...l, id] : l.filter(x => x !== id)); RE.toast(on ? `${sto(id).name} is on your shortlist` : `${sto(id).name} taken off`); return on; } };
  RE.stoneLines = ids => ids.map(id => { const s = sto(id); return `${id}  ${s.name}, ${fam(s.fam).toLowerCase()}`; }).join('\n');

  /* ---- "the same look in another material": nearest in colour as the eye sees it, then in pattern ---- */
  const lab = {}, toLab = h => lab[h] ||= (() => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v > .04045 ? ((v + .055) / 1.055) ** 2.4 : v / 12.92), f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116, x = f((.4124 * c[0] + .3576 * c[1] + .1805 * c[2]) / .9505), y = f(.2126 * c[0] + .7152 * c[1] + .0722 * c[2]), z = f((.0193 * c[0] + .1192 * c[1] + .9505 * c[2]) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; })();
  RE.stoneLike = (id, n = 4) => { const a = sto(id), A = toLab(a.avg), first = a.name.split(' ')[0]; return LIST().filter(b => b.id !== id && b.fam !== a.fam).map(b => { const B = toLab(b.avg); return [b, Math.hypot(A[0] - B[0], (A[1] - B[1]) * 1.5, (A[2] - B[2]) * 1.5) + (b.look === a.look ? 0 : 11) + (b.name.split(' ')[0] === first && !/^(White|Black|Beige|Grey)$/.test(first) ? -14 : 0)]; }).sort((p, q) => p[1] - q[1]).filter(x => x[1] < 30).slice(0, n).map(x => x[0]); };

  const card = s => `<article class="lb-c" id="stone-${s.id}" data-id="${s.id}"><button class="lb-im" type="button" data-show aria-expanded="false" aria-label="${esc(s.name)}, ${esc(fam(s.fam))}. Open details"><img src="assets/slabs/${s.id}_m.webp" alt="${esc(s.name)} ${esc(fam(s.fam).toLowerCase())}" loading="lazy" decoding="async" width="512" height="512">${s.tag ? `<span class="lb-tag">${esc(s.tag)}</span>` : ''}</button><button class="lb-h" type="button" data-heart aria-pressed="false" aria-label="Shortlist ${esc(s.name)}">${heart}</button><h2>${esc(s.name)}</h2><p>${esc(s.fam === 'mota' ? 'Motto type, 15 mm' : s.fam === 'stone' ? 'Natural stone' : fam(s.fam).split(',')[0])} ${rs(s.price)}</p></article>`;

  const about = id => {
    const s = sto(id), f = RE.stoneFacts[s.fam], th = RE.sampleThick[s.fam], studio = RE.sampleFamilies.some(x => x[0] === s.fam), like = RE.stoneLike(id), row = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
    return `<div class="lb-d g-basalt" data-for="${id}" tabindex="-1"><div class="lb-big"><img src="assets/slabs/${id}_m.webp" alt="A 900 mm piece of ${esc(s.name)}" width="900" height="900"><span>A piece about 3 × 3 ft</span></div>
      <div class="lb-t"><button class="round lb-x" type="button" data-shut aria-label="Close details"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button><p class="lb-k">${esc(fam(s.fam))}<b>${id}</b>${s.tag ? `<span>${esc(s.tag)}</span>` : ''}</p><h2>${esc(s.name)}</h2><p class="lead">${esc(s.line)}</p>
        <ul class="lb-use" aria-label="Where it works">${Object.entries(USE).map(([k, n]) => `<li class="${s.use.includes(k) ? 'y' : 'n'}"><span class="sr">${s.use.includes(k) ? 'Suits: ' : 'Not for: '}</span>${n}</li>`).join('')}</ul>
        <div class="acts"><button class="btn btn-hot" type="button" data-open="tool-room-${id}">See it in a room</button><button class="btn btn-line" type="button" data-heart2="${id}"></button></div>
        <dl class="tl-rows">${row('From', esc(s.from))}${row('Price level', `${rs(s.price)}<small>${COST[s.price]}</small>`)}${row('Thickness', th[0].join(', ') + ' mm')}${row('Finishes', RE.sampleFinish[s.fam].map(x => FIN[x]).join(', '))}${row('Sizes', esc(f.size))}${row('Hardness', esc(f.hard))}${row('Stains', esc(f.stain))}${row('Heat', esc(f.heat))}${row('Outdoors', esc(f.rain))}${row('Joints', esc(f.joint))}${row('Fixed with', esc(f.glue))}${row('Looking after it', esc(f.care))}</dl>
        <p class="tl-alt">${studio ? `<button class="link" type="button" data-open="tool-sample-FP08-${id}${th[1]}${RE.sampleFinish[s.fam][0]}-M90-150">Try it on a window frame</button>` : ''}<button class="link" type="button" data-ask="Marble, Granite &amp; Natural Stone" data-msg="${esc(`I would like a price for ${s.name} (${fam(s.fam)}, code ${id}).\n\nArea, about: \nSite location: `)}">Ask us for a price</button></p>
        ${like.length ? `<div class="lb-like"><h3 class="h-s">The same look in another material</h3><div>${like.map(x => `<button type="button" data-go="${x.id}"><img src="assets/slabs/${x.id}_s.webp" alt="" loading="lazy" width="200" height="200"><b>${esc(x.name)}</b><span>${esc(x.fam === 'mota' ? 'Motto type' : fam(x.fam).split(',')[0])} ${rs(x.price)}</span></button>`).join('')}</div></div>` : ''}</div></div>`;
  };

  const chips = (k, list, cls = '') => `<div class="lb-chips ${cls}" role="group" data-k="${k}">${list.map(([v, n, c]) => `<button type="button" data-v="${v}" aria-pressed="false">${c ? `<i style="background:${c}"></i>` : ''}${n}</button>`).join('')}</div>`;

  RE.toolPage.stones = arg => {
    const all = LIST(), S = { q: '', fam: '', tone: '', use: '', look: '' };
    const h = `<header class="tl-head g-marble lb-head"><div class="wrap"><h1 class="h-l">Material library</h1><p class="lead">${all.length} marbles, granites, tiles and stones. See where each one comes from, where it works, and what it looks like in a room.</p></div></header>
      <section class="lb g-marble"><div class="lb-f"><div class="wrap"><div class="lb-q"><label class="sr" for="lb-q">Search the library</label><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13Zm4.700-1.800L20 20"/></svg><input id="lb-q" type="search" autocomplete="off" enterkeyhint="search" placeholder="Name or colour"><button class="lb-more" type="button" aria-expanded="false" aria-controls="lb-p">Filters<b hidden></b></button></div>
        ${chips('fam', [['', 'All'], ...RE.stoneFamilies.filter(f => all.some(s => s.fam === f[0])).map(f => [f[0], { stone: 'Sandstone, Kota, slate', mota: '15 mm Motto type', vitrified: 'Vitrified', wall: 'Wall tile', quartz: 'Quartz' }[f[0]] || f[1]])], 'fams')}
        <div class="lb-p" id="lb-p"><div><h2 class="h-s">Colour</h2>${chips('tone', TONE, 'dots')}</div><div><h2 class="h-s">Where will it go?</h2>${chips('use', Object.entries(USE))}</div><div><h2 class="h-s">Pattern</h2>${chips('look', LOOK)}</div></div></div></div>
      <div class="wrap lb-w"><section class="lb-s" hidden aria-label="Your shortlist"></section><p class="lb-n" role="status"><b>${all.length}</b> materials</p><div class="lb-g">${all.map(card).join('')}</div>
        <div class="lb-0" hidden><h2 class="h-m">Nothing matches all of that</h2><p>Take one filter off, or ask us. We source stones that are not on this list too.</p><div class="acts"><button class="btn btn-hot" type="button" data-clear>Clear the filters</button><button class="btn btn-line" type="button" data-ask="Marble, Granite &amp; Natural Stone" data-msg="I am looking for this stone or tile: ">Ask for a stone</button></div></div></div></section>
      <button class="lb-tray" type="button" data-tray hidden><span></span><b>See and compare</b></button>
      <section class="sh-s wrap g-marble"><h2>More from the site office</h2><div class="tl-more">${RE.tools.filter(t => t.id !== 'stones').map(t => `<button type="button" data-open="tool-${t.id}"><h3>${esc(t.name)}</h3><p>${esc(t.short)}</p><span class="round" aria-hidden="true">${RE.arrow}</span></button>`).join('')}</div></section>`;

    function init(root) {
      const q = s => $(s, root), grid = q('.lb-g'), cards = $$('.lb-c', root), scr = RE.pageScroll || $('#sheet'), hay = Object.fromEntries(all.map(s => [s.id, [s.id, s.name, s.tag || '', s.fam === 'stone' ? 'natural stone ' + ({ KT: 'kota limestone', SL: 'slate', JY: 'limestone', KD: 'limestone kadappa cuddapah' }[s.id] || 'sandstone') : fam(s.fam), s.line, s.from, s.tone === 'red' ? 'red pink' : s.tone, LOOK.find(l => l[0] === s.look)[1], [...s.use].map(u => USE[u]).join(' '), s.fam === 'mota' ? 'motto mota composite full body 15mm kitchen platform' : '', s.fam === 'vitrified' ? 'gvt pgvt double charge tiles' : '', s.fam === 'quartz' ? 'caesarstone engineered' : '', s.fam === 'granite' ? 'kitchen platform' : ''].join(' ').toLowerCase().replace(/gray/g, 'grey')]));
      let open = null, timer;
      /* on a computer the filters stand above the stones. on a phone they fold out of the bar that stays in reach */
      const fp = q('.lb-p'), seat = () => { const big = innerWidth >= 1000, f = q('.lb-f'); if (big === (fp.parentNode !== f.firstElementChild)) return; fp.classList.toggle('wrap', big); big ? f.after(fp) : f.firstElementChild.append(fp); }; seat();
      const jump = (el, off = 0) => { const top = RE.pageScroll ? scrollY : scr.scrollTop, y = el.getBoundingClientRect().top + top - off; scr.scrollTo({ top: Math.max(0, y), behavior: RE.reduced || Math.abs(y - top) > innerHeight * 2.2 ? 'auto' : 'smooth' }); };
      const barH = () => { const b = q('.lb-f'), st = getComputedStyle(b); return st.position === 'sticky' ? parseFloat(st.top) + b.offsetHeight + 12 : 90; };

      /* once the search bar is stuck to the top, the close button makes itself small beside it */
      const host = RE.pageScroll ? document.documentElement : $('#sheet'), stuck = () => host.classList.toggle('lb-stuck', q('.lb-f').getBoundingClientRect().top <= 1); scr.addEventListener('scroll', stuck, { passive: true });

      const shut = focus => { if (!open) return; const c = $(`#stone-${open}`, root); $('.lb-d', grid)?.remove(); const b = $('[data-show]', c); b.setAttribute('aria-expanded', false); c.classList.remove('on'); open = null; if (focus) b.focus({ preventScroll: true }); RE.codeAt('', 'stones'); };
      const show = (id, smooth = true) => {
        if (open === id) return shut(true); const before = open; shut(); const c = $(`#stone-${id}`, root); if (c.hidden) { reset(); } open = id;
        /* the details open under the row the card stands in, so the grid never jumps */
        const vis = cards.filter(x => !x.hidden), top = c.offsetTop, last = vis.filter(x => Math.abs(x.offsetTop - top) < 4).pop(); last.insertAdjacentHTML('afterend', about(id)); const d = $('.lb-d', grid); c.classList.add('on'); $('[data-show]', c).setAttribute('aria-expanded', true); marks(); d.style.setProperty('--x', c.offsetLeft - grid.offsetLeft + c.offsetWidth / 2 + 'px');
        const im = $('.lb-big img', d), big = new Image(); big.src = `assets/slabs/${id}.webp`; big.decode?.().then(() => { if (open === id) im.src = big.src; }).catch(() => { }); if (!RE.reduced && !before) d.animate([{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.16,1,.3,1)' });
        RE.codeAt(id, 'stones'); requestAnimationFrame(() => { if (smooth) jump(d, barH() + 6); else scr.scrollTo({ top: Math.max(0, d.getBoundingClientRect().top + (RE.pageScroll ? scrollY : scr.scrollTop) - barH() - 6), behavior: 'auto' }); d.focus({ preventScroll: true }); });
      };

      /* ---- filters ---- */
      const filter = () => {
        const w = S.q.toLowerCase().replace(/gray/g, 'grey').split(/[\s,]+/).filter(Boolean); if (open) shut(); let n = 0;
        all.forEach((s, i) => { const ok = (!S.fam || s.fam === S.fam) && (!S.tone || s.tone === S.tone) && (!S.use || s.use.includes(S.use)) && (!S.look || s.look === S.look) && (w.length === 1 && w[0].length < 3 ? s.id.toLowerCase() === w[0] || (' ' + s.name.toLowerCase()).includes(' ' + w[0]) : w.every(x => (' ' + hay[s.id]).includes(' ' + x) || (x.length > 3 && hay[s.id].includes(x)))); cards[i].hidden = !ok; n += ok; });
        $$('.lb-chips button', root).forEach(b => b.setAttribute('aria-pressed', S[b.parentNode.dataset.k] === b.dataset.v)); const on = ['tone', 'use', 'look'].filter(k => S[k]).length, b = q('.lb-more b'); b.hidden = !on; b.textContent = on;
        q('.lb-n').innerHTML = `<b>${n}</b> ${n === 1 ? 'material' : 'materials'}${on || S.fam || S.q ? '<button class="link" type="button" data-clear>Clear all</button>' : ''}`; q('.lb-0').hidden = n > 0; grid.hidden = !n;
      };
      const reset = () => { Object.assign(S, { q: '', fam: '', tone: '', use: '', look: '' }); q('#lb-q').value = ''; filter(); };

      /* ---- shortlist and comparison ---- */
      const marks = () => { const l = saved(); $$('[data-heart]', root).forEach(b => b.setAttribute('aria-pressed', l.includes(b.closest('.lb-c').dataset.id))); $$('[data-heart2]', root).forEach(b => { const on = l.includes(b.dataset.heart2); b.textContent = on ? 'On your shortlist' : 'Add to shortlist'; b.setAttribute('aria-pressed', on); }); const t = q('.lb-tray'); t.hidden = !l.length || seen; t.firstElementChild.innerHTML = l.slice(-4).map(id => `<img src="assets/slabs/${id}_s.webp" alt="" width="40" height="40">`).join('') + `<em>${l.length}</em>`; t.setAttribute('aria-label', `${l.length} on your shortlist. See and compare`); };
      const said = () => `My shortlist from the Rishiraj material library:\n${RE.stoneLines(saved())}`;
      const table = () => {
        const l = saved(), box = q('.lb-s'); box.hidden = !l.length; if (!l.length) { seen = false; return marks(); } const L = l.map(sto), fx = s => RE.stoneFacts[s.fam], lv = (k, i) => ({ t: k, f: s => { const n = fx(s).score[i]; return `${bar(n)}${LEVEL[['scratch', 'stain', 'heat', 'rain', 'care'][i]][n]}`; } });
        const R = [{ t: 'Type', f: s => esc(fam(s.fam)) }, { t: 'From', f: s => esc(s.from) }, { t: 'Price level', f: s => rs(s.price) }, lv('Scratches', 0), lv('Stains', 1), lv('Heat', 2), lv('Outdoors', 3), lv('Easy to look after', 4), { t: 'Works for', f: s => [...s.use].map(u => USE[u]).join(', ') }, { t: 'Thickness', f: s => RE.sampleThick[s.fam][0].join(', ') + ' mm' }, { t: 'Care', f: s => esc(fx(s).care) }];
        box.innerHTML = `<div class="lb-sh"><h2 class="h-m">Your shortlist</h2><p class="mut">${l.length > 1 ? 'Side by side, so the choice is easy. Swipe the table to see them all.' : 'Add one or two more and they will stand side by side here.'}</p></div><div class="lb-tab" tabindex="0" role="region" aria-label="Comparison"><table style="--c:${l.length}"><thead><tr><td></td>${L.map(s => `<th scope="col"><button type="button" data-go="${s.id}"><img src="assets/slabs/${s.id}_m.webp" alt="" loading="lazy" width="512" height="512"><b>${esc(s.name)}</b></button><button class="link" type="button" data-off="${s.id}" aria-label="Take ${esc(s.name)} off">Remove</button></th>`).join('')}</tr></thead><tbody>${R.map(r => `<tr><th scope="row">${r.t}</th>${L.map(s => `<td>${r.f(s)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
          <div class="acts"><button class="btn btn-hot" type="button" data-pic><span>Share as a picture</span></button><button class="btn btn-line" type="button" data-ask="Marble, Granite &amp; Natural Stone" data-msg="${esc(said() + '\n\nPlease send me prices. Area, about: \nSite location: ')}">Ask prices for these</button><a class="btn btn-line" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(said() + '\n\nSee them at rishiraj.co.in')}">WhatsApp, text only</a></div>`; marks();
      };
      let seen = false; const ob = 'IntersectionObserver' in window ? new IntersectionObserver(e => { seen = e[0].isIntersecting; marks(); }, { threshold: .05 }) : null; ob?.observe(q('.lb-s'));
      /* the shortlist as one tidy picture, for a family group or an architect */
      const picture = async () => {
        const l = saved(), L = l.map(sto), W = 1080, n = L.length === 1 ? 1 : L.length < 5 ? 2 : 3, g = 14, w = (W - g * (n + 1)) / n, hh = n === 1 ? 760 : w * .82, rows = Math.ceil(L.length / n), c = document.createElement('canvas'); c.width = W; c.height = Math.round(rows * (hh + g) + g); const x = c.getContext('2d'); x.fillStyle = '#131416'; x.fillRect(0, 0, W, c.height); await document.fonts?.ready;
        await Promise.all(L.map(async (s, i) => { const im = new Image(); im.src = `assets/slabs/${s.id}${n === 1 ? '' : '_m'}.webp`; await im.decode(); const X = g + (i % n) * (w + g), Y = g + Math.floor(i / n) * (hh + g), k = Math.max(w / im.width, hh / im.height); x.save(); x.beginPath(); x.roundRect(X, Y, w, hh, 10); x.clip(); x.drawImage(im, X, Y, im.width * k, im.height * k); x.fillStyle = '#ff6a06'; x.fillRect(X, Y + hh - 52, 78, 52); x.fillStyle = '#17120e'; x.font = '600 28px "Martian Mono", monospace'; x.textAlign = 'center'; x.fillText(s.id, X + 39, Y + hh - 16); x.restore(); }));
        return RE.resultCard({ theme: 'basalt', photo: c, title: L.length === 1 ? L[0].name : `${L.length} stones, side by side`, about: [], rows: L.map(s => [`${s.id}  ${s.name}`, s.fam === 'mota' ? 'Motto type, 15 mm' : s.fam === 'stone' ? 'Natural stone' : fam(s.fam).split(',')[0], s.from]), name: 'Rishiraj-stone-shortlist', text: said() });
      };

      root.addEventListener('click', e => {
        const t = e.target.closest('button'); if (!t || !root.contains(t)) return; const D = t.dataset, id = t.closest('.lb-c')?.dataset.id;
        if ('show' in D) return show(id); if ('shut' in D) { const c = $(`#stone-${open}`, root); shut(true); return jump(c, barH()); } if (D.go) return show(D.go);
        if ('heart' in D || D.heart2) { RE.stoneList.toggle(id || D.heart2); return table(); } if (D.off) { RE.stoneList.toggle(D.off); return table(); }
        if ('tray' in D) { table(); return jump(q('.lb-s'), barH()); } if ('clear' in D) return reset(); if ('pic' in D) return RE.sharePicture(picture, t);
        if (t.classList.contains('lb-more')) { const on = q('.lb-f').classList.toggle('open'); t.setAttribute('aria-expanded', on); return; }
        const k = t.closest('.lb-chips')?.dataset.k; if (k) { S[k] = S[k] === D.v ? '' : D.v; filter(); if (k === 'fam') { const r = t.parentNode; r.scrollTo({ left: t.offsetLeft - r.offsetLeft - 40, behavior: RE.reduced ? 'auto' : 'smooth' }); } const y = q('.lb-w').getBoundingClientRect().top; if (y < 0) jump(q('.lb-w'), barH()); }
      });
      root.addEventListener('keydown', e => { if (e.key === 'Escape' && open) { e.stopPropagation(); e.preventDefault(); shut(true); } });
      root.addEventListener('input', e => { if (e.target.id !== 'lb-q') return; clearTimeout(timer); timer = setTimeout(() => { S.q = e.target.value; filter(); const y = q('.lb-w').getBoundingClientRect().top; if (y < 0) jump(q('.lb-w'), barH()); }, 140); });
      root.addEventListener('search', () => { S.q = q('#lb-q').value; filter(); }, true);
      const re = () => { if (!open) return; const id = open; shut(); show(id, false); }; let wide = innerWidth; const onSize = () => { if (innerWidth !== wide) { wide = innerWidth; seat(); re(); } }; addEventListener('resize', onSize);
      filter(); table(); marks(); const first = String(arg || '').toUpperCase(); if (sto(first)) setTimeout(() => { if (root.isConnected && open !== first) show(first, false); }, RE.reduced ? 0 : 420);
      return { stop() { scr.removeEventListener('scroll', stuck); host.classList.remove('lb-stuck'); removeEventListener('resize', onSize); ob?.disconnect(); clearTimeout(timer); }, go(a) { const id = String(a).toUpperCase(); if (sto(id) && open !== id) show(id); } };
    }
    return { g: 'g-marble', t: 'Material library', h, init };
  };
})();
