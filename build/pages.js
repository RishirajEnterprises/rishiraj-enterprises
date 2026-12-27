/* Builds the stand-alone pages, sitemap, share pictures and home page details from the site itself. Run with the site served on 8090. */
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path');
const S=process.env.SITE.replace(/\/?$/,'/'),HERE='http://localhost:'+(process.env.PORT||8090)+'/',U='https://rishiraj.co.in/',DAY='2026-12-26',RN=' | Rishiraj Enterprises',RS=' | Rishiraj';
const P=[
['service-stone','services/marble-granite-natural-stone/','Marble, Granite & Natural Stone Work Across India'+RN,'Marble and granite flooring, staircases, wall cladding, inlay and stone restoration, templated, cut, laid and polished by our own masons. Pan-India service.','Marble, granite and natural stone work'],
['service-wood','services/woodwork-carpentry-joinery/','Woodwork, Carpentry & Joinery Contractors in India'+RN,'Doors, wall panelling, timber ceilings, reception counters, wardrobes and fixed furniture, made to approved drawings and fitted on sites across India.','Woodwork, carpentry and joinery'],
['service-turnkey','services/turnkey-construction/','Turnkey Construction Company in India'+RN,'One contract from foundation to fit-out: civil, structural, MEP, finishing, procurement, testing and handover. Turnkey construction for sites across India.','Turnkey construction'],
['service-fitout','services/interior-fit-out/','Interior Fit-Out Contractors Across India'+RN,'Flooring, wall finishes, false ceilings, partitions, doors and joinery, coordinated with electrical, HVAC, plumbing and fire. Interior fit-out across India.','Interior fit-out'],
['service-architecture','services/architecture/','Architecture & Structural Planning in India'+RN,'Concept design, structural planning, facade details and statutory drawings for commercial, hospitality and residential buildings, with approvals handled.','Architecture'],
['service-interiors','services/interior-design/','Interior Design for Homes, Hotels & Offices in India'+RS,'Space planning, material palettes, lighting plans, custom furniture and 3D walkthroughs for hospitality, corporate and residential interiors across India.','Interior design'],
['service-management','services/project-management/','Construction Project Management in India'+RN,'Site supervision, vendor checks, procurement, cost control and schedule tracking, with fixed quality checkpoints in every phase of construction.','Construction project management'],
['service-civil','services/civil-preparatory-works/','Civil & Floor Preparation Works Across India'+RN,'Surface levelling, screeds, masonry, plaster repair and waterproofing interfaces: the base work that decides how stone, tile and timber will look later.','Civil and preparatory works'],
['service-renovation','services/renovation-retrofit/','Building Renovation & Seismic Retrofit in India'+RN,'Structural upgrades, seismic strengthening, rewiring and full interior refits for ageing properties, hotels and offices, phased so live sites stay open.','Renovation and retrofit'],
['service-sustainability','services/sustainability-consulting/','Sustainable Building Consulting in India'+RN,'Passive cooling, daylight, rainwater harvesting, solar readiness and low-maintenance materials that bring down the running cost of a building.','Sustainability consulting'],
['tool-sample','tools/marble-window-door-frame-designs/','Marble Window & Door Frame Designs in 3D'+RN,'31 zamline and patti designs for windows and doors in 26 stones and tiles. Turn the sample in 3D, check the joint, get the quantity and share its code.','Marble window and door frame designs'],
['tool-pcc','tools/pcc-calculator/','PCC Calculator: Cement Bags, Sand & Gitti'+RN,'Free PCC calculator. Enter the area and thickness, pick 1:4:2, 1:4:8, 1:3:6 or your own mix, and see cement bags, sand and gitti with every step shown.','PCC calculator'],
['tool-grout','tools/grout-epoxy-calculator/','Tile Grout & Epoxy Calculator by Brand'+RN,'Work out tile grout or epoxy in kilos and packs from the tile size, joint width and depth, using the makers’ own data sheet figures for each brand.','Grout and epoxy calculator'],
['tool-adhesive','tools/tile-adhesive-calculator/','Tile Adhesive Calculator: Bags for Floor & Wall'+RN,'How many bags of tile adhesive does your floor or wall need? Set the area and the bed thickness, choose a brand and see the kilos and bags at once.','Tile adhesive calculator'],
['tool-convert','tools/unit-converter/','CFT to Brass, m³ to CFT & Sq Ft Converter'+RN,'Convert m³ to cft, cft to brass, sq m to sq ft, gaj, bigha and acre, tonnes to cement bags and more. Free construction unit converter with a quick table.','Construction unit converter'],
['pillar-design-build','handbook/design-build/','Design & Build for Turnkey Interiors in India'+RN,'How one team draws, prices and builds a turnkey interior, from the initial design to handing it over on time.','Design and build'],
['pillar-specialities','handbook/stone-and-wood-specialists/','Stone & Woodwork Specialists in India'+RN,'Marble, tile, stone and woodwork are where we are strongest, backed by specialist trade packages for complete project delivery.','Stone and woodwork specialities'],
['pillar-manpower','handbook/manpower/','Site Manpower & Project Team Structure'+RN,'Who runs a Rishiraj site: structured leadership, a dedicated on-site team and a clear path for every decision.','Manpower'],
['pillar-execution-strategy','handbook/execution-strategy/','Project Execution Strategy, Off Site to On Site'+RN,'Strategic planning, detailed preparation and a written sequence for procurement, delivery and site work.','Execution strategy'],
['pillar-quality','handbook/quality-control/','Construction Quality Control in Three Gates'+RN,'Our QA and QC system runs from the first sample to the last snag: three inspection gates, with a record for every decision.','QA and QC'],
['pillar-safety','handbook/health-safety-environment/','Construction Site Health & Safety'+RN,'Site induction, task briefings and toolbox talks, and the precautions we take with heavy slabs, sharp blades and work at height.','Health, safety and environment'],
];
const HUB=[
['services','services/','Construction, Interior & Stone Services Across India'+RS,'Ten services from one accountable team: marble and stone, joinery, turnkey construction, fit-out, architecture, interiors, project management and more.','Services','g-basalt','Ten services, one accountable team','Engage one of them, or all ten as a single turnkey scope. We work on sites across India.'],
['tools','tools/','Free Construction Calculators for Indian Sites'+RN,'Free calculators for PCC, tile adhesive, grout and epoxy, plus a unit converter and a 3D studio for marble window and door frames. No sign-up.','Site calculators','g-blue','Site sums, done in seconds','The calculators our own teams use for concrete, tile adhesive, grout and units. Free for anyone, no sign-up.'],
['handbook','handbook/','How We Run a Project: Our Site Handbook'+RN,'Design and build, specialities, manpower, execution strategy, quality control and safety: the handbook our site teams carry, open for you to read.','Handbook','g-basalt','How the work gets done, all of it','Our six pillars are written down and open to read. It is the same handbook our site teams carry.'],
['materials','materials/','Marble, Granite, Stone & Timber Guide'+RN,'Where each stone and timber comes from, how hard it is, where it works best, which finishes suit it and how to look after it.','Materials','g-marble','The materials we reach for','Where each one comes from, where it works best, how it is finished and how to look after it.'],
['engineering','engineering/','Seismic Design, Climate & Code Compliance'+RN,'Seismic-first structure, monsoon detailing, BIM coordination, material tolerances and compliance with the National Building Code of India.','Engineering','g-marble','The technical foundation behind every design','Every project moves through the same technical checks before it reaches site, regardless of scale.'],
['process','process/','Our Process, From Consultation to Handover'+RN,'What happens at each stage of a project with us and what you receive: consultation, design and planning, execution, handover and support.','Process','g-marble','From first meeting to final key handover','Four stages, and what you receive at the end of each one.'],
];
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const kindHub={service:HUB[0],tool:HUB[1],pillar:HUB[2]};
/* pages that open from the home page and have an address for sharing and refreshing, but are kept out of search engines until the details are confirmed */
global.window={RE:{}};global.RE=window.RE;for(const x of ['site','services','projects','record','materials','handbook','profile-more','tools'])require(S+'data/'+x+'.js');
/* services hidden in the dashboard get no page, and one whose words were changed there describes itself with its own words */
const BASE=JSON.parse(fs.readFileSync(require('path').join(__dirname,'baseline.json'))),cut=(t,n=155)=>{t=t.replace(/\s+/g,' ').trim();return t.length<=n?t:t.slice(0,n-1).replace(/[\s,;:.]+\S*$/,'')+'.'};
for(let i=P.length-1;i>=0;i--)if(P[i][0].startsWith('service-')){const x=RE.services.find(s=>'service-'+s.id===P[i][0]);if(!x)P.splice(i,1);else if(JSON.stringify([x.name,x.short,x.lede])!==JSON.stringify(BASE.services[x.id]))P[i]=[P[i][0],P[i][1],x.name+RN,cut(x.lede),x.name]}
const PATH=Object.fromEntries(P.map(p=>[p[0],p[1]]));
const sl=t=>t.toLowerCase().replace(/&/g,' and ').replace(/’/g,'').normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
/* these are not kept out: what they say comes straight from the company profile */
const OPEN={
'all-projects':['Project Record: 72 Projects Across India'+RN,'Airports, hotels, malls, hospitals, offices and homes we have built and fitted out: 72 of our projects in 16 Indian cities, with the scope of each.'],
'project-taj':['Taj Lands End Luxury Suites, Mumbai: Interiors'+RN,'Civil and interior works for the luxury suites at Taj Lands End, Mumbai: 22,000 sq ft of timber, marble and upholstered wall panels, with photographs.'],
'project-hyatt':['Hyatt Regency Mumbai Guest Rooms: Interiors'+RN,'Civil and interior works for guest rooms at Hyatt Regency, Mumbai: 30,000 sq ft with timber floors, fabric wall panels and glass-walled bathrooms.'],
'project-radisson':['Radisson Blu Convention Centre: Interiors'+RN,'Civil and interior works for the convention centre at Radisson Blu: a 25,000 sq ft hall in timber, stone and fabric under lantern chandeliers.']};
Object.assign(OPEN,{
'project-lgbi':['LGBI Airport Terminal 2: General Contracting'+RN,'General contracting package at LGBI International Airport Terminal 2, Guwahati: 2,25,000 sq ft beneath the Bamboo Orchid columns, with photographs.'],
'project-southcity':['South City Mall Food Court, Kolkata'+RN,'Civil and interior works for the food court at South City Mall, Kolkata: 65,000 sq ft with jali arches, indoor street fronts and feature ceilings.'],
'project-spa':['iOSiS Spa & The Green Table: Turnkey Fit-Out'+RN,'Turnkey fit-out of iOSiS Spa & Wellness and The Green Table restaurant, 5,000 sq ft each: reception, salon, treatment rooms, bar and lounge.'],
'project-nagaon':['Nagaon Nursing & Maternity Home Fit-Out'+RN,'Turnkey fit-out for Nagaon Nursing & Maternity Home: luxury rooms, reception and waiting area handed over, 9,500 sq ft of accommodation under way.'],
'project-arohan':['Aarohan Clubhouse: Marble and Tile'+RN,'Marble and tile for the luxury clubhouse at Aarohan by Shubham Infinity: a 20,000 sq ft package, under way now.']});
for(const x of RE.projects)if(BASE.projects[x.id]&&JSON.stringify([x.name,x.place,x.area,x.line])!==JSON.stringify(BASE.projects[x.id])&&OPEN['project-'+x.id])OPEN['project-'+x.id]=[x.name+RN,cut(x.line)];for(const k of Object.keys(OPEN))if(k.startsWith('project-')&&!RE.projects.some(x=>'project-'+x.id===k))delete OPEN[k];
const Q=[['all-projects','projects/','Project record','72 of our projects in 16 cities and 10 states: airports, hotels, malls, hospitals, offices and homes.','arches'],...RE.projects.map(x=>['project-'+x.id,'projects/'+(x.slug||BASE.slugs[x.id]||sl(x.name))+'/',x.name,x.line,x.img]),...RE.materials.map(x=>['material-'+x.id,'materials/'+sl(x.name)+'/',x.name,x.line,'sw_'+x.id]),...RE.capabilities.map(x=>['capability-'+x.id,'engineering/'+sl(x.name)+'/',x.title,x.line,x.img]),...RE.process.map(x=>['process-'+x.id,'process/'+sl(x.name)+'/',x.name,x.line,x.img]),['about-us','about/','Our story','Rishiraj Enterprises: turnkey fit-out, stone and wood work across India since 1985.','profile_lobby']];
/* pages whose first line is too long or too short to describe them in search results and shared links */
const SAY={"engineering/climate/":"Deep overhangs, positive drainage falls and waterproofing detailed at every roof and podium junction, for some of the heaviest rainfall in the country.","engineering/compliance/":"Design and detailing follow the National Building Code of India, with fixed site inspections and a named safety contact on every active site.","engineering/documentation/":"Structural, architectural and MEP drawings are coordinated digitally before issue, so clashes get caught on screen, not on site.","engineering/materials/":"Local stone, timber and bamboo craft beside engineered steel, glass and concrete, chosen on merit and specified to a tolerance a site crew can hit.","engineering/structural/":"Every structure we design accounts for ductile detailing, ground conditions and lateral load paths from the first structural sketch.","materials/jaisalmer-yellow/":"Jaisalmer Yellow limestone from Jaisalmer, Rajasthan: golden at noon, amber at sunset. Best for external cladding, paving and walls.","materials/walnut/":"Walnut timber: chocolate brown, long grain, endlessly calm. Best for panelling, libraries and handrails, with finishes and care.","materials/teak/":"Teak timber: oily, stable and forgiving, made for this climate. Best for doors, decks, screens and windows, with finishes and care.","materials/kota-stone/":"Kota Stone limestone from Kota, Rajasthan: quiet blue-green, hard-wearing and honest about its price. Best for corridors, verandahs and stairs.","materials/forest-green/":"Forest Green marble from Rajasthan: deep green with pale veining, at its best beside brass. For bars, fireplaces and table tops."};
const ALSO=Object.fromEntries(Q.map(q=>[q[0],q[1]]));
const COUNT=fs.existsSync(S+'js/visits.js'),WHO=Object.fromEntries([...P.map(p=>[p[1],p[0]]),...Q.map(q=>[q[1],q[0]])]);
(async()=>{
fs.writeFileSync(S+'data/pages.js','/* Addresses of the stand-alone pages. Written by the page builder. */\nwindow.RE = window.RE || {};\nRE.paths = '+JSON.stringify(PATH,null,1).replace(/\n /g,'\n  ')+';\n/* these too. most of them ask search engines to leave them out for now */\nRE.also = '+JSON.stringify(ALSO,null,1).replace(/\n /g,'\n  ')+';\n');
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await b.newPage({viewport:{width:1366,height:820}});p.on('pageerror',e=>console.log('PAGE',e.message));await p.goto(HERE,{waitUntil:'load'});await p.waitForFunction(()=>document.querySelector('#loader').classList.contains('done'));await p.waitForTimeout(500);
await p.evaluate(()=>{window.tidyUp=root=>{root.querySelectorAll('.sh-prog,.sh-bar').forEach(e=>e.remove());root.querySelectorAll('header[role]').forEach(e=>e.removeAttribute('role'));
 const swap=(e,href)=>{const a=document.createElement('a');for(const t of e.attributes)if(!['type','data-cursor','data-open','data-goto','aria-pressed'].includes(t.name))a.setAttribute(t.name,t.value);a.setAttribute('href',href);a.innerHTML=e.innerHTML;e.replaceWith(a);return a};
 root.querySelectorAll('[data-open]').forEach(e=>swap(e,RE.path(e.dataset.open)));root.querySelectorAll('button[data-ask]').forEach(e=>swap(e,'#contact'));root.querySelectorAll('[data-goto]').forEach(e=>swap(e,'#'+e.dataset.goto));root.querySelectorAll('button[data-try]').forEach(e=>{const a=swap(e,'#floor');a.removeAttribute('data-try')});
 root.querySelectorAll('[data-cursor]').forEach(e=>e.removeAttribute('data-cursor'));root.querySelectorAll('.rise,.wipe,.in').forEach(e=>{e.classList.remove('rise','wipe','in');if(!e.className)e.removeAttribute('class')});
 root.querySelectorAll('.sh-hero img').forEach(e=>{e.setAttribute('fetchpriority','high');e.removeAttribute('style');e.classList.remove('wait');if(!e.className)e.removeAttribute('class');e.alt=root.querySelector('h1').textContent});root.querySelectorAll('.sh-hero h1,.sh-hero p,.sh-hero .meta,.sh-hero').forEach(e=>e.removeAttribute('style'));
 root.querySelectorAll('.card,.sh-next').forEach(e=>{const i=e.querySelector('img'),n=e.querySelector('b');if(i&&n)i.alt=n.textContent});root.querySelectorAll('.sw-row a').forEach(e=>{const i=e.querySelector('img');if(i)i.alt=e.textContent.trim()+' sample'});return root}});
const grab=id=>p.evaluate(async id=>{RE.open(id);await new Promise(r=>setTimeout(r,id.startsWith('tool')?420:160));const s=document.querySelector('#sheet'),c=s.cloneNode(true);gsap.globalTimeline.getChildren().forEach(t=>t.progress?.(1));const r={g:s.className,h:tidyUp(c).innerHTML};RE.closeSheet(true);await new Promise(r=>setTimeout(r,620));return r},id);
const chrome=await p.evaluate(()=>{const f=document.querySelector('footer').cloneNode(true);f.querySelectorAll('[data-open]').forEach(a=>{a.href=RE.path(a.dataset.open);a.setAttribute('href',RE.path(a.dataset.open));a.removeAttribute('data-open')});f.querySelectorAll('[data-logo]').forEach(e=>e.removeAttribute('data-logo'));f.querySelectorAll('[data-year]').forEach(e=>{e.textContent=new Date().getFullYear()});return{foot:f.outerHTML,logo:RE.logoSVG(),wa:document.querySelector('#wa').outerHTML.replace('class="off" ','').replace(/ class="off"/,''),contacts:document.querySelector('[data-contacts]').innerHTML,footIn:document.querySelector('.foot-g').innerHTML,rack:document.querySelector('.rack').innerHTML,pillars:document.querySelector('.pillars').innerHTML,desk:document.querySelector('.desk').innerHTML,faq:document.querySelector('.faq-l').innerHTML}});
const home=await p.evaluate(()=>{const get=s=>tidyUp((()=>{const e=document.querySelector(s).cloneNode(true);return e})()).innerHTML;return{pillars:get('.pillars'),desk:get('.desk')}});
const data=await p.evaluate(()=>({services:RE.services.map(({id,name,short,img})=>({id,name,short,img})),materials:RE.materials,caps:RE.capabilities,process:RE.process,pillars:RE.pillars.map(({id,name,img})=>({id,name,img})),tools:RE.tools.map(({id,name,short})=>({id,name,short})),up:RE.upright,units:RE.units}));

const org={'@type':'Organization','@id':U+'#org',name:'Rishiraj Enterprises',url:U,logo:U+'assets/icons/icon-512.png'};
const menuL=[['./','Home'],...HUB.map(h=>[h[1],h[4]]),['#projects','Projects'],['#about','About'],['#contact','Contact']];
const shell=({url,title,desc,img,ld,body,on,tool,hush})=>{const depth=url.split('/').length-1,base='../'.repeat(depth);return `<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<base href="${base}">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#131416">${hush?'\n<meta name="robots" content="noindex, follow">':''}
<link rel="canonical" href="${U+url}">
<meta property="og:type" content="website">
<meta property="og:url" content="${U+url}">
<meta property="og:site_name" content="Rishiraj Enterprises">
<meta property="og:locale" content="en_IN">
<meta property="og:title" content="${esc(title.replace(/ \| Rishiraj.*$/,''))}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${U+img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" sizes="96x96" href="assets/icons/icon-96.png">
<link rel="icon" type="image/svg+xml" href="favicon.svg">
<link rel="apple-touch-icon" href="assets/icons/apple-touch-icon.png">
<link rel="preload" href="assets/fonts/jost-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/hanken-grotesk-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/base.css">
<link rel="stylesheet" href="css/home.css">
<link rel="stylesheet" href="css/sheet.css">
<link rel="stylesheet" href="css/tools.css">
<link rel="stylesheet" href="css/page.css">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':ld})}</script>
<script type="speculationrules">{"prefetch":[{"where":{"href_matches":["/","/tools/*"]},"eagerness":"moderate"}],"prerender":[{"where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":["/","/index.html","/tools/*","/assets/*"]}}]},"eagerness":"moderate"}]}</script>
</head>
<body class="pg">
<a class="skip" href="${url}#main">Skip to content</a>
<i class="pg-prog" aria-hidden="true"></i>
<header id="top">
  <a class="mark" href="./" aria-label="Rishiraj Enterprises, home">${chrome.logo}</a>
  <div class="bar">
    <nav class="quick pill" aria-label="Primary">${[['#about','About'],['services/','Services'],['#projects','Projects'],['#massing','Explore 3D'],['tools/','Tools'],['#contact','Start a project']].map(([h,n])=>`<a href="${h}"${h===on?' class="on"':''}>${n}</a>`).join('')}</nav>
    <button id="menu-btn" type="button" aria-expanded="false" aria-controls="menu"><span>Menu</span><b aria-hidden="true"></b></button>
  </div>
</header>
<div id="menu" class="g-orange" role="dialog" aria-modal="true" aria-label="Menu">
  <nav class="menu-list" aria-label="All pages">${menuL.map(([h,n])=>`<a href="${h}">${n}</a>`).join('')}</nav>
  <div class="menu-foot"><ul>${chrome.contacts}</ul></div>
</div>
${body}
${chrome.foot}
<div id="lightbox" role="dialog" aria-modal="true" aria-label="Image viewer" hidden></div>
${chrome.wa.replace('<a id="wa"','<a id="wa" class="off"')}
<div id="toast" role="status" aria-live="polite"></div>
${tool?['data/logo.js','data/site.js','data/tools.js',...(tool==='sample'?['data/profiles.js','data/stones.js']:['data/profiles.js']),'data/pages.js','js/core.js','js/share.js','js/tools.js',...(tool==='sample'?['js/sample3d.js','js/samples.js']:[])].map(s=>`<script src="${s}"></script>\n`).join(''):''}<script src="js/page.js"></script>${COUNT?`\n<script src="js/visits.js"${WHO[url]?` data-page="${WHO[url]}"`:''}></script>`:''}
</body>
</html>
`};
const crumbLD=(...l)=>({'@type':'BreadcrumbList',itemListElement:[['Home',U],...l].map(([n,u],i)=>({'@type':'ListItem',position:i+1,name:n,item:u}))});
const crumbs=l=>`<nav class="crumbs" aria-label="Breadcrumb">${[['./','Home'],...l].map(([h,n])=>`<a href="${h}">${n}</a>`).join('')}</nav>`;
const write=(url,html)=>{fs.mkdirSync(S+url,{recursive:true});fs.writeFileSync(S+url+'index.html',html.replace(/http%3A%2F%2Flocalhost%3A\d+%2F%23tool-sample-/g,'https%3A%2F%2Frishiraj.co.in%2F'+encodeURIComponent(PATH['tool-sample'])+'%3Fcode%3D'))};
for(const d of ['services','tools','handbook','materials','engineering','process','projects','about'])fs.rmSync(S+d,{recursive:true,force:true});
const pics=[];const slug=u=>u.replace(/\/$/,'').split('/').join('-');
for(const [id,url,title,desc,label] of P){const kind=id.split('-')[0],hub=kindHub[kind],r=await grab(id);let h=r.h;const cr=crumbs([[hub[1],hub[4]]]);
 if(kind==='tool'){const t=id.slice(5);if(t==='convert'){h=h.replace('<section class="sh-s wrap"><h2>More from',table()+'<section class="sh-s wrap"><h2>More from')}
  if(/<div class="tool-page">/.test(h))h=h.replace('<div class="tool-page">',`<div class="tool-page" data-tool="${t}">`);else throw 'no tool page '+id;h=h.replace(/(<header class="tl-head g-blue"><div class="wrap">)/,'$1'+cr).replace(/<canvas[^>]*><\/canvas>/g,'')}
 else h=h.replace(/(<header class="sh-hero"[^>]*>[\s\S]*?<div class="wrap">)/,'$1'+cr);
 const x=data.services.find(s=>'service-'+s.id===id)||data.pillars.find(s=>'pillar-'+s.id===id);pics.push([slug(url),x?.img||null,label,kind==='tool'?id.slice(5):null]);
 const page=U+url,main=kind==='service'?{'@type':'Service','@id':page+'#service',name:label,serviceType:label,description:desc,url:page,areaServed:{'@type':'Country',name:'India'},provider:{'@id':U+'#org'}}:kind==='tool'?{'@type':'WebApplication',name:label,description:desc,url:page,applicationCategory:'UtilitiesApplication',operatingSystem:'Any',browserRequirements:'Needs JavaScript',isAccessibleForFree:true,offers:{'@type':'Offer',price:'0',priceCurrency:'INR'},publisher:{'@id':U+'#org'}}:{'@type':'WebPage',name:label,description:desc,url:page,publisher:{'@id':U+'#org'}};
 const g=/g-[a-z]+/.exec(r.g)[0];
 write(url,shell({url,title,desc,img:`assets/share/${slug(url)}.jpg`,on:hub[1],tool:kind==='tool'?id.slice(5):null,ld:[org,crumbLD([hub[4],U+hub[1]],[label,page]),main],body:`<main id="main" class="${g}">${h}</main>`}));}
const QH={project:['#projects','Projects'],material:['materials/','Materials'],capability:['engineering/','Engineering'],process:['process/','Process']};
for(const [id,url,label,line,im] of Q){const kind=id.split('-')[0],hub=QH[kind],r=await grab(id);let h=r.h;const cr=crumbs(hub?[hub]:[]);
 h=h.replace(/(<header class="sh-hero"[^>]*>[\s\S]*?<div class="wrap">)/,'$1'+cr).replace(/(<header class="mat-hero">[\s\S]*?<div>)/,'$1'+cr);
 if(kind==='project')h=h.replace(/data-ask="[^"]*"/g,m=>m+` data-msg="${esc(`I saw ${label} on your website and have something similar in mind.`)}"`);
 if(id==='about-us'){const y=new Date().getFullYear()-1985;h=h.replace(new RegExp(`alt="${y} years`,'g'),'alt="Years').replace(new RegExp(`(>)${y}(<| years)`,'g'),`$1<span data-since>${y}</span>$2`)}
 if(!/class="crumbs"/.test(h))throw 'no crumbs '+id;pics.push([slug(url),im,label,null]);
 write(url,shell({url,title:OPEN[id]?.[0]||label+RN,desc:OPEN[id]?.[1]||SAY[url]||line,img:`assets/share/${slug(url)}.jpg`,on:hub?.[0]||(id==='all-projects'?'#projects':''),hush:!OPEN[id],ld:[org,crumbLD(...(hub?[[hub[1],U+(hub[0][0]==='#'?'projects/':hub[0])]]:[]),[label,U+url]),...(OPEN[id]?[{'@type':id==='all-projects'?'CollectionPage':'WebPage',name:label,description:OPEN[id][1],url:U+url,primaryImageOfPage:{'@type':'ImageObject',url:U+'assets/img/'+im+'.webp'},publisher:{'@id':U+'#org'}}]:[])],body:`<main id="main" class="${/g-[a-z]+/.exec(r.g)[0]}">${h}</main>`}));}
function table(){const v=data.units.find(u=>u.id==='vol').u,a=data.units.find(u=>u.id==='area').u,f=(l,k)=>l.find(x=>x[0]===k)[3],n=(x,d=2)=>x.toLocaleString('en-IN',{maximumFractionDigits:d});const L=[['1 brass','100 cft',n(f(v,'brass'),3)+' m³'],['1 m³',n(1/f(v,'cft'))+' cft',n(1/f(v,'brass'),3)+' brass'],['1 cft',n(f(v,'cft'),4)+' m³',n(f(v,'cft')*1000)+' litres'],['10 m³',n(10/f(v,'cft'),1)+' cft',n(10/f(v,'brass'))+' brass'],['1 sq m',n(1/f(a,'sqft'))+' sq ft',n(1/f(a,'sqyd'),3)+' sq yd (gaj)'],['1 sq yd (gaj)','9 sq ft',n(f(a,'sqyd'),3)+' sq m'],['1 acre',n(f(a,'acre')/f(a,'sqft'),0)+' sq ft',n(f(a,'acre'),0)+' sq m'],['1 hectare',n(f(a,'ha')/f(a,'acre'),3)+' acres','10,000 sq m'],['1 tonne of cement','20 bags of 50 kg','1,000 kg']];
 return `<section class="sh-s g-marble tl-how" data-extra><div class="wrap sh-two"><div><h2>The ones asked most on site</h2><p class="mut">One brass is 100 cubic feet everywhere in India. A bigha is not: its size changes from state to state, and the converter above uses the Assam bigha of 14,400 sq ft.</p></div><div class="tl-tab" tabindex="0" role="region" aria-label="Common site conversions"><table><thead><tr><th scope="col">Measure</th><th scope="col">Equals</th><th scope="col">Also</th></tr></thead><tbody>${L.map(r=>`<tr>${r.map((c,i)=>i?`<td>${c}</td>`:`<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div></div></section>`}
const pick=n=>data.up.includes(n);
const cards=(kind,L)=>`<div class="cards">${L.map((x,i)=>`<a class="card" href="${PATH[kind+'-'+x.id]}"><img src="assets/img/${x.img}.webp" alt="${esc(x.name)}" ${i?i>1?'loading="lazy" ':'':'fetchpriority="high" '}width="1120" height="700"><span><b>${esc(x.name)}</b>${esc(x.short||'')}</span></a>`).join('')}</div>`;
const ticks=l=>`<ul class="ticks">${l.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`;
const cta=`<section class="g-orange"><div class="wrap sh-cta"><h2>Tell us what you need built</h2><a class="btn btn-hot" href="#contact" data-ask="General consultation">Start a project</a></div></section>`;
const BODY={
 services:()=>`<section class="wrap" style="padding-bottom:clamp(64px,9vw,150px)">${cards('service',data.services)}</section>${cta}`,
 tools:()=>`<section class="wrap" style="padding-bottom:clamp(50px,6vw,90px)"><div class="desk">${home.desk}</div></section><section class="g-basalt sh-s"><div class="wrap sh-two"><h2>Window and door sample studio</h2><div class="sh-prose"><p>31 zamline and patti designs in 26 stones and tiles. Turn the sample in 3D, zoom into the joint, then approve it by its code.</p><p><a class="btn btn-hot" href="${PATH['tool-sample']}">Open the sample studio</a></p></div></div></section>`,
 handbook:()=>`<section class="wrap" style="padding-bottom:clamp(64px,9vw,150px)"><div class="pillars">${home.pillars.replace(/<h3>/g,'<h3 aria-level="2">')}</div></section>`,
 materials:()=>`<div class="wrap" style="padding-bottom:clamp(64px,9vw,150px)">${data.materials.map((m,i)=>`<section class="pg-mat" id="${m.id}"><img src="assets/img/sw_${m.id}.webp" alt="${esc(m.name)} sample"${i?'':' fetchpriority="high"'}${i>1?' loading="lazy"':''} width="600" height="600"><div class="t"><h2>${esc(m.name)}</h2><p class="lead">${esc(m.line)}</p><dl class="rows">${[['Family',m.kind],['Origin',m.from],['Hardness',/Janka/.test(m.mohs)?m.mohs:m.mohs+' on the Mohs scale'],['Best for',m.use],['Finishes',m.finish],['Care',m.care]].map(([k,v])=>`<div><dt class="mut">${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl><p>${esc(m.note)}</p></div></section>`).join('')}</div>${cta}`,
 engineering:()=>`<div class="wrap" style="padding-bottom:clamp(64px,9vw,150px)">${data.caps.map(c=>`<section class="pg-step" id="${c.id}"><p class="t">${esc(c.tag)}</p><div class="sh-two"><h2>${esc(c.title)}</h2><div class="sh-prose"><p>${esc(c.line)}</p></div></div><div class="rows">${c.points.map(([a,b])=>`<div><h3>${esc(a)}</h3><p>${esc(b)}</p></div>`).join('')}</div></section>`).join('')}</div>${cta}`,
 process:()=>`<div class="wrap" style="padding-bottom:clamp(64px,9vw,150px)">${data.process.map((c,i)=>`<section class="pg-step" id="${c.id}"><div class="sh-two"><h2>${i+1}. ${esc(c.name)}</h2><div class="sh-prose"><p>${esc(c.line)}</p></div><h3 class="h-m">What happens</h3>${ticks(c.more)}<h3 class="h-m">What you receive</h3><ul class="chips" style="margin:0">${c.out.map(o=>`<li>${esc(o)}</li>`).join('')}</ul></div></section>`).join('')}</div>${cta}`};
const HP={services:'stair',tools:null,handbook:'site',materials:'slab_pol',engineering:'model',process:'duplex'};
for(const [k,url,title,desc,label,g,h1,lead] of HUB){pics.push([slug(url),HP[k],label,HP[k]?null:'hub']);const kids=P.filter(x=>x[1].startsWith(url)&&x[1]!==url);
 write(url,shell({url,title,desc,img:`assets/share/${slug(url)}.jpg`,on:url,ld:[org,crumbLD([label,U+url]),{'@type':'CollectionPage',name:label,description:desc,url:U+url,publisher:{'@id':U+'#org'},...(kids.length?{mainEntity:{'@type':'ItemList',itemListElement:kids.map((x,i)=>({'@type':'ListItem',position:i+1,name:x[4],url:U+x[1]}))}}:{})}],body:`<main id="main" class="${g}"><header class="pg-head"><div class="wrap">${crumbs([])}<h1 class="h-l">${h1}</h1><p class="lead">${lead}</p></div></header>${BODY[k]()}<nav class="${g==='g-basalt'?'g-marble':'g-basalt'} sh-s" aria-label="More pages"><div class="wrap"><h2>More to read</h2><div class="pg-all">${HUB.filter(x=>x[0]!==k).map(x=>`<a href="${x[1]}">${x[4]}</a>`).join('')}<a href="#projects">Projects</a><a href="#contact">Contact</a></div></div></nav></main>`}));}

/* not-found page */
fs.writeFileSync(S+'404.html',shell({url:'',title:'Page not found'+RN,desc:'That page has moved or never existed. Here is where to go next.',img:'assets/img/share.jpg',on:'',ld:[org],body:`<main id="main" class="g-blue"><header class="pg-head" style="min-height:72svh"><div class="wrap"><h1 class="h-l">This drawing is not in the set</h1><p class="lead">The page you asked for has moved or never existed. Try one of these.</p><div class="pg-all"><a href="./">Home</a>${HUB.map(x=>`<a href="${x[1]}">${x[4]}</a>`).join('')}<a href="#projects">Projects</a><a href="#contact">Contact</a></div></div></header></main>`}).replace(/<base href="[^"]*">/,'<base href="/">').replace(/<link rel="canonical"[^>]*>\n/,'<meta name="robots" content="noindex">\n').replace(/<script type="application\/ld\+json">.*?<\/script>\n/,'').replace(/<meta property="og:[^>]*>\n/g,'').replace('href="#main">Skip','href="404.html#main">Skip'));

/* sitemap: real addresses only */
const shots=u=>[...new Set([...fs.readFileSync(S+u+'index.html','utf8').matchAll(/="(assets\/img\/[\w.-]+\.(?:webp|jpg))/g)].map(m=>m[1]))].filter(f=>!/share\.jpg/.test(f)&&fs.existsSync(S+f)).slice(0,24),film=()=>`<video:video><video:thumbnail_loc>${U}assets/img/share.jpg</video:thumbnail_loc><video:title>Rishiraj Enterprises: spaces built to last, designed to be felt</video:title><video:description>A short film: a line becomes a drawing, the drawing becomes a building, and the building fills with light.</video:description><video:content_loc>${U}assets/video/story.mp4</video:content_loc></video:video>`;
const siteMap=()=>fs.writeFileSync(S+'sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n'+['',...HUB.map(h=>h[1]),...P.map(x=>x[1]),...Q.filter(q=>OPEN[q[0]]).map(q=>q[1])].map(u=>`  <url><loc>${U+u}</loc><lastmod>${DAY}</lastmod>${shots(u).map(f=>`<image:image><image:loc>${U+f}</image:loc></image:image>`).join('')}${u?'':film()}</url>`).join('\n')+'\n</urlset>\n');

/* home page: details for search engines, and the first copy of the lists for readers without scripts */
let s=fs.readFileSync(S+'index.html','utf8');
const homeLD=[{...org,image:U+'assets/img/share.jpg',description:'Architecture, interior design, marble and stone work, joinery and turnkey construction, working across India since 1985.',foundingDate:'1985',email:'info@rishiraj.co.in',telephone:'+917890495650',address:{'@type':'PostalAddress',addressCountry:'IN'},areaServed:{'@type':'Country',name:'India'},knowsAbout:data.services.map(x=>x.name),contactPoint:[{'@type':'ContactPoint',contactType:'sales',telephone:'+917890495650',email:'info@rishiraj.co.in',areaServed:'IN'},{'@type':'ContactPoint',contactType:'customer service',telephone:'+919101792945',areaServed:'IN'}],hasOfferCatalog:{'@type':'OfferCatalog',name:'Services',itemListElement:P.filter(x=>x[0].startsWith('service')).map(x=>({'@type':'Offer',itemOffered:{'@type':'Service',name:x[4],url:U+x[1],areaServed:{'@type':'Country',name:'India'}}}))}},{'@type':'WebSite','@id':U+'#site',url:U,name:'Rishiraj Enterprises',inLanguage:'en-IN',publisher:{'@id':U+'#org'}},{'@type':'VideoObject',name:'Rishiraj Enterprises: spaces built to last, designed to be felt',description:'A short film: a line becomes a drawing, the drawing becomes a building, and the building fills with light.',thumbnailUrl:U+'assets/img/share.jpg',contentUrl:U+'assets/video/story.mp4',uploadDate:DAY+'T09:00:00+05:30',publisher:{'@id':U+'#org'}}];
s=s.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,()=>`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':homeLD})}</script>`);
const pre=(cls,attrs,html)=>{const re=new RegExp(`(<div class="${cls}"${attrs}>)(?:<!--pre-->[\\s\\S]*?<!--/pre-->)?(</div>)`);if(!re.test(s))throw 'no '+cls;s=s.replace(re,(m,a,c)=>`${a}<!--pre-->${html.replace(/ rise(?= |")/g,'')}<!--/pre-->${c}`)};
pre('rack','',chrome.rack);pre('pillars','',chrome.pillars);pre('desk','',chrome.desk);pre('faq-l','',chrome.faq);pre('wrap foot-g','',chrome.footIn);
s=s.replace(/(<div id="loader"[^>]*>)<div data-logo>[\s\S]*?<\/div>/,(m,a)=>a+'<div data-logo>'+chrome.logo+'</div>');
fs.writeFileSync(S+'index.html',s);siteMap();

console.log(P.length+HUB.length+Object.keys(OPEN).length,'pages for search engines,',Q.length-Object.keys(OPEN).length,'more; home page',(s.length/1024).toFixed(0)+'K');await b.close()})().catch(e=>{console.log('FATAL',e);process.exit(1)});