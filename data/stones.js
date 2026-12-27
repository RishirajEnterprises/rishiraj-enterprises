/* Stones and tiles offered in the sample studio. The picture for each is assets/slabs/<id>.webp,
   a seamless 900 x 900 mm piece of slab. printed = pattern is only on the face, so cut edges show the body. */
window.RE = window.RE || {};
RE.sampleFamilies = [["marble","Marble"],["granite","Granite"],["mota","15 mm composite tile (mota)"],["vitrified","10 mm vitrified"],["nano","Nano white"],["quartz","Quartz, Caesarstone type"]];
RE.sampleThick = {"marble":[[16,18,20],18],"granite":[[16,18,20],18],"mota":[[15],15],"vitrified":[[10],10],"nano":[[16,18,20],18],"quartz":[[15,20],20]};
RE.sampleFinish = {"marble":["P","H","L"],"granite":["P","H","L"],"mota":["P","H"],"vitrified":["P","H"],"nano":["P"],"quartz":["P","H"]};
RE.sampleStones = [
  {"id":"ST","name":"Statuario","fam":"marble","line":"White ground, bold graphite veins.","avg":"#ecebe9"},
  {"id":"CG","name":"Calacatta Gold","fam":"marble","line":"Warm white with grey and honey veins.","avg":"#ece8df"},
  {"id":"MK","name":"Makrana White","fam":"marble","line":"Dense Rajasthan white, faint grey cloud.","avg":"#edede9"},
  {"id":"CR","name":"Carrara","fam":"marble","line":"Cool grey-white with feathered veins.","avg":"#d6dadc"},
  {"id":"BT","name":"Botticino Beige","fam":"marble","line":"Cream with fine brown hairlines.","avg":"#dbccb9"},
  {"id":"AG","name":"Armani Grey","fam":"marble","line":"Taupe grey with white lightning.","avg":"#736c64"},
  {"id":"ED","name":"Emperador Dark","fam":"marble","line":"Chocolate brown, pale webbing.","avg":"#483022"},
  {"id":"NM","name":"Nero Marquina","fam":"marble","line":"Black with white veins.","avg":"#1a1a1b"},
  {"id":"UG","name":"Udaipur Green","fam":"marble","line":"Forest green with light webbing.","avg":"#243d30"},
  {"id":"TV","name":"Travertine","fam":"marble","line":"Banded beige with natural pores.","avg":"#d4c3ab"},
  {"id":"BG","name":"Black Galaxy","fam":"granite","line":"Black with gold and silver flecks.","avg":"#201e1c","grain":1},
  {"id":"AB","name":"Absolute Black","fam":"granite","line":"Even, deep black.","avg":"#141517","grain":1},
  {"id":"SG","name":"Steel Grey","fam":"granite","line":"Tight grey grain. Hides dust.","avg":"#484c4e","grain":1},
  {"id":"TB","name":"Tan Brown","fam":"granite","line":"Brown crystals in black.","avg":"#3d2821","grain":1},
  {"id":"RW","name":"River White","fam":"granite","line":"Pale ground with garnet flecks.","avg":"#c9c5be","grain":1},
  {"id":"MS","name":"Statuario look","fam":"mota","line":"Colour-body slab with a printed vein.","avg":"#ecebe9","printed":1,"body":"#e9e8e4"},
  {"id":"MC","name":"Cement Grey","fam":"mota","line":"Even cement tone, matching body.","avg":"#989793","printed":1,"body":"#969590"},
  {"id":"MN","name":"Marquina look","fam":"mota","line":"Black body with a printed white vein.","avg":"#222223","printed":1,"body":"#1b1b1d"},
  {"id":"MW","name":"Snow White, salt and pepper","fam":"mota","line":"White full body with fine specks.","avg":"#eae9e5"},
  {"id":"VS","name":"Statuario look","fam":"vitrified","line":"Glazed vitrified, white body at the cut edge.","avg":"#edebe7","printed":1,"body":"#d9d5cc"},
  {"id":"VB","name":"Dyna Beige look","fam":"vitrified","line":"Glazed vitrified, buff body at the cut edge.","avg":"#ccbca5","printed":1,"body":"#cbbfae"},
  {"id":"VG","name":"Stone Grey","fam":"vitrified","line":"Glazed vitrified, grey body at the cut edge.","avg":"#7a7874","printed":1,"body":"#8b8984"},
  {"id":"NW","name":"Nano White","fam":"nano","line":"Crystallised glass white. No veins, no pores.","avg":"#f5f5f3"},
  {"id":"QW","name":"Pure White","fam":"quartz","line":"Even white with a fine sparkle.","avg":"#eeeeec"},
  {"id":"QC","name":"Calacatta look","fam":"quartz","line":"White quartz with a soft grey vein.","avg":"#edece8"},
  {"id":"QG","name":"Concrete Grey","fam":"quartz","line":"Mid grey with pale flecks.","avg":"#a4a5a4"}
];
