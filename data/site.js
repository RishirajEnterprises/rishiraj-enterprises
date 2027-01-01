/* ------------------------------------------------------------------
   Rishiraj Enterprises · company facts used across the whole site.
   Change a value here and it changes everywhere.
------------------------------------------------------------------- */
window.RE = window.RE || {};

RE.site = {
  name: 'Rishiraj Enterprises',
  since: 1985,
  city: 'Guwahati',
  tagline: 'Spaces built to last, designed to be felt',
  emails: ['info@rishiraj.co.in', 'rishirajenterprisesindia@gmail.com'],
  phones: [
    { label: 'Mobile', show: '+91 78904 95650', tel: '+917890495650' },
    { label: 'Studio', show: '+91 91017 92945', tel: '+919101792945' },
    { label: 'Landline', show: '+91 36131 33683', tel: '+913613133683' }
  ],
  whatsapp: '917890495650',
  formAction: 'https://formsubmit.co/rishirajenterprisesindia@gmail.com',
  hours: { days: [1, 2, 3, 4, 5, 6], open: 10, close: 18.5, text: 'Mon to Sat, 10:00 AM to 6:30 PM' },
  map: 'https://www.google.com/maps/search/?api=1&query=Guwahati%2C+Assam',
  /* add a full address to show the icon in the footer */
  social: { instagram: '', linkedin: '', facebook: '' }
};
/* pictures that also exist as name_p.webp, an upright crop for phones */
RE.upright = ['terminal', 'spa', 'spa2', 'foodcourt', 'lobby', 'villa', 'clubhouse', 'duplex', 'raw', 'library', 'nursing', 'campus', 'site', 'model', 'stair', 'office', 'slab_pol', 'slab_raw', 'arches', 'taj', 'hyatt', 'radisson', 'prakriti', 'lgbi', 'iosis', 'southcity', 'sanganeria'];
RE.years = () => new Date().getFullYear() - RE.site.since;

RE.stats = [
  { n: () => RE.years(), suffix: '', label: 'years in practice', note: 'Established in 1985' },
  { n: () => 25, suffix: 'M+', label: 'square feet built', note: 'Hospitality, corporate, residential and public interiors' },
  { n: () => 1200, suffix: '+', label: 'skilled people', note: 'Masons, joiners, supervisors, engineers and designers' },
  { n: () => 500, suffix: '+', label: 'happy clients', note: 'Developers, hoteliers, institutions and homeowners' },
  { n: () => 45, suffix: '', label: 'design awards', note: 'For architecture, interiors and craft' }
];

RE.ribbon = ['Marble and stone', 'Woodwork and joinery', 'Turnkey construction', 'Interior fit-out', 'Architecture', 'Seismic-rated structures', 'Since 1985', 'Pan India'];

/* captions for the opening film; t = position in the film, 0 to 1 */
RE.filmStages = [
  { t: 0.00, k: 'Drawing', lvl: 0 },
  { t: 0.14, k: 'Foundation', lvl: 0.35, h: 'Set out to the millimetre, then poured', p: 'Gridlines, levels and access are fixed on site before a single bag of cement is opened.' },
  { t: 0.28, k: 'Frame', lvl: 3.5, h: 'A frame that expects the ground to move', p: 'Columns, beams and slabs are detailed for Zone V, the highest seismic category in India.' },
  { t: 0.48, k: 'Stone', lvl: 6.7, h: 'Stone, matched slab by slab', p: 'Every panel is numbered, dry-laid for vein direction and set to a joint you can check with a gauge.' },
  { t: 0.62, k: 'Timber', lvl: 6.98, h: 'Timber, cut and fitted by our own joiners', p: 'Screens, doors and ceilings leave the workshop only after a trial fit.' },
  { t: 0.74, k: 'Glass', lvl: 8.4, h: 'Glass, services, then silence', p: 'Glazing closes the building. Electrical, HVAC, plumbing and fire are tested before anyone sees a finish.' },
  { t: 0.92, k: 'Handover', lvl: 8.52, h: 'Lights on, keys over', p: 'Snags closed, documents signed, and one person to call for the first year.' }
];

RE.process = [
  { id: 'consultation', name: 'Consultation', img: 'model', line: 'We visit the site, assess soil and access conditions, and confirm feasibility against your brief, budget and timeline before any design work begins.',
    more: ['Client brief and scope: what the space must do, who uses it and what it can cost.', 'Site survey: dimensions, levels, access, storage, lifting routes and work-front readiness.', 'Contract review: BOQ, specifications, approved drawings, finish schedules and who owns each interface.', 'A written list of inclusions, exclusions and open questions, so nothing is assumed.'], out: ['Site survey record', 'Feasibility note', 'Scope and exclusions list'] },
  { id: 'design', name: 'Design & Planning', img: 'model', line: 'Concept drawings, 3D massing and material selection, refined with you and checked against statutory and structural requirements until every detail is signed off.',
    more: ['Concept design, then 3D massing you can walk around before details are drawn.', 'Shop drawings and details for stone, joinery, ceilings and services.', 'Samples and a benchmark mock-up, approved before bulk procurement.', 'A micro-level schedule with long-lead stone, veneer and hardware identified first.', 'Value engineering: the same intent, achieved with less waste or fewer trades.'], out: ['Drawing register', 'Approved sample board', 'Execution programme'] },
  { id: 'execution', name: 'Execution', img: 'site', line: 'In-house project managers and vetted contractors keep construction on schedule, with weekly site reports, safety checks and scheduled inspection visits.',
    more: ['Site establishment, induction, permits and safe material storage.', 'Line-out marking, base readiness and trade-wise installation in agreed sequence.', 'Daily reports: manpower, active work fronts, quantity completed, issues and next-day plan.', 'Weekly review of planned against actual progress, with recovery actions written down.', 'Stage inspections at three gates: material approval, material receipt and completed work.'], out: ['Daily progress report', 'Weekly review minutes', 'Inspection requests'] },
  { id: 'handover', name: 'Handover & Support', img: 'duplex', line: 'A final walkthrough, snag-list closure, and a maintenance point of contact for the first year after handover.',
    more: ['Internal inspection and de-snagging before you are invited in.', 'Joint final inspection, with every agreed snag closed and recorded.', 'Final cleaning and protection of stone, timber and glass.', 'A close-out file: approved materials, inspection records, as-built drawings, warranties and care instructions.'], out: ['Signed completion certificate', 'As-built drawings', 'Care guide'] }
];

RE.capabilities = [
  { id: 'structural', name: 'Structural', title: 'Seismic-first structural design', tag: 'Zone V · IS 1893', img: 'site',
    line: 'Assam and the wider Northeast sit within India\u2019s highest seismic hazard classification. Every structure we design accounts for ductile detailing, ground conditions and lateral load paths from the first structural sketch, not as a compliance step added later.',
    points: [['Strong column, weak beam', 'Hinges form in beams first, so a storey bends before it can collapse.'], ['Ductile detailing', 'Closely spaced ties at column ends and beam junctions, checked before every pour.'], ['Regular plan, clear load path', 'Mass and stiffness are balanced on plan so the building does not twist.'], ['Non-structural anchorage', 'Stone cladding, ceilings and tall joinery are fixed for movement, not only for weight.']] },
  { id: 'climate', name: 'Climate', title: 'Engineered for the monsoon', tag: 'Humid subtropical', img: 'clubhouse',
    line: 'Deep overhangs, positive drainage falls, and waterproofing detailed at every roof and podium junction: standard practice in a region that sees some of the heaviest rainfall in the country. Passive cross-ventilation reduces reliance on mechanical cooling for most of the year.',
    points: [['Roofs that shed', 'Overhangs keep driven rain off joinery and stone, and shade the glass in April.'], ['Falls you can measure', 'Wet areas and terraces are set to a fall and flood-tested before finishes go down.'], ['Junctions first', 'Upstands, drip grooves, sills and expansion joints are drawn at full size.'], ['Air that moves', 'Openings on opposite faces, high-level vents and stair shafts that pull warm air out.']] },
  { id: 'documentation', name: 'Documentation', title: 'Modelled before it\u2019s built', tag: 'BIM-coordinated', img: 'model',
    line: 'Structural, architectural and MEP drawings are coordinated digitally before issue, so clashes between a beam and a duct get caught on screen, not on site. Clients typically walk through an interactive 3D massing study before detailed design begins.',
    points: [['One current set', 'Drawing, RFI, submittal and shop-drawing registers show the latest revision to everyone.'], ['Clash checks', 'Beam, duct, pipe and ceiling levels are resolved in the model.'], ['Method statements', 'How each trade will be installed is written, reviewed and briefed.'], ['Constraint log', 'Open interfaces have an owner and a date.']] },
  { id: 'materials', name: 'Materials', title: 'Regional materials, engineered tolerances', tag: 'Local + engineered', img: 'library2',
    line: 'Local stone, timber and Assam\u2019s long tradition of bamboo craft sit alongside engineered steel, glass and concrete, chosen on merit for each application, sourced where the quality-to-cost ratio actually works, and specified to a tolerance a site crew can hit.',
    points: [['Stone', 'Batch, shade and vein matched by floor, zone or room.'], ['Timber', 'Moisture and storage condition checked before cutting; grain direction drawn.'], ['Bamboo', 'Treated, graded and jointed so a craft tradition performs like an engineered one.'], ['Hardware', 'Scheduled by door and drawer, sampled before purchase.']] },
  { id: 'compliance', name: 'Compliance', title: 'Built to code, inspected on schedule', tag: 'NBC-aligned', img: 'terminal2',
    line: 'Design and detailing follow the National Building Code of India, with a fixed site-inspection cadence and a named safety point of contact on every active site, including projects executed inside live, operating buildings.',
    points: [['Approvals', 'Statutory drawings and municipal liaison handled inside the architecture scope.'], ['Permits to work', 'Height, hot work and live-area work start only with a signed permit.'], ['Labour law', 'Wages, provident fund, state insurance and contract labour requirements tracked per site.'], ['Live buildings', 'Phasing, night shifts, dust control and segregated access agreed with operations.']] }
];

RE.values = ['Integrity', 'Safety', 'Quality', 'Coordination', 'Transparency', 'Ownership', 'Timely communication'];

RE.leaders = [
  { name: 'Rajesh M. Suthar', role: 'Chairman & Managing Director', img: 'rajesh', bio: 'Rajesh sets the direction of the company and the standard of finish it is held to. Client relationships, major commissions and stone selection sit with him.' },
  { name: 'Hanuman M. Suthar', role: 'Director', img: 'hanuman', bio: 'Hanuman oversees execution: site mobilisation, trade supervision, safety and the masons, joiners and engineers who make up the workforce.' }
];

RE.timeline = [
  [1985, 'A workshop in Guwahati', 'The company begins with stone and wood work, one house at a time.'],
  [1989, 'First full fit-out', 'Turnkey interiors become the core of the business: one contract from drawing to handover.'],
  [1998, 'Institutional work', 'Hospitals and public buildings bring formal quality plans, inspection requests and safety records.'],
  [2007, 'Hospitality', 'Hotels, spas and restaurants, many of them renovated while open.'],
  [2015, 'Pan India', 'Teams travel with the client: retail and food courts beyond the Northeast.'],
  [2021, 'Digital coordination', 'BIM coordination and an ERP platform give clients a daily view of progress.'],
  [2025, 'Forty years', 'Airport interiors, clubhouses and campuses, with more than 1,200 skilled people on site.']
];

RE.clients = [
  ['Reliance Industries', 'reliance', 'l'], ['Tata', 'tata', 'l'], ['Marriott Hotels', 'marriott', 'l'], ['Infosys', 'infosys', 'l'],
  ['Raymond Realty', 'raymond', 'd'], ['Mahindra', 'mahindra', 'l'], ['Tanishq', 'tanishq', 'l'], ['NVIDIA', 'nvidia', 'l'],
  ['Burger King', 'burgerking', 'l'], ['Aditya Birla Group', 'birla', 'l'], ['Royal Global University', 'rgu', 'd'], ['Qualcomm', 'qualcomm', 'l'],
  ['Levi’s', 'levis', 'l'], ['Kalyan Jewellers', 'kalyan', 'l'], ['Pidilite', 'pidilite', 'l'], ['Muthoot Finance', 'muthoot', 'l'],
  ['Subham Group', 'subham', 'd'], ['GIVA', 'giva', 'l'], ['IPSA', 'ipsa', 'l'], ['Killer', 'killer', 'l'],
  ['LinkedIn', 'linkedin', 'l'], ['Protech Group', 'protech', 'd'], ['Auspire Developers', 'auspire', 'l'], ['iosis Spa and Salon', 'iosis', 'l'],
  ['Nagaon Nursing and Maternity Home', 'nagaon', 'l']
];

RE.reviews = [
  { q: 'Rishiraj delivered our lobby renovation on time without disrupting daily hotel operations. The finish quality matched the brief exactly.', who: 'General Manager', role: 'Radisson Blu, Guwahati', img: 'lobby' },
  { q: 'Their team managed approvals, contractors and timelines for our residential tower without a single missed milestone.', who: 'Project Director', role: 'Auspire Developers', img: 'duplex' },
  { q: 'We\u2019ve worked with Rishiraj across three commercial sites now. Consistent quality and honest communication every time.', who: 'Operations Head', role: 'Subham Group', img: 'office' },
  { q: 'The interior fit-out for our terminal expansion was completed within a live, operating environment with zero safety incidents.', who: 'Infrastructure Lead', role: 'Guwahati Airport, LGBI Terminal 2', img: 'terminal' },
  { q: 'Precise drawings, realistic timelines, and a team that actually shows up on-site. Rare combination in this market.', who: 'Facilities Manager', role: 'Corporate Client', img: 'foodcourt' },
  { q: 'From concept to handover, they treated our budget like it was their own. That kind of care shows in the final build.', who: 'Homeowner', role: 'The Onyx Villa', img: 'villa' }
];

RE.faq = [
  ['How long does a typical project take?', 'A residential interior fit-out usually runs 8 to 14 weeks. Full turnkey construction projects range from 6 months to 2 years depending on scale and approvals. The planner above gives a range for your size and scope.'],
  ['Do you handle approvals and licensing?', 'Yes. Our team manages statutory drawings, municipal approvals and liaison work as part of the architecture scope, so you don\u2019t have to coordinate it separately.'],
  ['Can you take over a project mid-construction?', 'We regularly step into stalled or handed-off projects. We start with a site and drawing audit before quoting on the remaining scope.'],
  ['What areas do you serve?', 'We serve clients across India, from concept through delivery. Site teams, supervision and materials are mobilised to wherever the project is.'],
  ['Do you provide 3D visualisation before construction begins?', 'Yes. Every project is coordinated digitally before issue, and most clients walk through an interactive 3D massing study during design, similar to the explorer on this page, before detailed drawings are finalised.'],
  ['What building codes and standards do you follow?', 'All structural and architectural work follows the National Building Code of India and the relevant seismic provisions of IS 1893 for this region\u2019s hazard classification, alongside local municipal building bye-laws.'],
  ['Can we hire you only for marble or only for joinery?', 'Yes. Stone and wood are our two oldest trades and either can be engaged as a separate package, with its own drawings, quality plan and supervision.'],
  ['We already have materials. Will you work labour-only?', 'Yes. Under a labour-only contract you or your main contractor supply approved materials and we provide installation labour, site supervision and workmanship for the defined package.'],
  ['How will we know what is happening on site?', 'You get a daily report, a weekly review and access to a client portal that shows progress against programme, procurement status, inspections and open snags.'],
  ['Do you work inside buildings that stay open?', 'Often. Hotels, hospitals, offices and an airport terminal have stayed in operation around us. Work is phased, dust is contained, and noisy tasks move to agreed hours.'],
  ['How are changes to the scope handled?', 'Extra items, omissions and variations are recorded with a quantity, a rate and a written approval before the work is done, so the final bill has no surprises.'],
  ['What happens after handover?', 'You receive a close-out file with approved materials, inspection records, warranties and care instructions, and a named contact for maintenance during the first year.']
];

/* Company details from the dashboard */
Object.assign(RE.site, {"emails":["info@rishiraj.co.in","rishirajenterprisesindia@gmail.com"],"phones":[{"tel":"+917890495650","show":"+91 78904 95650","label":"Mobile"},{"tel":"+919101792945","show":"+91 91017 92945","label":"Studio"},{"tel":"+913613133683","show":"+91 36131 33683","label":"Landline"},{"tel":"+917340392440","show":"+91 73403 92440","label":"Mobile 2"}],"whatsapp":"917890495650","hours":{"days":[1,2,3,4,5,6],"open":10,"text":"Mon to Sat, 10:00 AM to 6:30 PM","close":18.5},"social":{"facebook":"https://www.facebook.com/RishirajGroup/","linkedin":"","instagram":""},"since":1985});
RE.stats = [{"n":null,"note":"Established in 1985","label":"years in practice","suffix":""},{"n":25,"note":"Hospitality, corporate, residential and public interiors","label":"square feet built","suffix":"M+"},{"n":1200,"note":"Masons, joiners, supervisors, engineers and designers","label":"skilled people","suffix":"+"},{"n":500,"note":"Developers, hoteliers, institutions and homeowners","label":"happy clients","suffix":"+"},{"n":45,"note":"For architecture, interiors and craft","label":"design awards","suffix":""}].map(s => ({ ...s, n: s.n === null ? () => RE.years() : () => s.n }));
