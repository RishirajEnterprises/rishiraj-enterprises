/* Every banner opens here as a full page: services, projects, materials,
   handbook pillars, capabilities, process steps and the company story. */
(() => {
  'use strict';
  const { $, $$, esc, img, fmt, clamp, reduced, arrow } = RE, sheet = $('#sheet');
  const SET = { service: ['services', 'Services'], project: ['projects', 'Projects'], material: ['materials', 'Materials'], pillar: ['pillars', 'Handbook'], capability: ['capabilities', 'Engineering'], process: ['process', 'Process'], tool: ['tools', 'Site tools'] };
  RE.route = id => { const sm = /^tool-(sample|room|stones)[-/]([A-Za-z0-9-]+)$/.exec(id || ''); if (sm) return { kind: 'tool', id: 'tool-' + sm[1], arg: sm[2], x: RE.tools.find(t => t.id === sm[1]), next: RE.tools[1] }; if (id === 'about-us') return { kind: 'about', id }; if (id === 'all-projects') return { kind: 'record', id }; const m = /^([a-z]+)-(.+)$/.exec(id || ''); if (!m || !SET[m[1]]) return null; const L = RE[SET[m[1]][0]], i = L.findIndex(x => x.id === m[2]); return i < 0 ? null : { kind: m[1], id: m[1] + '-' + m[2], x: L[i], next: L[(i + 1) % L.length] }; };
  const by = (k, id) => RE[SET[k][0]].find(x => x.id === id);

  /* ---- building blocks --------------------------------------------------- */
  const hero = (im, t, p, meta = '') => `<header class="sh-hero">${RE.pic(im, 'alt="" width="1120" height="700"')}<div class="wrap">${meta}<h1 class="h-xl">${esc(t)}</h1><p>${esc(p)}</p></div></header>`;
  /* a project's details, in the order the company profile gives them */
  const details = x => { const c = x.place.split(', '), a = n => fmt(n) + ' sq ft'; return x.weeks ? [['Area', a(x.area)], ['On site', x.weeks + ' weeks'], ['Contract', x.contract], ['Completed', x.year]] : [['Location', c[1] === 'Guwahati' ? c[1] : c[0]], ['Work scope', x.contract], ...(x.more ? [['Handed over', a(x.area)], ['Under way', a(x.more)]] : [['Area', a(x.area)], x.year ? ['Year', x.year] : ['Status', x.status]])]; };
  const facts = f => `<dl class="facts">${f.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
  const seq = (t, items) => `<section class="seqs"><div class="wrap"><h2>${esc(t)}</h2></div><div style="height:26px"></div><ol class="seq" tabindex="0" aria-label="${esc(t)}">${items.map(([a, b]) => `<li><h3>${esc(a)}</h3><p>${esc(b)}</p></li>`).join('')}</ol></section>`;
  const groups = g => `<div class="grp">${g.map(x => `<div class="rise"><h3>${esc(x.t)}</h3><ul>${x.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>`).join('')}</div>`;
  const ticks = l => `<ul class="ticks">${l.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`;
  const gallery = (l, n) => l?.length > 1 ? `<section class="sh-s" style="padding-inline:0"><div class="gal" tabindex="0" aria-label="Image gallery">${l.map((g, i) => `<button type="button" data-lb="${l.join()}" data-i="${i}" data-cursor="View" aria-label="View image ${i + 1} of ${l.length}"><img src="${img(g)}" alt="${esc(n)}, view ${i + 1}" loading="lazy" width="1120" height="700"></button>`).join('')}</div></section>` : '';
  /* photographs taken on site: the whole width of the picture, with a line under each */
  const photos = (l, n) => l?.length ? `<section class="sh-s photos" style="padding-inline:0"><div class="wrap"><h2>Photographed on site</h2></div><div class="gal" tabindex="0" aria-label="Photographs of ${esc(n)}">${l.map(([g, c], i) => `<figure><button type="button" data-lb="${l.map(q => q[0]).join()}" data-i="${i}" data-cursor="View" aria-label="View photograph ${i + 1} of ${l.length}"><img src="${img(g)}" alt="${esc(n)}: ${esc(c)}" loading="lazy" width="1098" height="482"></button><figcaption>${esc(c)}</figcaption></figure>`).join('')}</div></section>` : '';
  const cards = (k, ids) => `<div class="cards">${ids.map(i => by(k, i)).filter(Boolean).map(x => `<button class="card" type="button" data-open="${k}-${x.id}" data-cursor="Open"><img src="${img(x.img)}" alt="" loading="lazy" width="1120" height="700"><span><b>${esc(x.name)}</b>${esc(k === 'project' ? x.place : x.short)}</span></button>`).join('')}</div>`;
  const swatches = ids => ids?.length ? `<div class="sw-row">${ids.map(i => by('material', i)).map(m => `<button type="button" data-open="material-${m.id}"><img src="${img('sw_' + m.id)}" alt="" loading="lazy" width="600" height="600">${esc(m.name)}</button>`).join('')}</div>` : '';
  const cta = (t, svc) => `<section class="g-orange"><div class="wrap sh-cta"><h2>${esc(t)}</h2><button class="btn btn-hot" type="button" data-ask="${esc(svc || '')}">Start a project</button></div></section>`;
  const next = (k, n, im, label) => `<button class="sh-next" type="button" data-open="${k}-${n.id}" data-cursor="Next">${RE.pic(im, 'alt="" loading="lazy" width="1120" height="700"')}<span>${label}<b>${esc(n.name || n.title)}</b></span></button>`;
  const meta = l => `<div class="meta">${l.map(m => `<span>${esc(m)}</span>`).join('')}</div>`;

  const orgBlock = () => `<div class="org"><div class="org-top">${RE.leaders.map(l => `<div><img src="assets/team/${l.img}.webp" alt="Portrait of ${esc(l.name)}" width="480" height="480" loading="lazy"><h3>${esc(l.name)}</h3><p>${esc(l.role)}</p></div>`).join('')}</div><div class="tree">${RE.org.map(([a, b]) => `<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div></div>`;
  const siteOrg = () => { const o = RE.siteOrg; return `<div class="org"><div class="tree mid"><div><b>${o.head}</b><span>One accountable name</span></div>${o.mid.map(m => `<div><b>${m}</b><span>Reports to the head</span></div>`).join('')}</div><div class="tree">${o.leads.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div></div>`; };
  const BLOCK = {
    steps: b => seq(b.t, b.items), groups: b => `<div class="wrap"><h2>${esc(b.t)}</h2>${groups(b.items)}</div>`,
    rows: b => `<div class="wrap"><h2>${esc(b.t)}</h2><div class="rows">${b.items.map(([a, c, l]) => l ? `<button type="button" data-open="${l}"><h3>${esc(a)}</h3><p>${esc(c)}</p><span class="round" aria-hidden="true">${arrow}</span></button>` : `<div><h3>${esc(a)}</h3><p>${esc(c)}</p></div>`).join('')}</div></div>`,
    org: b => `<div class="wrap"><h2>${esc(b.t)}</h2>${orgBlock()}</div>`, siteorg: b => `<div class="wrap"><h2>${esc(b.t)}</h2>${siteOrg()}</div>`,
    ladder: b => `<div class="wrap"><h2>${esc(b.t)}</h2><ol class="ladder">${b.items.map(([a, c, d], i) => `<li style="--k:${i}"><h3>${i + 1}. ${esc(a)}</h3><p>${esc(c)}</p><p>${esc(d)}</p></li>`).join('')}</ol></div>`,
    gates: b => `<div class="wrap"><h2>${esc(b.t)}</h2><div class="gates">${b.items.map(([a, n, w, c]) => `<div class="rise"><strong>${a}</strong><h3>${esc(n)}</h3><p style="font-weight:600">${esc(w)}</p><p class="mut">${esc(c)}</p></div>`).join('')}</div></div>`,
    bars: b => `<div class="wrap"><h2>${esc(b.t)}</h2><dl class="bars">${b.items.map(([a, c, lo, hi]) => `<div class="rise"><dt>${esc(a)}<span>${esc(c)}</span></dt><dd>${hi ? lo + ' to ' + hi : lo}% of the project<i style="--w:${hi || lo}%;--l:${lo}%" aria-hidden="true"></i></dd></div>`).join('')}</dl></div>`,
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
    project: ({ x, next: n }) => ({ g: 'g-basalt', t: x.name, h: `${hero(x.img, x.name, x.line, meta([x.type, x.place, x.year || x.status]))}${facts(details(x))}
      <section class="sh-s wrap sh-two"><h2>${x.hard ? 'The idea' : 'The work'}</h2><div class="sh-prose">${x.story.map(b => `<p>${esc(b)}</p>`).join('')}</div></section>${gallery(x.gallery, x.name)}${photos(x.photos, x.name)}
      ${x.hard ? `<div class="g-marble"><section class="sh-s wrap sh-two"><h2>What made it difficult</h2>${ticks(x.hard)}</section><div style="padding-bottom:clamp(64px,9vw,150px)">${seq('How we solved it', x.how)}</div></div>` : ''}
      <section class="sh-s wrap sh-two"><h2>${/under way/i.test(x.status) ? 'Our packages' : 'Packages delivered'}</h2><div>${`<ul class="chips" style="margin-top:0">${x.packages.map(p => `<li>${esc(p)}</li>`).join('')}</ul>`}</div></section>
      <section class="sh-s tight wrap"><h2>Services on this project</h2>${cards('service', x.services)}</section>${cta('Building something like this?')}${next('project', n, n.img, 'Next project')}` }),
    record: () => { const c = RE.tally(), row = r => `<li><h3>${r.id ? `<button type="button" data-open="${r.id}">${esc(r.n)}</button>` : esc(r.n)}${r.now ? '<i> </i><em>Under way</em>' : ''}</h3><p class="pl">${esc(r.at)}</p><p class="cl">${r.by ? 'With ' + esc(r.by) : ''}</p><p class="sc">${esc(r.w)}${r.a ? `, <span style="white-space:nowrap">${fmt(r.a)} sq ft</span>` : ''}</p></li>`; return { g: 'g-basalt', t: 'Project record', h: `${hero('arches', 'The project record', `Airports, hotels, homes, campuses and food courts we have built and fitted out across India. ${c.all} of them are listed here, ${c.all - c.now} handed over and ${c.now} under way.`)}
      ${facts([['Projects listed', c.all], ['Cities', c.cities], ['States', c.states], ['Under way now', c.now]])}
      ${RE.record.map((g, i) => `<section class="sh-s ${i ? 'tight ' : ''}wrap"><h2>${esc(g.t)}</h2><ul class="reg">${g.rows.map(row).join('')}</ul></section>`).join('')}
      <section class="sh-s tight wrap sh-two"><h2>Private homes</h2><div class="sh-prose"><p>${c.homes} more houses, villas, duplexes and apartments. These are people’s homes, so we list the city and nothing else.</p><ul class="chips">${Object.entries(RE.homes).map(([k, v]) => `<li>${k}, ${v}</li>`).join('')}</ul></div></section>
      <div class="g-marble"><section class="sh-s wrap"><h2>Projects you can open</h2>${cards('project', RE.projects.map(p => p.id))}</section></div>${cta('Want yours on this list?')}` }; },
    material: ({ x, next: n }) => ({ g: 'g-marble', t: x.name, h: `<header class="mat-hero"><img src="${img('sw_' + x.id)}" alt="${esc(x.name)} sample" width="600" height="600"><div><h1 class="h-xl" style="font-size:clamp(2.7rem,7vw,6.6rem)">${esc(x.name)}</h1><p class="lead">${esc(x.line)}</p><dl class="rows" style="margin:0">${[['Family', x.kind], ['Origin', x.from], ['Hardness', /Janka/.test(x.mohs) ? x.mohs : x.mohs + ' on the Mohs scale'], ['Best for', x.use], ['Finishes', x.finish], ['Care', x.care]].map(([k, v]) => `<div style="grid-template-columns:110px 1fr;padding:12px 0"><dt class="mut">${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl><div class="acts"><button class="btn btn-hot" type="button" data-try="${x.id}">See it on a floor</button>${x.slab && RE.sampleStones.some(s => s.id === x.slab && !s.hide) ? `<button class="btn btn-line" type="button" data-open="tool-room-${x.slab}">See it in a room</button>` : ''}<button class="btn btn-line" type="button" data-ask="Marble, Granite &amp; Natural Stone" data-msg="I am interested in ${esc(x.name)}.">Ask for a sample</button></div></div></header>
      <section class="sh-s wrap sh-two"><h2>What we’ve learned using it</h2><div class="sh-prose"><p>${esc(x.note)}</p></div></section><section class="sh-s tight wrap"><h2>Sits well beside</h2>${swatches(x.pairs)}</section>${next('material', n, 'sw_' + n.id, 'Next material')}` }),
    pillar: ({ x, next: n }) => ({ g: 'g-marble', t: x.name, h: `${hero(x.img, x.name, x.lede)}${x.blocks.map((b, i) => `<section class="${i % 2 ? (b.type === 'steps' ? 'g-basalt' : 'g-marble') : b.type === 'steps' ? 'g-basalt' : 'g-marble'} sh-s" style="padding-inline:0">${BLOCK[b.type](b)}</section>`).join('')}${cta('Ask for the full profile')}${next('pillar', n, n.img, 'Next in the handbook')}` }),
    capability: ({ x, next: n }) => ({ g: 'g-marble', t: x.title, h: `${hero(x.img, x.title, x.line, meta([x.name, x.tag]))}<section class="sh-s wrap"><h2>What that means on your project</h2><div class="rows">${x.points.map(([a, b]) => `<div><h3>${esc(a)}</h3><p>${esc(b)}</p></div>`).join('')}</div></section>${x.id === 'structural' || x.id === 'climate' || x.id === 'documentation' ? `<section class="g-basalt sh-s"><div class="wrap sh-two"><h2>Try it on the model</h2><div class="sh-prose"><p>${{ structural: 'Send a Zone V tremor through the 3D building and watch how the frame moves.', climate: 'Switch on the monsoon in the 3D explorer and follow the water off the roof.', documentation: 'Take the building apart, cut a section through it and see how the pieces meet.' }[x.id]}</p><button class="btn btn-hot" type="button" data-goto="massing" style="justify-self:start">Open the 3D explorer</button></div></div></section>` : ''}${cta('Talk to our engineers', 'Architecture')}${next('capability', { ...n, name: n.title }, n.img, 'Next')}` }),
    process: ({ x, next: n }) => ({ g: 'g-marble', t: x.name, h: `${hero(x.img, x.name, x.line)}<section class="sh-s wrap sh-two"><h2>What happens</h2>${ticks(x.more)}</section><section class="sh-s tight wrap sh-two"><h2>What you receive</h2><ul class="chips" style="margin:0">${x.out.map(o => `<li>${esc(o)}</li>`).join('')}</ul></section>${cta('Book a first meeting', 'General consultation')}${next('process', n, n.img, 'Then')}` }),
    about: () => ({ g: 'g-marble', t: 'Our story', h: `${hero('profile_lobby', `${RE.years()} years of building things properly`, 'Established in 1985, Rishiraj is a pioneer of turnkey fit-out, working across India: an end-to-end partner from the first design to the finished room, on time and with quality you can check.')}
      ${facts(RE.stats.slice(1).map(s => [s.label, s.n().toLocaleString('en-IN') + s.suffix]))}
      <section class="sh-s wrap sh-two"><h2>Vision</h2><div class="sh-prose"><p>To be a dependable project execution partner for interior contracting, with recognised strengths in stone and wood work.</p></div><h2>Mission</h2><div class="sh-prose"><p>To plan and execute agreed project scopes through skilled resources, coordinated procurement, systematic quality checks and responsible site practices.</p></div></section>
      <section class="g-orange sh-s"><div class="wrap"><p class="h-s" style="margin-bottom:20px">What we hold each other to</p><p class="vals">${RE.values.map((v, i) => `<span>${esc(v)}${i < RE.values.length - 1 ? ',' : '.'}</span>`).join('')}</p></div></section>
      <section class="sh-s wrap"><h2>How we got here</h2><ol class="tl">${RE.timeline.map(([y, t, p]) => `<li class="rise"><strong>${y}</strong><h3>${esc(t)}</h3><p>${esc(p)}</p></li>`).join('')}</ol></section>
      <section class="g-basalt sh-s"><div class="wrap"><h2>The people responsible</h2>${orgBlock()}<div class="rows">${RE.leaders.map(l => `<div><h3>${esc(l.name)}</h3><p>${esc(l.bio)}</p></div>`).join('')}</div></div></section>
      <section class="sh-s wrap sh-two"><h2>Our commitment</h2>${ticks(['Quality-focused project execution', 'Structured quality inspection and control', 'Occupational health and safety practices', 'Environmental responsibility and waste management', 'Skilled manpower and supervision', 'Client satisfaction and timely delivery'])}</section>
      <section class="sh-s tight wrap"><h2>What we bring to a project</h2>${groups([{ t: 'Reach', items: ['Pan India presence', `Projects in ${RE.tally().cities} cities and ${RE.tally().states} states`, 'More than 500 clients', 'More than 25 million square feet built'] }, { t: 'People', items: ['A large pool of architects, product designers and interior designers', 'More than 1,000 workers on our direct payroll', 'Skill India'] }, { t: 'Making', items: ['Our own manufacturing units', 'The latest automated machinery', 'More than 100 skilled workshop hands'] }, { t: 'Control', items: ['Internal quality audit system', 'Centralised coordination system', 'On-time delivery', 'A bank credit facility of more than ₹15 crore'] }])}<div class="acts" style="margin-top:clamp(34px,4vw,60px)"><button class="btn btn-line" type="button" data-open="all-projects">See the project record</button></div></section>${cta('Meet our team', 'General consultation')}${next('pillar', RE.pillars[0], RE.pillars[0].img, 'Read the handbook')}` })
  };

  /* ---- opening and closing ----------------------------------------------
     Every page opened is one step in the browser's history. Back walks through
     them to the spot you left, and closing goes home without leaving dead steps. */
  let cur = null, live = null, ob = null, back = null, busy = false, ghost = null, at = 0, spots = {}, closing = false, leaving = 0, late = null;
  const step = () => { try { return history.state?.re || 0; } catch { return 0; } }, base = () => RE.clean ? '/' : location.pathname + location.search, HOME = document.title;
  /* the address of a page, the page the address asks for, and moving on to a new one */
  const addr = id => { const r = RE.route(id), p = r ? RE.path(r.id) : ''; return p && p[0] !== '#' ? '/' + p + (r.arg ? '?code=' + r.arg : '') : '/#' + id; };
  const asked = () => { const h = location.hash.slice(1); if (!RE.clean || RE.route(h)) return h; try { return history.state?.id || ''; } catch { return ''; } };
  const put = (id, n) => { if (RE.clean) return history.pushState({ re: n, id }, '', addr(id)); location.hash = id; history.replaceState({ re: n }, ''); };
  /* the big picture of a page starts loading as the finger goes down, and fades in over its own thumbnail */
  const heroOf = id => { const r = RE.route(id); if (!r) return null; const n = r.kind === 'material' ? 'sw_' + r.x.id : r.kind === 'about' ? 'profile_lobby' : r.kind === 'record' ? 'arches' : r.x.img; return n ? img(r.kind !== 'material' && r.kind !== 'about' && RE.upright.includes(n) && matchMedia('(max-aspect-ratio: 4/5)').matches ? n + '_p' : n) : null; };
  const warm = {}; RE.warm = id => { const u = heroOf(id); if (u && !warm[u]) { warm[u] = new Image(); warm[u].decoding = 'async'; warm[u].src = u; } };
  function dropGhost() { ghost?.remove(); ghost = null; }
  /* the page being left stays on screen while the next one moves over it */
  function keep() { dropGhost(); const y = sheet.scrollTop; ghost = document.createElement('div'); ghost.className = 'sh-ghost ' + sheet.className; ghost.inert = true; ghost.setAttribute('aria-hidden', 'true'); ghost.append(...sheet.childNodes); sheet.after(ghost); ghost.scrollTop = y; }

  /* ---- movement ----------------------------------------------------------
     Only position, size by scaling and opacity ever move, so the phone's graphics chip carries it and
     nothing is cut off on the way. A card with a picture or a colour of its own grows into the page. */
  const EASE = 'cubic-bezier(.3, .7, .1, 1)', ez = t => 1 - Math.pow(1 - t, 3.4), io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  let run = null; /* the movement on screen now */
  const move = (list, done) => { const r = run = { list, done }; busy = true; Promise.all(list.map(a => a.finished)).then(() => { if (run === r) land(); }).catch(() => { }); };
  const land = () => { const r = run; run = null; busy = false; if (!r) return; r.done?.(); r.list.forEach(a => a.cancel()); };
  const to = (el, frames, ms, o = {}) => el.animate(frames, { duration: ms, easing: EASE, fill: 'both', ...o });
  let morph = null; const dropMorph = () => { morph?.remove(); morph = null; };
  /* what a card can lend to the move: its picture, or its own colour */
  function source(el) {
    if (!el?.isConnected || !el.getBoundingClientRect || el.closest('.leaders, .menu-list, .find-out, .map-list, .foot, #menu')) return null;
    const im = el.querySelector?.('img'), colour = el.matches('.dk') ? getComputedStyle(el).backgroundColor : null; if (!colour && !(im?.complete && im.naturalWidth)) return null;
    const box = colour || getComputedStyle(im).position === 'absolute' ? el : im.closest('.im, .pic') || im, r = box.getBoundingClientRect(); if (r.width < 60 || r.height < 40 || r.bottom < 30 || r.top > innerHeight - 30) return null;
    return { r, colour, src: colour ? null : im.currentSrc || im.src, w: im?.naturalWidth || 1, h: im?.naturalHeight || 1 };
  }
  /* open: from the card to the whole screen. close: the same way back */
  function grow(q, back, ms, tone) {
    dropMorph(); const W = innerWidth, H = innerHeight, N = 36, A = [], B = []; morph = document.createElement('div'); morph.className = 'sh-morph'; morph.setAttribute('aria-hidden', 'true'); if (q.colour) morph.style.background = q.colour;
    let pic = null; if (q.src) { pic = new Image(); pic.src = q.src; pic.alt = ''; pic.style.width = q.w + 'px'; pic.style.height = q.h + 'px'; morph.append(pic); }
    for (let i = 0; i <= N; i++) { const e = back ? 1 - io(i / N) : ez(i / N), x = q.r.left * (1 - e), y = q.r.top * (1 - e), w = lerp(q.r.width, W, e), h = lerp(q.r.height, H, e), sx = w / W, sy = h / H; A.push({ transform: `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${sx.toFixed(5)},${sy.toFixed(5)})` }); if (pic) { const k = Math.max(w / q.w, h / q.h); B.push({ transform: `translate(${((w - q.w * k) / 2 / sx).toFixed(2)}px,${((h - q.h * k) / 2 / sy).toFixed(2)}px) scale(${(k / sx).toFixed(5)},${(k / sy).toFixed(5)})` }); } }
    const L = []; sheet.before(morph); L.push(to(morph, A, ms, { easing: 'linear' })); if (pic) L.push(to(pic, B, ms, { easing: 'linear' }));
    if (tone) { const t = document.createElement('i'); t.style.background = tone; morph.append(t); L.push(to(t, back ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 1 }], ms * .7, { easing: 'ease-out' })); }
    return L;
  }
  const lerp = RE.lerp;

  function fill(r) {
    const p = PAGE[r.kind](r); cur = r.id; if (RE.clean) document.title = p.t + ' | Rishiraj Enterprises'; sheet.className = p.g; sheet.setAttribute('aria-label', p.t); sheet.innerHTML = `<i class="sh-prog"></i><div class="sh-bar"><button class="where pill" type="button" data-close>${r.kind === 'about' ? 'Company' : r.kind === 'record' ? 'Projects' : SET[r.kind][1]}</button><button class="sh-x" type="button" data-close>Close<b></b></button></div>${p.h}`; $$('header', sheet).forEach(h => h.setAttribute('role', 'none')); sheet.scrollTop = 0; ob?.disconnect(); ob = RE.reveal(sheet, sheet); if (p.init) { const b = document.createElement('div'); b.className = 'tool-page'; const bar = $('.sh-bar', sheet); while (bar.nextSibling) b.append(bar.nextSibling); sheet.append(b); live = p.init(b) || null; } $('.sh-x', sheet).focus({ preventScroll: true });
    const im = $('.sh-hero img, .mat-hero > img', sheet); if (im && !im.complete) { const h = im.closest('.sh-hero'); if (h && r.x?.img) h.style.backgroundImage = `url("${img(r.x.img)}")`; im.classList.add('wait'); const on = () => im.classList.remove('wait'); im.addEventListener('load', on, { once: true }); im.addEventListener('error', on, { once: true }); }
  }
  RE.open = (id, el) => {
    if (leaving) return void setTimeout(() => RE.open(id, el), 50);
    const r = RE.route(id); if (!r || closing || (busy && !el)) return; if ($('#lightbox').hidden === false) closeBox(true);
    if (cur === r.id) { RE.menu?.(false); if (r.arg) live?.go?.(r.arg); return; } if (run) land(); const fresh = sheet.hidden, mine = asked() !== id, was = at, q = reduced ? null : source(el);
    if (!fresh) spots[at] = sheet.scrollTop;
    if (mine) { const n = fresh ? step() + 1 : at + 1; try { put(id, n); } catch { } at = n; delete spots[n]; } else at = step();
    const goingBack = !fresh && !mine && at < was, spot = goingBack ? spots[at] || 0 : 0;
    if (fresh) back = el || document.activeElement;
    live?.stop?.(); live = null; if (!fresh && !reduced) keep(); RE.lock(); cur = r.id;
    if (reduced) { sheet.hidden = false; fill(r); RE.menu?.(false); if (goingBack) sheet.scrollTop = spot; return; }
    const done = () => { dropGhost(); dropMorph(); };
    if (goingBack) { sheet.hidden = false; fill(r); $$('.rise, .wipe, [data-split]', sheet).forEach(e => e.classList.add('in')); sheet.scrollTop = spot; ghost.style.zIndex = 101; return move([to(ghost, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(34px)' }], 300, { easing: 'ease-in-out' })], done); }
    const show = wait => {
      const im = $('.sh-hero img, .mat-hero > img', sheet), tx = $$('.sh-hero h1, .sh-hero p, .sh-hero .meta, .mat-hero > div > *, .tl-head h1, .tl-head p', sheet), L = [];
      if (im) L.push(to(im, [{ scale: 1.07 }, { scale: 1 }], 1100, { delay: wait })); tx.forEach((e, i) => L.push(to(e, [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], 620, { delay: wait + 70 + i * 55 }))); return L;
    };
    /* the move starts at once. the page itself is put together a moment later, unseen, and fades in on top */
    if (q) {
      const L = grow(q, false, 560, q.colour ? 'var(--blue)' : null); L.push(to(morph, [{ opacity: 0 }, { opacity: 1 }], 110, { easing: 'linear' })); sheet.hidden = false; sheet.style.opacity = 0; sheet.replaceChildren(); sheet.className = ''; RE.menu?.(false); busy = true; const mine2 = cur;
      return void requestAnimationFrame(() => setTimeout(() => { if (cur !== mine2 || closing) return; fill(r); const t = Math.max(0, 210 - (L[0].currentTime || 0)); L.push(to(sheet, [{ opacity: 0 }, { opacity: 1 }], 300, { delay: t, easing: 'ease-out' }), ...show(t)); move(L, () => { sheet.style.opacity = ''; done(); }); }));
    }
    sheet.hidden = false; fill(r); RE.menu?.(false);
    if (ghost) move([to(ghost, [{ transform: 'none' }, { transform: 'translateY(-12%)' }], 560), to(sheet, [{ transform: 'translateY(100%)' }, { transform: 'none' }], 560), ...show(160)], done);
    else move([to(sheet, [{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'none' }], 420), ...show(60)], done);
  };
  /* where: a place on the home page. the home page moves there first, out of sight, then the page lifts away */
  RE.closeSheet = (quick, where) => {
    if (sheet.hidden || closing) return; if (run) land(); closing = true; cur = null; if (RE.clean) document.title = HOME; live?.stop?.(); live = null; const n = step(); at = 0; spots = {};
    try { if (n > 0) { leaving = 1; history.go(-n); setTimeout(home, 500); } else if (RE.clean ? asked() : location.hash) history.replaceState(null, '', base()); } catch { leaving = 0; }
    const end = () => { sheet.hidden = true; sheet.replaceChildren(); sheet.style.opacity = sheet.style.pointerEvents = ''; dropGhost(); dropMorph(); busy = closing = false; RE.unlock(); ob?.disconnect(); if (!quick && !where) back?.focus?.({ preventScroll: true }); /* Forward pressed while the page was still leaving: answer it now */ const f = late; late = null; if (f) setTimeout(f); };
    dropGhost(); if (where) RE.jump(where.el, where.offset); if (reduced || quick) return end(); sheet.style.pointerEvents = 'none'; const q = where ? null : source(back);
    if (where) return move([to(sheet, [{ transform: 'none' }, { transform: 'translateY(-100%)' }], 620, { easing: 'cubic-bezier(.65, 0, .2, 1)' })], end);
    if (!q) return move([to(sheet, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(26px)' }], 280, { easing: 'ease-in-out' })], end);
    const L = grow(q, true, 460, q.colour ? 'var(--blue)' : null); L.push(to(sheet, [{ opacity: 1 }, { opacity: 0 }], 190, { easing: 'ease-out' }), to(morph, [{ opacity: 1 }, { opacity: 0 }], q.colour ? 250 : 170, { delay: q.colour ? 200 : 330, easing: 'ease-in-out' })); move(L, end);
  };
  RE.leaveTo = (el, offset = 0) => { if (sheet.hidden) return false; RE.closeSheet(false, { el, offset }); return true; };
  RE.isClosing = () => closing;
  const home = () => { if (!leaving) return; leaving = 0; try { if (RE.route(asked())) history.replaceState(null, '', base()); } catch { } };

  /* ---- image viewer ------------------------------------------------------ */
  const box = $('#lightbox'); let lbBack;
  function closeBox(now) { RE.fade(box, false, () => { box.replaceChildren(); RE.unlock(); }, now === true); lbBack?.focus?.({ preventScroll: true }); }
  /* a photograph keeps its caption in the viewer */
  const captions = b => { const c = $$('figcaption', b.closest('.photos') || document.createElement('i')); $$('figure', box).forEach((f, i) => { if (!c[i]) return; const t = document.createElement('figcaption'); t.textContent = f.firstElementChild.alt = c[i].textContent; f.append(t); }); };
  function openBox(b) { lbBack = b; const l = b.dataset.lb.split(','); RE.fade(box, true); box.innerHTML = `<button class="sh-x" type="button">Close<b></b></button><div class="lb-row">${l.map((g, i) => `<figure><img src="${img(g)}" alt="Image ${i + 1} of ${l.length}"></figure>`).join('')}</div><div class="arrows"><button class="round" type="button" aria-label="Previous image" style="transform:scaleX(-1)">${arrow}</button><button class="round" type="button" aria-label="Next image">${arrow}</button></div>`; captions(b); $('.lb-row', box).scrollLeft = innerWidth * b.dataset.i; $('.sh-x', box).focus(); $('.sh-x', box).addEventListener('click', closeBox); RE.lock(); if (!reduced) $$('img', box)[+b.dataset.i]?.animate([{ transform: 'scale(.95)' }, { transform: 'none' }], { duration: 420, easing: EASE }); }

  RE.initSheets = () => {
    sheet.addEventListener('scroll', () => { const m = sheet.scrollHeight - sheet.clientHeight; $('.sh-prog', sheet)?.style.setProperty('--p', m ? sheet.scrollTop / m : 0); const im = $('.sh-hero img', sheet); if (im && !reduced && sheet.scrollTop < innerHeight) im.style.translate = `0 ${sheet.scrollTop * .22}px`; }, { passive: true });
    sheet.addEventListener('click', e => {
      if (e.target.closest('[data-close]')) return RE.closeSheet(); const l = e.target.closest('[data-lb]'); if (l) return openBox(l); const a = e.target.closest('[data-ask]'); if (a) return RE.enquire({ service: a.dataset.ask, message: a.dataset.msg || (cur?.startsWith('project-') ? `I saw ${sheet.getAttribute('aria-label')} on your website and have something similar in mind.` : '') });
      const g = e.target.closest('[data-goto]'); if (g) return RE.leaveTo('#' + g.dataset.goto); const t = e.target.closest('[data-try]'); if (t) { RE.leaveTo('#floor'); setTimeout(() => $(`.sws [data-i="0"][data-m="${t.dataset.try}"]`)?.click(), 900); }
    });
    document.addEventListener('keydown', e => { if (!box.hidden) { if (e.key === 'Escape') { e.stopPropagation(); return closeBox(); } if (/Arrow(Left|Right)/.test(e.key)) $('.lb-row', box).scrollBy({ left: (e.key === 'ArrowLeft' ? -1 : 1) * innerWidth, behavior: 'smooth' }); return RE.trap(box, e); } if (sheet.hidden) return; if (e.key === 'Escape') RE.closeSheet(); RE.trap(sheet, e); });
    const go = () => { const h = asked(), q = RE.route(h); if (leaving) return home(); if (q && RE.clean && location.hash) try { history.replaceState({ re: step(), id: h }, '', addr(h)); } catch { } if (q) { if (cur !== q.id || q.arg) { if (closing) { late = go; return; } if (run) land(); RE.open(h); } } else if (!sheet.hidden) RE.closeSheet(); }; addEventListener('popstate', () => { if (leaving) home(); else if (RE.clean) go(); }); addEventListener('hashchange', go); RE.boot = go;
    ['pointerdown', 'pointerenter', 'focusin'].forEach(n => document.addEventListener(n, e => { const o = e.target.closest?.('[data-open], a[href^="#"]'); if (o) RE.warm(o.dataset.open || o.getAttribute('href').slice(1)); }, { passive: true, capture: true }));
  };
})();
