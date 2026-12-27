/* The project record, from the company profile. n = project, at = city, w = our scope, a = square feet, by = who we worked for,
   id = the page that opens, now = still under way. private homes are counted by city and never named. */
window.RE = window.RE || {};
RE.record = [
{ t: 'Airports, health and education', rows: [
  { n: 'LGBI International Airport, Terminal 2', at: 'Guwahati', w: 'General contracting package', a: 225000, by: 'JD Creation, Shapoorji Pallonji and Adani Airports', id: 'project-lgbi' },
  { n: 'Assam Skill University, campus', at: 'Mangaldoi', w: 'Granite and tile', a: 120000, by: 'Mukand Group' },
  { n: 'Royal Global University, new auditorium', at: 'Guwahati', w: 'Granite and tile', a: 55000, by: 'Gyan Sagar Foundation', now: 1 },
  { n: 'Naga Hospital, exterior works', at: 'Kohima', w: 'Turnkey fit-out', a: 9500 },
  { n: 'Nagaon Nursing & Maternity Home, accommodation', at: 'Nagaon', w: 'Turnkey fit-out', a: 9500, now: 1 },
  { n: 'Nagaon Nursing & Maternity Home, rooms and reception', at: 'Nagaon', w: 'Turnkey fit-out', a: 4500, id: 'project-nagaon' },
  { n: 'AIIMS, anatomy museum', at: 'Guwahati', w: 'Turnkey fit-out', a: 1634, by: 'Ministry of Health and Family Welfare', now: 1 },
  { n: 'AIIMS, genetics research laboratory', at: 'Guwahati', w: 'Turnkey fit-out', a: 1212, by: 'Ministry of Health and Family Welfare', now: 1 }] },
{ t: 'Hotels, spas and dining', rows: [
  { n: 'JW Marriott', at: 'Kolkata', w: 'Marble and tile', a: 425000, by: 'Interkraft Turnkey Projects and Fabworth Promoters' },
  { n: 'Aniyaa Edition, boutique hotel and banquets', at: 'Guwahati', w: 'Marble and tile', a: 38000, by: 'Disha Unitech' },
  { n: 'Hyatt Regency, guest rooms', at: 'Mumbai', w: 'Civil and interior', a: 30000, by: 'Patankar Kale Constructions and Asian Hotels (West)', id: 'project-hyatt' },
  { n: 'Radisson Blu, convention centre', at: 'Guwahati', w: 'Civil and interior', a: 25000, by: 'Beryll Group and DS Group', id: 'project-radisson' },
  { n: 'Taj Lands End, luxury suites', at: 'Mumbai', w: 'Civil and interior', a: 22000, by: 'Kalpavriksha Interiors and The Indian Hotels Company', id: 'project-taj' },
  { n: 'ITC Welcomhotel, first package', at: 'Ahmedabad', w: 'General contracting package', a: 16000, by: 'City Gold Hotels', now: 1 },
  { n: 'ITC Welcomhotel, second package', at: 'Ahmedabad', w: 'General contracting package', a: 5300, by: 'City Gold Hotels', now: 1 },
  { n: 'iOSiS Spa and The Green Table restaurant', at: 'Guwahati', w: 'Turnkey fit-out', a: 10000, by: 'Chetna Restaurant', id: 'project-spa' },
  { n: 'Burger King, airport restaurant', at: 'Mumbai', w: 'General contracting package', a: 1916, by: 'NS Associates and Lite Bite Foods' }] },
{ t: 'Malls, cinemas and showrooms', rows: [
  { n: 'Prozone Mall', at: 'Coimbatore', w: 'Marble and tile', a: 726000, by: 'Alliance Mall Developers' },
  { n: 'DB City Mall', at: 'Bhopal', w: 'Marble and tile', a: 644000, by: 'Dainik Bhaskar Group' },
  { n: 'Nucleus Heights, shopping mall', at: 'Ranchi', w: 'Civil and interior', a: 145000, by: 'Arrowline Realestate' },
  { n: 'South City Mall, food court', at: 'Kolkata', w: 'Civil and interior', a: 65000, by: 'Ashish Interbuild and South City Projects', id: 'project-southcity' },
  { n: 'Adlabs Cinemas, five-screen multiplex', at: 'Noida', w: 'General contracting package', a: 26000, by: 'Adlabs Films' },
  { n: 'Bath and sanitary showroom', at: 'Guwahati', w: 'Civil and interior', a: 13000 },
  { n: 'Marble showroom', at: 'Guwahati', w: 'Civil and interior', a: 11000 }] },
{ t: 'Offices', rows: [
  { n: 'Patel Engineering, corporate office', at: 'Mumbai', w: 'General contracting package', a: 55000, by: 'Pawan Interior' },
  { n: 'Air India SATS, corporate office', at: 'Mumbai', w: 'General contracting package', a: 10000 },
  { n: 'Adlabs Films, corporate office', at: 'Mumbai', w: 'Turnkey fit-out', a: 7500 },
  { n: 'Allcargo Logistics, corporate office', at: 'Mumbai', w: 'General contracting package', a: 6500, by: 'Pawan Interior' },
  { n: 'Adlabs Films, second office', at: 'Mumbai', w: 'Turnkey fit-out', a: 3000 }] },
{ t: 'Homes and clubhouses', rows: [
  { n: 'Auspire Nivam, apartments', at: 'Guwahati', w: 'Granite and tile', a: 129000, by: 'Nirmaan and Auspire Developers', now: 1 },
  { n: 'Prakriti Bungalow, Kharguli Hills', at: 'Guwahati', w: 'Marble, tile and fit-out', a: 100000, id: 'project-prakriti' },
  { n: 'Prozone Palms, clubhouse and external areas', at: 'Coimbatore', w: 'Turnkey fit-out', a: 45000, by: 'Alliance Mall Developers' },
  { n: 'Sanganeria Nivas, duplex', at: 'Guwahati', w: 'Marble, tile and furniture', a: 35000, id: 'project-sanganeria' },
  { n: 'Aarohan Clubhouse, Shubham Infinity', at: 'Guwahati', w: 'Marble and tile', a: 20000, by: 'B.K. Planners and Subham Group', id: 'project-arohan', now: 1 },
  { n: 'Auspire Nivam, clubhouse', at: 'Guwahati', w: 'Granite and tile', a: 10000, by: 'Nirmaan and Auspire Developers', now: 1 },
  { n: 'Prozone Palms, sample flat', at: 'Coimbatore', w: 'Turnkey fit-out', a: 3500, by: 'Alliance Mall Developers' },
  { n: 'Residential duplex, Shakti Steel', at: 'Jorhat', w: 'Marble and tile', a: 5200, id: 'project-shakti' }] }
];
/* private homes: how many in each city, and how many of all of them are still under way */
RE.homes = { Dergaon: 1, Dimapur: 1, Guwahati: 23, Jorhat: 2, Kohima: 1, Kolkata: 3, Mumbai: 2, Sonari: 1, Tura: 1 };
RE.homesNow = 15;
RE.tally = () => { const L = RE.record.flatMap(g => g.rows), h = Object.values(RE.homes).reduce((a, b) => a + b, 0); return { all: L.length + h, now: L.filter(r => r.now).length + RE.homesNow, homes: h, cities: new Set([...L.map(r => r.at), ...Object.keys(RE.homes)]).size, states: 10 }; };

/* only link to projects that are on the website */
RE.record.forEach(g => g.rows.forEach(r => { if (r.id && !RE.projects.some(p => 'project-' + p.id === r.id)) delete r.id; }));
