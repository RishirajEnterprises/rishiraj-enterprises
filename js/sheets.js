/* Every banner opens here as a full page: services, projects, materials,
   handbook pillars, capabilities, process steps and the company story. */
(() => {
  'use strict';
  const { $, $$, esc, img, fmt, clamp, reduced, arrow } = RE, sheet = $('#sheet');
  const SET = { service: ['services', 'Services'], project: ['projects', 'Projects'], material: ['materials', 'Materials'], pillar: ['pillars', 'Handbook'], capability: ['capabilities', 'Engineering'], process: ['process', 'Process'], tool: ['tools', 'Site tools'] };
  RE.route = id => { const sm = /^tool-sample[-/]([A-Za-z0-9-]+)$/.exec(id || ''); if (sm) return { kind: 'tool', id: 'tool-sample', arg: sm[1], x: RE.tools[0], next: RE.tools[1] }; if (id === 'about-us') return { kind: 'about', id }; const m = /^([a-z]+)-(.+)$/.exec(id || ''); if (!m || !SET[m[1]]) return null; const L = RE[SET[m[1]][0]], i = L.findIndex(x => x.id === m[2]); return i < 0 ? null : { kind: m[1], id: m[1] + '-' + m[2], x: L[i], next: L[(i + 1) % L.length] }; };
  const by = (k, id) => RE[SET[k][0]].find(x => x.id === id);

  /* ---- building blocks --------------------------------------------------- */
  const hero = (im, t, p, meta = '') => `<header class="sh-hero">${RE.pic(im, 'alt="" width="1120" height="700"')}<div class="wrap">${meta}<h1 class="h-xl">${esc(t)}</h1><p>${esc(p)}</p></div></header>`;
  const facts = f => `<dl class="facts">${f.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
  const seq = (t, items) => `<section class="seqs"><div class="wrap"><h2>${esc(t)}</h2></div><div style="height:26px"></div><ol class="seq" tabindex="0" aria-label="${esc(t)}">${items.map(([a, b]) => `<li><h3>${esc(a)}</h3><p>${esc(b)}</p></li>`).join('')}</ol></section>`;
  const groups = g => `<div class="grp">${g.map(x => `<div class="rise"><h3>${esc(x.t)}</h3><ul>${x.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>`).join('')}</div>`;
  const ticks = l => `<ul class="ticks">${l.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`;
  const gallery = (l, n) => l?.length > 1 ? `<section class="sh-s" style="padding-inline:0"><div class="gal" tabindex="0" aria-label="Image gallery">${l.map((g, i) => `<button type="button" data-lb="${l.join()}" data-i="${i}" data-cursor="View" aria-label="View image ${i + 1} of ${l.length}"><img src="${img(g)}" alt="${esc(n)}, view ${i + 1}" loading="lazy" width="1120" height="700"></button>`).join('')}</div></section>` : '';
  const cards = (k, ids) => `<div class="cards">${ids.map(i => by(k, i)).filter(Boolean).map(x => `<button class="card" type="button" data-open="${k}-${x.id}" data-cursor="Open"><img src="${img(x.img)}" alt="" loading="lazy" width="1120" height="700"><span><b>${esc(x.name)}</b>${esc(k === 'project' ? x.place : x.short)}</span></button>`).join('')}</div>`;
  const swatches = ids => ids?.length ? `<div class="sw-row">${ids.map(i => by('material', i)).map(m => `<button type="button" data-open="material-${m.id}"><img src="${img('sw_' + m.id)}" alt="" loading="lazy" width="600" height="600">${esc(m.name)}</button>`).join('')}</div>` : '';
  const cta = (t, svc) => `<section class="g-orange"><div class="wrap sh-cta"><h2>${esc(t)}</h2><button class="btn btn-hot" type="button" data-ask="${esc(svc || '')}">Start a project</button></div></section>`;
  const next = (k, n, im, label) => `<button class="sh-next" type="button" data-open="${k}-${n.id}" data-cursor="Next">${RE.pic(im, 'alt="" loading="lazy" width="1120" height="700"')}<span>${label}<b>${esc(n.name || n.title)}</b></span></button>`;
  const meta = l => `<div class="meta">${l.map(m => `<span>${esc(m)}</span>`).join('')}</div>`;

  const orgBlock = () => `<div class="org"><div class="org-top">${[RE.leaders[1], RE.leaders[0], RE.leaders[2]].map(l => `<div><img src="assets/team/${l.img}.webp" alt="Portrait of ${esc(l.name)}" width="480" height="480" loading="lazy"><h3>${esc(l.name)}</h3><p>${esc(l.role)}</p></div>`).join('')}</div><div class="tree">${RE.org.map(([a, b]) => `<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div></div>`;
  const siteOrg = () => { const o = RE.siteOrg; return `<div class="org"><div class="tree mid"><div><b>${o.head}</b><span>One accountable name</span></div>${o.mid.map(m => `<div><b>${m}</b><span>Reports to the head</span></div>`).join('')}</div><div class="tree">${o.leads.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div></div>`; };
  const BLOCK = {
    steps: b => seq(b.t, b.items), groups: b => `<div class="wrap"><h2>${esc(b.t)}</h2>${groups(b.items)}</div>`,
    rows: b => `<div class="wrap"><h2>${esc(b.t)}</h2><div class="rows">${b.items.map(([a, c, l]) => l ? `<button type="button" data-open="${l}"><h3>${esc(a)}</h3><p>${esc(c)}</p><span class="round" aria-hidden="true">${arrow}</span></button>` : `<div><h3>${esc(a)}</h3><p>${esc(c)}</p></div>`).join('')}</div></div>`,
    org: b => `<div class="wrap"><h2>${esc(b.t)}</h2>${orgBlock()}</div>`, siteorg: b => `<div class="wrap"><h2>${esc(b.t)}</h2>${siteOrg()}</div>`,
    ladder: b => `<div class="wrap"><h2>${esc(b.t)}</h2><ol class="ladder">${b.items.map(([a, c, d], i) => `<li style="--k:${i}"><h3>${i + 1}. ${esc(a)}</h3><p>${esc(c)}</p><p>${esc(d)}</p></li>`).join('')}</ol></div>`,
    gates: b => `<div class="wrap"><h2>${esc(b.t)}</h2><div class="gates">${b.items.map(([a, n, w, c]) => `<div class="rise"><strong>${a}</strong><h3>${esc(n)}</h3><p style="font-weight:600">${esc(w)}</p><p class="mut">${esc(c)}</p></div>`).join('')}</div></div>`,
    chips: b => `<div class="wrap"><h2>${esc(b.t)}</h2><ul class="chips">${b.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>`
  };

  /* ---- pages ------------------------------------------------------------- */
  const PAGE = {
    tool: ({ x, arg }) => RE.toolPage[x.id](arg),
    service: ({ x, next: n }) => ({ g: 'g-marble', t: x.name, h: `${hero(x.img, x.name, x.lede)}${facts(x.facts)}
      <section class="sh-s wrap sh-two"><h2>What’s included</h2><div class="sh-prose">${x.body.map(b => `<p>${esc(b)}</p>`).join('')}${ticks(x.scope)}</div></section>
      <div class="g-basalt sh-s" style="padding-inline:0">${seq(x.stepsTitle, x.steps)}</div>
      <section class="sh-s wrap"><h2>${x.groups[0].t === 'Before installation' || x.groups[0].t === 'Material and design' ? 'What we inspect, and when' : 'In detail'}</h2>${groups(x.groups)}${x.materials.length ? `<h2 style="margin-top:clamp(60px,8vw,120px)">Materials we reach for</h2>${swatches(x.materials)}` : ''}</section>
      ${gallery(x.gallery, x.name)}
      <section class="sh-s tight wrap"><h2>Where we’ve done it</h2>${cards('project', x.projects)}</section>
      ${x.faq?.length ? `<section class="sh-s tight wrap sh-two"><h2>Asked often</h2><div>${RE.accordion(x.faq)}</div></section>` : ''}
      ${cta('Tell us what you need built', x.name)}${next('service', n, n.img, 'Next service')}` }),
    project: ({ x, next: n }) => ({ g: 'g-basalt', t: x.name, h: `${hero(x.img, x.name, x.line, meta([x.type, x.place, x.year]))}${facts([['Area', fmt(x.area) + ' sq ft'], ['On site', x.weeks + ' weeks'], ['Contract', x.contract], ['Completed', x.year]])}
      <section class="sh-s wrap sh-two"><h2>The idea</h2><div class="sh-prose">${x.story.map(b => `<p>${esc(b)}</p>`).join('')}</div></section>${gallery(x.gallery, x.name)}
      <div class="g-marble"><section class="sh-s wrap sh-two"><h2>What made it difficult</h2>${ticks(x.hard)}</section><div style="padding-bottom:clamp(64px,9vw,150px)">${seq('How we solved it', x.how)}</div></div>
      <section class="sh-s wrap sh-two"><h2>Packages delivered</h2><div>${`<ul class="chips" style="margin-top:0">${x.packages.map(p => `<li>${esc(p)}</li>`).join('')}</ul>`}</div></section>
      <section class="sh-s tight wrap"><h2>Services on this project</h2>${cards('service', x.services)}</section>${cta('Building something like this?')}${next('project', n, n.img, 'Next project')}` }),
    material: ({ x, next: n }) => ({ g: 'g-marble', t: x.name, h: `<header class="mat-hero"><img src="${img('sw_' + x.id)}" alt="${esc(x.name)} sample" width="600" height="600"><div><h1 class="h-xl" style="font-size:clamp(2.7rem,7vw,6.6rem)">${esc(x.name)}</h1><p class="lead">${esc(x.line)}</p><dl class="rows" style="margin:0">${[['Family', x.kind], ['Origin', x.from], ['Hardness', /Janka/.test(x.mohs) ? x.mohs : x.mohs + ' on the Mohs scale'], ['Best for', x.use], ['Finishes', x.finish], ['Care', x.care]].map(([k, v]) => `<div style="grid-template-columns:110px 1fr;padding:12px 0"><dt class="mut">${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl><div class="acts"><button class="btn btn-hot" type="button" data-try="${x.id}">See it on a floor</button><button class="btn btn-line" type="button" data-ask="Marble, Granite &amp; Natural Stone" data-msg="I am interested in ${esc(x.name)}.">Ask for a sample</button></div></div></header>
      <section class="sh-s wrap sh-two"><h2>What we’ve learned using it</h2><div class="sh-prose"><p>${esc(x.note)}</p></div></section><section class="sh-s tight wrap"><h2>Sits well beside</h2>${swatches(x.pairs)}</section>${next('material', n, 'sw_' + n.id, 'Next material')}` }),
    pillar: ({ x, next: n }) => ({ g: 'g-marble', t: x.name, h: `${hero(x.img, x.name, x.lede)}${x.blocks.map((b, i) => `<section class="${i % 2 ? (b.type === 'steps' ? 'g-basalt' : 'g-marble') : b.type === 'steps' ? 'g-basalt' : 'g-marble'} sh-s" style="padding-inline:0">${BLOCK[b.type](b)}</section>`).join('')}${cta('Ask for the full profile')}${next('pillar', n, n.img, 'Next in the handbook')}` }),
    capability: ({ x, next: n }) => ({ g: 'g-marble', t: x.title, h: `${hero(x.img, x.title, x.line, meta([x.name, x.tag]))}<section class="sh-s wrap"><h2>What that means on your project</h2><div class="rows">${x.points.map(([a, b]) => `<div><h3>${esc(a)}</h3><p>${esc(b)}</p></div>`).join('')}</div></section>${x.id === 'structural' || x.id === 'climate' || x.id === 'documentation' ? `<section class="g-basalt sh-s"><div class="wrap sh-two"><h2>Try it on the model</h2><div class="sh-prose"><p>${{ structural: 'Send a Zone V tremor through the 3D building and watch how the frame moves.', climate: 'Switch on the monsoon in the 3D explorer and follow the water off the roof.', documentation: 'Take the building apart, cut a section through it and see how the pieces meet.' }[x.id]}</p><button class="btn btn-hot" type="button" data-goto="massing" style="justify-self:start">Open the 3D explorer</button></div></div></section>` : ''}${cta('Talk to our engineers', 'Architecture')}${next('capability', { ...n, name: n.title }, n.img, 'Next')}` }),
    process: ({ x, next: n }) => ({ g: 'g-marble', t: x.name, h: `${hero(x.img, x.name, x.line)}<section class="sh-s wrap sh-two"><h2>What happens</h2>${ticks(x.more)}</section><section class="sh-s tight wrap sh-two"><h2>What you receive</h2><ul class="chips" style="margin:0">${x.out.map(o => `<li>${esc(o)}</li>`).join('')}</ul></section>${cta('Book a first meeting', 'General consultation')}${next('process', n, n.img, 'Then')}` }),
    about: () => ({ g: 'g-marble', t: 'Our story', h: `${hero('profile_lobby', `${RE.years()} years of building things properly`, 'Established in Guwahati in 1985, Rishiraj is a pioneer of turnkey fit-out in the region: an end-to-end partner from the first design to the finished room, on time and with quality you can check.')}
      ${facts(RE.stats.slice(1).map(s => [s.label, s.n().toLocaleString('en-IN') + s.suffix]))}
      <section class="sh-s wrap sh-two"><h2>Vision</h2><div class="sh-prose"><p>To be a dependable project execution partner for interior contracting, with recognised strengths in stone and wood work.</p></div><h2>Mission</h2><div class="sh-prose"><p>To plan and execute agreed project scopes through skilled resources, coordinated procurement, systematic quality checks and responsible site practices.</p></div></section>
      <section class="g-orange sh-s"><div class="wrap"><p class="h-s" style="margin-bottom:20px">What we hold each other to</p><p class="vals">${RE.values.map((v, i) => `<span>${esc(v)}${i < RE.values.length - 1 ? ',' : '.'}</span>`).join('')}</p></div></section>
      <section class="sh-s wrap"><h2>How we got here</h2><ol class="tl">${RE.timeline.map(([y, t, p]) => `<li class="rise"><strong>${y}</strong><h3>${esc(t)}</h3><p>${esc(p)}</p></li>`).join('')}</ol></section>
      <section class="g-basalt sh-s"><div class="wrap"><h2>The people responsible</h2>${orgBlock()}<div class="rows">${RE.leaders.map(l => `<div><h3>${esc(l.name)}</h3><p>${esc(l.bio)}</p></div>`).join('')}</div></div></section>
      <section class="sh-s wrap sh-two"><h2>Our commitment</h2>${ticks(['Quality-focused project execution', 'Structured quality inspection and control', 'Occupational health and safety practices', 'Environmental responsibility and waste management', 'Skilled manpower and supervision', 'Client satisfaction and timely delivery'])}</section>${cta('Meet us in Guwahati', 'General consultation')}${next('pillar', RE.pillars[0], RE.pillars[0].img, 'Read the handbook')}` })
  };

  /* ---- opening and closing ---------------------------------------------- */
  let cur = null, live = null, from = null, ob = null, back = null, busy = false;
  function fill(r) {
    live?.stop?.(); live = null; const p = PAGE[r.kind](r); cur = r.id; sheet.className = p.g; sheet.setAttribute('aria-label', p.t); sheet.innerHTML = `<i class="sh-prog"></i><div class="sh-bar"><button class="where pill" type="button" data-close>${r.kind === 'about' ? 'Company' : SET[r.kind][1]}</button><button class="sh-x" type="button" data-close>Close<b></b></button></div>${p.h}`; sheet.scrollTop = 0; ob?.disconnect(); ob = RE.reveal(sheet, sheet); if (p.init) { const b = document.createElement('div'); b.className = 'tool-page'; const bar = $('.sh-bar', sheet); while (bar.nextSibling) b.append(bar.nextSibling); sheet.append(b); live = p.init(b) || null; } $('.sh-x', sheet).focus({ preventScroll: true });
  }
  RE.open = (id, el) => {
    const r = RE.route(id); if (!r || (busy && !el)) return; RE.menu?.(false); if ($('#lightbox').hidden === false) closeBox();
    if (cur === r.id) { if (r.arg) live?.go?.(r.arg); return; } const fresh = sheet.hidden; if (location.hash.slice(1) !== id) { try { location.hash = id; } catch { } }
    if (fresh) { back = el || document.activeElement; from = el?.getBoundingClientRect?.() || null; if (!from || from.width < 60 || from.height < 40 || from.bottom < 0 || from.top > innerHeight) from = null; }
    sheet.hidden = false; RE.lock(); fill(r);
    if (reduced) return; busy = true; gsap.killTweensOf(sheet); const b = fresh && from ? `inset(${Math.max(0, from.top)}px ${Math.max(0, innerWidth - from.right)}px ${Math.max(0, innerHeight - from.bottom)}px ${Math.max(0, from.left)}px)` : 'inset(100% 0px 0px 0px)';
    gsap.fromTo(sheet, { clipPath: b }, { clipPath: 'inset(0px 0px 0px 0px)', duration: fresh ? 1 : .75, ease: 'expo.inOut', onComplete: () => { sheet.style.clipPath = ''; busy = false; } });
    const im = $('.sh-hero img, .mat-hero > img', sheet), tx = $$('.sh-hero h1, .sh-hero p, .sh-hero .meta, .mat-hero > div > *', sheet); if (im) gsap.fromTo(im, { scale: 1.22 }, { scale: 1, duration: 1.7, ease: 'expo.out' }); gsap.fromTo(tx, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: .07, delay: fresh ? .55 : .35, ease: 'expo.out', clearProps: 'all' });
  };
  RE.closeSheet = quick => {
    if (sheet.hidden) return; cur = null; live?.stop?.(); live = null; try { if (location.hash) history.replaceState(null, '', location.pathname + location.search); } catch { }
    const end = () => { sheet.hidden = true; sheet.replaceChildren(); sheet.style.clipPath = ''; busy = false; RE.unlock(); ob?.disconnect(); if (!quick) back?.focus?.({ preventScroll: true }); };
    gsap.killTweensOf(sheet); if (reduced || quick) return end(); busy = true; const r = back?.getBoundingClientRect?.(), ok = r && r.width > 60 && r.bottom > 0 && r.top < innerHeight; gsap.fromTo(sheet, { clipPath: 'inset(0px 0px 0px 0px)' }, { clipPath: ok ? `inset(${Math.max(0, r.top)}px ${Math.max(0, innerWidth - r.right)}px ${Math.max(0, innerHeight - r.bottom)}px ${Math.max(0, r.left)}px)` : 'inset(0px 0px 100% 0px)', duration: .8, ease: 'expo.inOut', onComplete: end });
  };

  /* ---- image viewer ------------------------------------------------------ */
  const box = $('#lightbox'); let lbBack; function closeBox() { box.hidden = true; box.replaceChildren(); lbBack?.focus?.({ preventScroll: true }); RE.unlock(); }
  function openBox(b) { lbBack = b; const l = b.dataset.lb.split(','); box.hidden = false; box.innerHTML = `<button class="sh-x" type="button">Close<b></b></button><div class="lb-row">${l.map((g, i) => `<figure><img src="${img(g)}" alt="Image ${i + 1} of ${l.length}"></figure>`).join('')}</div><div class="arrows"><button class="round" type="button" aria-label="Previous image" style="transform:scaleX(-1)">${arrow}</button><button class="round" type="button" aria-label="Next image">${arrow}</button></div>`; $('.lb-row', box).scrollLeft = innerWidth * b.dataset.i; $('.sh-x', box).focus(); $('.sh-x', box).addEventListener('click', closeBox); RE.lock(); }

  RE.initSheets = () => {
    sheet.addEventListener('scroll', () => { const m = sheet.scrollHeight - sheet.clientHeight; sheet.style.setProperty('--p', m ? sheet.scrollTop / m : 0); const im = $('.sh-hero img', sheet); if (im && !reduced && sheet.scrollTop < innerHeight) im.style.translate = `0 ${sheet.scrollTop * .22}px`; }, { passive: true });
    sheet.addEventListener('click', e => {
      if (e.target.closest('[data-close]')) return RE.closeSheet(); const l = e.target.closest('[data-lb]'); if (l) return openBox(l); const a = e.target.closest('[data-ask]'); if (a) return RE.enquire({ service: a.dataset.ask, message: a.dataset.msg || (cur?.startsWith('project-') ? `I saw ${sheet.getAttribute('aria-label')} on your website and have something similar in mind.` : '') });
      const g = e.target.closest('[data-goto]'); if (g) { RE.closeSheet(true); return requestAnimationFrame(() => RE.scrollTo('#' + g.dataset.goto)); } const t = e.target.closest('[data-try]'); if (t) { RE.closeSheet(true); requestAnimationFrame(() => { RE.scrollTo('#floor'); setTimeout(() => $(`.sws [data-i="0"][data-m="${t.dataset.try}"]`)?.click(), 900); }); }
    });
    document.addEventListener('keydown', e => { if (!box.hidden) { if (e.key === 'Escape') { e.stopPropagation(); return closeBox(); } if (/Arrow(Left|Right)/.test(e.key)) $('.lb-row', box).scrollBy({ left: (e.key === 'ArrowLeft' ? -1 : 1) * innerWidth, behavior: 'smooth' }); return RE.trap(box, e); } if (sheet.hidden) return; if (e.key === 'Escape') RE.closeSheet(); RE.trap(sheet, e); });
    const go = () => { const h = location.hash.slice(1); const q = RE.route(h); if (q) { if (cur !== q.id || q.arg) RE.open(h); } else if (!sheet.hidden) RE.closeSheet(); }; addEventListener('hashchange', go); RE.boot = go;
  };
})();
