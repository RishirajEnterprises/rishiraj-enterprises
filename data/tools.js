/* ------------------------------------------------------------------
   Site calculators: every rule and brand figure lives here.
   Change a number here and the calculators follow.
------------------------------------------------------------------- */
window.RE = window.RE || {};

RE.tools = [
  { id: 'sample', name: 'Window and door sample studio', short: 'Pick a design and a stone, turn it in 3D, approve it by code', own: 1, key: 'zamline jamb lining patti frame marble window door sample chamfer groove moulding mitre 45 degree approve code nano quartz caesarstone granite motto mota vitrified' },
  { id: 'room', name: 'Room viewer', short: 'See any stone on a floor, wall and counter', own: 1, key: 'visualiser visualizer see in room living kitchen bathroom facade elevation floor wall counter backsplash platform preview try' },
  { id: 'stones', name: 'Material library', short: 'Search, compare and shortlist marbles, granites and tiles', own: 1, key: 'marble granite onyx sandstone kota slate tile motto mota composite vitrified quartz terrazzo nano swatch compare price shortlist' },
  { id: 'pcc', name: 'PCC calculator', short: 'Cement, sand and gitti for any area and thickness', key: 'plain cement concrete ratio 1:4:2 bags river sand aggregate gitti wastage thickness screed bed' },
  { id: 'grout', name: 'Grout and epoxy calculator', short: 'Kilos and packs by tile size, joint and brand', key: 'epoxy grout joint filler roff myk laticrete mapei ultratech starlike kerapoxy sp-100 tile spacer' },
  { id: 'adhesive', name: 'Tile adhesive calculator', short: 'Bags for floors and walls at your bed thickness', key: 'tile adhesive floor wall 6 mm 10 mm bed notch trowel bags roff myk sika mapei vitrofix' },
  { id: 'convert', name: 'Unit converter', short: 'm³ to cft, sq m to sq ft, bigha to acre and more', key: 'volume conversion cubic metre cubic feet cft brass litre gallon area bigha katha lecha square feet length weight tonne quintal' }
];

RE.SQFT = 10.764;      /* sq ft in 1 sq m, as in the office sheet */
RE.CFT = 35.3147;      /* cu ft in 1 cu m */

RE.pcc = {
  dry: 1.54,           /* wet to dry volume */
  cement: 1440,        /* kg per cu m */
  bag: 50,             /* kg */
  wc: 0.5,             /* water to cement, by weight */
  /* cement : sand : aggregate */
  mixes: [
    { id: 'ours', r: [1, 4, 2], name: '1 : 4 : 2', note: 'Rishiraj standard' },
    { id: 'm75', r: [1, 4, 8], name: '1 : 4 : 8', note: 'M7.5, levelling course' },
    { id: 'm10', r: [1, 3, 6], name: '1 : 3 : 6', note: 'M10, under footings' },
    { id: 'm15', r: [1, 2, 4], name: '1 : 2 : 4', note: 'M15, floors' },
    { id: 'm20', r: [1, 1.5, 3], name: '1 : 1.5 : 3', note: 'M20, heavier duty' }
  ]
};

/* k = density used by the maker's coverage formula, kg per litre.
   kg per sq m = k x tile thickness x joint width x (L + W) / (L x W), all in mm */
RE.grouts = [
  { id: 'roff-e', kind: 'epoxy', brand: 'Roff', name: 'Rainbow Tile Mate Epoxy', k: 1.75, joint: [2, 15], packs: [1, 5, 20], pot: 45, walk: '24 hours', full: '3 days', clean: 'Sponge off within 30 to 45 minutes', src: 'Roff T13 data sheet', tips: ['Wait 24 hours after tile fixing.', 'Clear joints to at least two thirds of the tile thickness.', 'Mix base and hardener first, then add the filler.', 'Work between 10 and 35 °C.'] },
  { id: 'roff-s', kind: 'epoxy', brand: 'Roff', name: 'Starlike Epoxy', k: 1.55, joint: [1, 15], packs: [1, 5], pot: 60, walk: '24 hours', clean: 'Clean while wet, change water often', src: 'Roff Starlike data sheet, Sept 2022', tips: ['Mix with a drill paddle, not by hand.', 'Use the whole catalyst bag with its pack.', 'Never add water or solvent.', 'Do not cover fresh joints with cloth.'] },
  { id: 'myk-e', kind: 'epoxy', brand: 'MYK Laticrete', name: 'SP-100', k: 1.71, joint: null, packs: [1, 5, 10], pot: 45, walk: '24 hours', full: '3 days', clean: 'First wash after 30 to 45 minutes, haze off within 24 hours', src: 'MYK Laticrete SP-100 data sheet, Nov 2024', tips: ['Not for soft polished marble or delicate glazes.', 'Fill movement joints with sealant, not epoxy.', 'Keep acids away for the first 10 days.', 'Shade the area from sun while working.'] },
  { id: 'mapei-e', kind: 'epoxy', brand: 'Mapei', name: 'Kerapoxy CQ', k: 1.6, joint: [1, 0], packs: [3, 10], pot: 45, walk: '24 hours', full: '4 days', clean: 'Wash with a scouring pad and water while fresh', src: 'Mapei Kerapoxy CQ data sheet', tips: ['Work between 12 and 30 °C.', 'Joints must not be wet.', 'Fill pools only after 10 days.', 'Test first on natural stone and porous porcelain.'] },
  { id: 'ut-e', kind: 'epoxy', brand: 'UltraTech', name: 'Tilefixo Style Epoxy', k: 1.776, joint: [2, 14], packs: [1, 5], pot: 45, walk: '24 hours', full: '3 days', clean: 'First clean within 20 minutes, soap wash within 24 hours', src: 'UltraTech Tilefixo Style data sheet', tips: ['Wait 24 hours after tile fixing.', 'Do not fill damp joints.', 'No acid cleaning.', 'Keep rain and feet off for 24 hours.'] },
  { id: 'roff-c', kind: 'cement', brand: 'Roff', name: 'Rainbow Tile Mate', k: 1.75, joint: [1, 3], packs: [0.5, 1, 10], pot: 60, walk: '24 hours', full: '7 days', clean: 'Sponge off within 30 to 45 minutes', src: 'Roff T11 data sheet', tips: ['Up to 3 mm, or 6 mm with Roff Wide Additive.', 'Mix 1 kg powder with 330 to 400 g water.', 'Let the mix stand 2 to 5 minutes, then stir again.', 'Use epoxy where chemicals or standing water are expected.'] },
  { id: 'myk-c', kind: 'cement', brand: 'Laticrete', name: '1500 Sanded Grout', k: 1.8, joint: [1.5, 12], packs: [10], pot: 60, walk: '12 hours', full: '1 day', clean: 'Wipe diagonally with a damp sponge', src: 'Laticrete 1500 data sheet, Middle East', tips: ['About 2 litres of water to a 10 kg bag.', 'For joints up to 3 mm, MYK Laticrete 600 unsanded is the finer choice.', 'Pack joints full, no hollows.', 'Keep to one water dose so the colour stays even.'] },
  { id: 'mapei-c', kind: 'cement', brand: 'Mapei', name: 'Ultracolor Plus', k: 1.6, joint: [2, 20], packs: [2, 5, 23], pot: 20, walk: '3 hours', full: '1 day', clean: 'Sponge once the shine goes off', src: 'Mapei Ultracolor Plus data sheet', tips: ['Quick setting: mix only what you use in 20 minutes.', '21 to 23 parts water to 100 of powder.', 'Clear joints to two thirds of the tile thickness.', 'Do not sprinkle dry powder on filled joints.'] }
];
RE.tileSizes = [[300, 300, 8], [300, 600, 9], [600, 600, 9], [600, 1200, 9], [800, 800, 10], [800, 1600, 9], [1200, 1200, 10], [1200, 1800, 12], [1200, 2400, 9], [800, 2400, 15]];

/* Tile adhesive. rate = kg of powder per sq m for each mm of bed */
RE.adhesive = {
  /* site rule: 1 kg per sq ft on floors at 6 to 7 mm. walls at 10 to 11 mm follow the same rate */
  rule: { kgSqft: 1, at: 6.5 },
  floor: 6.5, wall: 10.5, max: 12,
  bags: [20, 25, 30, 40, 50],
  brands: [
    { id: 'house', brand: 'Rishiraj site rule', name: '1 kg per sq ft at 6 to 7 mm', rate: null, note: 'Includes back-buttering and an ordinary, slightly uneven background.', src: 'The rate our site teams plan with' },
    { id: 'roff1', brand: 'Roff', name: 'New Construction Adhesive, T01', rate: 1.2, bag: 30, note: 'Bed 3 to 12 mm. Open to foot traffic and grouting after 24 hours.', src: 'Roff NCA data sheet: 1.2 kg per sq m per mm' },
    { id: 'roff3', brand: 'Roff', name: 'Vitrofix, T03 and T04', rate: 1.21, bag: 20, note: 'For vitrified tile, large formats and natural stone.', src: 'Roff Vitrofix data sheet: 5 to 6 sq m per 20 kg at 3 mm' },
    { id: 'myk305', brand: 'MYK Laticrete', name: 'Latafix 305', rate: 1.25, bag: 20, note: 'Bed up to 12 mm. 4.4 to 4.8 litres of water per 20 kg.', src: 'MYK Latafix 305 data sheet: 55 to 60 sq ft per 20 kg at 3 mm' },
    { id: 'myk335', brand: 'MYK Laticrete', name: '335 Multipurpose', rate: 1.25, bag: 20, note: 'Bed up to 12 mm. Ask MYK before fixing engineered stone.', src: 'MYK 335 data sheet: 55 to 60 sq ft per 20 kg' },
    { id: 'sika', brand: 'Sika', name: 'SikaCeram-50 Tilofix', rate: 1.37, bag: 20, note: 'Minimum bed 3 mm. 4.6 to 5 litres of water per 20 kg.', src: 'Sika data sheet, June 2026: 50 to 55 sq ft per 20 kg at 3 mm' },
    { id: 'mapei', brand: 'Mapei', name: 'Keraflex Maxi S1', rate: 1.2, bag: 20, note: 'Flexible, for large porcelain and natural stone.', src: 'Mapei data sheet: 1.2 kg per sq m per mm' }
  ]
};

/* Converter. value = size of one unit in the base unit */
RE.units = [
  { id: 'vol', name: 'Volume', base: 'm³', start: ['m3', 1], u: [['m3', 'm³', 'cubic metre', 1], ['cft', 'cft', 'cubic feet', 0.028316846592], ['brass', 'brass', '100 cft', 2.8316846592], ['l', 'litre', 'litre', 0.001], ['yd3', 'cu yd', 'cubic yard', 0.764554857984], ['in3', 'cu in', 'cubic inch', 0.000016387064], ['gal', 'gal US', 'US gallon', 0.003785411784], ['bag', 'bags', '50 kg cement bag', 50 / 1440]] },
  { id: 'area', name: 'Area', base: 'm²', start: ['m2', 100], u: [['m2', 'm²', 'square metre', 1], ['sqft', 'sq ft', 'square feet', 0.09290304], ['sqyd', 'sq yd', 'square yard, gaj', 0.83612736], ['sqin', 'sq in', 'square inch', 0.00064516], ['lecha', 'lecha', 'Assam, 144 sq ft', 13.37803776], ['katha', 'katha', 'Assam, 2,880 sq ft', 267.5607552], ['bigha', 'bigha', 'Assam, 14,400 sq ft', 1337.803776], ['acre', 'acre', 'acre', 4046.8564224], ['ha', 'ha', 'hectare', 10000]] },
  { id: 'len', name: 'Length', base: 'm', start: ['ft', 10], u: [['m', 'm', 'metre', 1], ['ft', 'ft', 'running feet', 0.3048], ['in', 'in', 'inch', 0.0254], ['mm', 'mm', 'millimetre', 0.001], ['cm', 'cm', 'centimetre', 0.01], ['yd', 'yd', 'yard', 0.9144], ['km', 'km', 'kilometre', 1000]] },
  { id: 'wt', name: 'Weight', base: 'kg', start: ['t', 1], u: [['kg', 'kg', 'kilogram', 1], ['t', 'tonne', 'metric tonne', 1000], ['q', 'quintal', '100 kg', 100], ['bag', 'bags', '50 kg cement bag', 50], ['lb', 'lb', 'pound', 0.45359237], ['g', 'g', 'gram', 0.001]] },
  { id: 'rate', name: 'Rate', base: '₹/m²', start: ['sqft', 100], inv: 1, u: [['sqft', '₹ / sq ft', 'per square foot', 0.09290304], ['m2', '₹ / m²', 'per square metre', 1], ['sqyd', '₹ / sq yd', 'per square yard', 0.83612736]] }
];
/* bulk density, kg per cu m, for turning a volume into a truck load */
RE.bulk = [['River sand, dry', 1600], ['10 mm aggregate', 1500], ['Cement', 1440], ['PCC, set', 2400], ['Marble', 2700], ['Granite', 2650], ['Steel', 7850], ['Water', 1000]];
