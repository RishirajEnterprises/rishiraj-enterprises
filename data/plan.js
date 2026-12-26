/* The house drawn in the floor plan section. Everything is in metres.
   x runs left to right, y runs from the back of the plot to the road. North is to the right.
   Change a wall, a room or an opening here and every size, area and schedule follows. */
window.RE = window.RE || {};
(() => {
  'use strict';
  const X = [0, 4.5, 8.7, 13.2], Y = [0, 5.1, 9.3, 13.2], E = .23, I = .125;

  /* wall: axis, position, from, to, thickness, openings [from, to, kind, side, sill, height]
     kinds: w window, v ventilator, d door, dd double door, sd sliding glass, s sliding door, o opening, j screen, l lift door */
  const core = [ /* the part both floors share: toilets, dressing, lift and stair stand one above the other */
    ['v', 4.5, 0, 5.1, I, [[2.5, 3.3, 'd', 1, 0, 2.1], [4, 4.9, 'd', -1, 0, 2.1]]],
    ['v', 6.6, 0, 5.1, I, []], ['h', 2, 4.5, 8.7, I, [[5.15, 5.9, 'd', -1, 0, 2.1]]], ['h', 3.8, 4.5, 6.6, I, []], ['h', 3.2, 6.6, 8.7, I, []], ['h', 3.65, 6.6, 8.7, I, []],
    ['v', 8.7, 0, 5.1, I, [[.9, 1.65, 'd', -1, 0, 2.1], [2.25, 3, 'd', -1, 0, 2.1]]],
    ['v', 4.5, 5.1, 6.7, E, [[5.45, 6.35, 'l', 1, 0, 2.1]]], ['v', 2.7, 5.1, 6.7, E, []], ['h', 6.7, 0, 4.5, I, []], ['h', 9.3, 0, 4.5, E, []]
  ];
  const cols = X.flatMap(x => Y.map(y => [x, y]));

  RE.house = {
    grid: { X, Y, letters: 'ABCD' }, height: 3.3,
    plot: [[-3.4, -2.6], [17.7, -2.2], [17.3, 22.6], [-3.4, 22.6]],
    sheets: [
      { id: 'site', name: 'Site plan', no: 'A-101', floor: 'g', view: [-5.4, -4.6, 25.2, 30.6] },
      { id: 'ground', name: 'Ground floor', no: 'A-102', floor: 'g', view: [-3.6, -2.7, 20, 23] },
      { id: 'first', name: 'First floor', no: 'A-103', floor: 'f', view: [-3.6, -2.7, 20, 23] }
    ],

    g: {
      level: '+0.60', cols: [...cols, [.15, 18.45], [5.25, 18.45], [8.45, 14.65], [11.15, 14.65], [15.15, 5.45], [15.15, 8.95]],
      walls: [
        ['h', 0, 0, 13.2, E, [[1.2, 3.3, 'w', 0, .9, 1.5], [5.3, 5.9, 'v', 0, 1.5, .6], [7.2, 7.8, 'v', 0, 1.5, .6], [9.9, 12, 'w', 0, .9, 1.5]]],
        ['v', 0, 0, 13.2, E, [[1.4, 3.2, 'w', 0, .9, 1.5], [5.5, 6.3, 'd', -1, 0, 2.1], [6.95, 9.05, 'w', 0, .3, 2.4], [10.25, 11.15, 'w', 0, 1.05, 1.2], [11.45, 12.25, 'd', -1, 0, 2.1]]],
        ['v', 13.2, 0, 9.3, E, [[1.4, 3.2, 'w', 0, .9, 1.5], [5.6, 8.8, 'sd', 0, 0, 2.4]]],
        ['h', 13.2, 0, 13.2, E, [[1.2, 3.3, 'w', 0, 1.05, 1.2], [5.55, 7.65, 'w', 0, .6, 1.8], [9.1, 10.5, 'dd', -1, 0, 2.4], [11.6, 12.5, 'w', 0, .9, 1.5]]],
        ['v', 13.2, 10.8, 13.2, E, [[11.5, 12.4, 'w', 0, .9, 1.5]]], ['h', 9.3, 10.9, 13.2, E, [[11.15, 12.95, 'w', 0, .3, 2.1]]], ['h', 10.8, 10.9, 13.2, E, []],
        ['v', 10.9, 9.3, 13.2, E, [[9.6, 10.5, 'w', 0, .3, 2.1], [11.4, 12.6, 'dd', 1, 0, 2.1]]],
        ['h', 5.1, 0, 4.5, E, []], ['h', 5.1, 4.5, 13.2, I, [[4.85, 6.25, 'o', 0, 0, 2.4], [7.3, 8.05, 'd', -1, 0, 2.1], [9, 9.9, 'd', -1, 0, 2.1]]],
        ...core, ['v', 4.5, 9.3, 13.2, I, [[10.1, 11.3, 's', 0, 0, 2.1]]],
        ['h', 9.3, 4.5, 8.7, E, [[4.85, 8.35, 'o', 0, 0, 2.7]]], ['h', 9.3, 8.7, 10.9, E, [[9, 10.6, 'o', 0, 0, 2.7]]], ['v', 8.7, 9.3, 13.2, I, [[10, 12.3, 'j', 0, 0, 2.7]]],
        ['h', 10, -1.6, 0, I, []], ['v', -1.6, 10, 13.2, I, [[10.6, 12, 'j', 0, .9, 1.5]]], ['h', 13.2, -1.6, 0, I, [[-1.25, -.45, 'd', 1, 0, 2.1]]]
      ],
      /* id, name, short name, x0, y0, x1, y1, finish, floor, note. finish: m marble, t tile, w wet, o outdoor, p paving, - none */
      rooms: [
        ['parents', 'Parents’ bedroom', 'Parents’\nbedroom', 0, 0, 4.5, 5.1, 't', 'Vitrified tile, 600 × 1200 mm', 'On the ground floor, one door from the lift, so nobody has to climb.'],
        ['ta', 'Toilet', 'Toilet', 4.5, 0, 6.6, 2, 'w', 'Anti-skid tile, 300 × 600 mm', 'Floor dropped 20 mm and flood-tested for 48 hours before tiling.'],
        ['da', 'Dressing', 'Dress', 4.5, 2, 6.6, 3.8, 't', 'Vitrified tile, 600 × 1200 mm', 'Wardrobes on both long sides, toilet through the far door.'],
        ['lob', 'Lobby', 'Lobby', 4.5, 3.8, 6.6, 5.1, 'm', 'Statuario marble, 18 mm', 'Keeps the bedroom door out of sight of the living hall.'],
        ['tb', 'Toilet', 'Toilet', 6.6, 0, 8.7, 2, 'w', 'Anti-skid tile, 300 × 600 mm', 'Shares its wall and soil pipe with the toilet next door.'],
        ['cb', 'Closet', 'Closet', 6.6, 2, 8.7, 3.2, 't', 'Vitrified tile, 600 × 1200 mm', 'Opens from the guest bedroom.'],
        ['pow', 'Powder room', 'Powder', 6.6, 3.65, 8.7, 5.1, 'w', 'Onyx-look tile, 600 × 600 mm', 'For visitors. The duct behind it carries the exhaust and pipes.'],
        ['guest', 'Guest bedroom', 'Guest\nbedroom', 8.7, 0, 13.2, 5.1, 't', 'Vitrified tile, 600 × 1200 mm', 'Own toilet and closet, and a window on two sides.'],
        ['el', 'Electrical room', 'Elec.', 0, 5.1, 2.7, 6.7, 't', 'Matt tile, 600 × 600 mm', 'Meter, inverter and distribution board, opened from outside for service.'],
        ['lift', 'Lift', 'Lift', 2.7, 5.1, 4.5, 6.7, '-', 'Shaft for a 5-person lift', 'Pit 1.2 m deep, headroom 4.2 m on the top floor.'],
        ['stair', 'Staircase', 'Stair', 0, 6.7, 4.5, 9.3, 'm', 'Statuario treads, 20 mm, bullnosed', '22 risers of 150 mm, treads of 280 mm. A comfortable climb at any age.'],
        ['living', 'Living hall', 'Living hall', 4.5, 5.1, 13.2, 9.3, 'm', 'Statuario marble, 18 mm, book-matched', 'Double height at the garden end. The inlay sits on the centre of the walk.'],
        ['kitchen', 'Kitchen', 'Kitchen', 0, 9.3, 4.5, 13.2, 't', 'Matt tile, 600 × 1200 mm', 'South-east corner, and you cook facing east. Wet work leaves by the utility door.'],
        ['util', 'Utility', 'Utility', -1.6, 10, 0, 13.2, 't', 'Anti-skid tile, 300 × 300 mm', 'Washing machine, wash trough and drying, with a grille for air.'],
        ['dining', 'Dining', 'Dining', 4.5, 9.3, 8.7, 13.2, 'm', 'Statuario marble, 18 mm', 'Open to the hall, with a sliding door to the kitchen.'],
        ['foyer', 'Entrance foyer', 'Foyer', 8.7, 9.3, 10.9, 13.2, 'm', 'Statuario with Nero Marquina border', 'A screen, not a wall, on the dining side. Light comes from the green pocket.'],
        ['pocket', 'Green pocket', 'Green', 10.9, 9.3, 13.2, 10.8, 'o', 'Planting, open to the sky', 'Brings light and rain into the middle of the house.'],
        ['mandir', 'Mandir', 'Mandir', 10.9, 10.8, 13.2, 13.2, 'm', 'Makrana White, single slabs', 'North-east corner, with nothing but the library above it.'],
        ['ver', 'Garden verandah', 'Verandah', 13.2, 5.3, 15.3, 9.1, 'p', 'Flamed granite, 20 mm', 'A deep roof keeps the monsoon off the sliding glass.'],
        ['ent', 'Entrance verandah', 'Entry', 8.3, 13.2, 11.3, 14.8, 'p', 'Flamed granite, 20 mm', 'Four steps up from the garden path to the front door.'],
        ['porch', 'Car porch', 'Car porch', 0, 13.2, 5.4, 18.6, 'p', 'Cobbles, 100 × 100 mm', 'Two cars under cover, with the open terrace above.']
      ]
    },

    f: {
      level: '+3.90', cols: [...cols, [.15, 18.45], [5.25, 18.45]],
      walls: [
        ['h', 0, 0, 13.2, E, [[1.2, 3.3, 'w', 0, .9, 1.5], [5.3, 5.9, 'v', 0, 1.5, .6], [7.2, 7.8, 'v', 0, 1.5, .6], [9.9, 12, 'w', 0, .9, 1.5]]],
        ['v', 0, 0, 13.2, E, [[1, 3.7, 'sd', 0, 0, 2.4], [5.45, 6.35, 'w', 0, .9, 1.5], [6.95, 9.05, 'w', 0, .3, 2.4], [10.2, 12.3, 'w', 0, .9, 1.5]]],
        ['v', 13.2, 0, 13.2, E, [[1.4, 3.2, 'w', 0, .9, 1.5], [5.6, 8.8, 'w', 0, 0, 2.7], [10.2, 12.3, 'w', 0, .9, 1.5]]],
        ['h', 13.2, 0, 13.2, E, [[1, 3.7, 'sd', 0, 0, 2.4], [5.6, 8.3, 'sd', 0, 0, 2.4], [9.9, 12, 'w', 0, .9, 1.5]]],
        ['h', 5.1, 0, 4.5, E, [[.45, 2.25, 'o', 0, 0, 2.4]]], ['h', 5.1, 4.5, 13.2, I, [[4.85, 6.25, 'o', 0, 0, 2.4], [7.3, 8.05, 'd', -1, 0, 2.1], [9, 9.9, 'd', -1, 0, 2.1]]],
        ...core, ['v', 4.5, 9.3, 13.2, I, [[9.7, 10.6, 'd', -1, 0, 2.1]]], ['v', 8.7, 9.3, 13.2, I, [[9.7, 10.6, 'd', 1, 0, 2.1]]], ['h', 9.3, 8.7, 13.2, E, []]
      ],
      rooms: [
        ['master', 'Master bedroom', 'Master\nbedroom', 0, 0, 4.5, 5.1, 't', 'Engineered oak-look tile, 200 × 1200 mm', 'South-west corner, with its own balcony and study.'],
        ['nook', 'Study nook', 'Study', 0, 5.1, 2.7, 6.7, 't', 'Engineered oak-look tile, 200 × 1200 mm', 'Uses the space beside the lift that most plans waste.'],
        ['ma', 'Master bathroom', 'Bath', 4.5, 0, 6.6, 2, 'w', 'Travertine-look tile, 600 × 1200 mm', 'Directly above the toilet below, so the pipes run straight down.'],
        ['wa', 'Walk-in wardrobe', 'Walk-in', 4.5, 2, 6.6, 3.8, 't', 'Engineered oak-look tile, 200 × 1200 mm', 'Shutters vented against monsoon damp.'],
        ['lob1', 'Lobby', 'Lobby', 4.5, 3.8, 6.6, 5.1, 'm', 'Statuario marble, 18 mm', 'A quiet step between the lounge and the bedroom.'],
        ['kb', 'Bathroom', 'Bath', 6.6, 0, 8.7, 2, 'w', 'Anti-skid tile, 300 × 600 mm', 'Opens from the children’s bedroom only.'],
        ['kc', 'Closet', 'Closet', 6.6, 2, 8.7, 3.2, 't', 'Vitrified tile, 600 × 1200 mm', 'Low rails now, full height later.'],
        ['lau', 'Laundry', 'Laundry', 6.6, 3.65, 8.7, 5.1, 'w', 'Anti-skid tile, 300 × 300 mm', 'Sits over the powder room and shares its duct.'],
        ['kids', 'Children’s bedroom', 'Children’s\nbedroom', 8.7, 0, 13.2, 5.1, 't', 'Vitrified tile, 600 × 1200 mm', 'Two beds, one long desk under the north window.'],
        ['lift', 'Lift', 'Lift', 2.7, 5.1, 4.5, 6.7, '-', 'Shaft for a 5-person lift', 'Same shaft, straight up from the hall.'],
        ['stair', 'Staircase', 'Stair', 0, 6.7, 4.5, 9.3, 'm', 'Statuario treads, 20 mm, bullnosed', 'Tall window on the landing lights both floors.'],
        ['lounge', 'Family lounge', 'Family\nlounge', 4.5, 5.1, 8.7, 13.2, 'm', 'Statuario marble, 18 mm', 'Runs front to back, so air crosses the whole floor.'],
        ['gal', 'Gallery', 'Gallery', 8.7, 5.1, 10.1, 9.3, 'm', 'Statuario marble, 18 mm', 'Looks down into the living hall over a glass rail.'],
        ['void', 'Double height', 'Open\nbelow', 10.1, 5.1, 13.2, 9.3, '-', 'Open to the living hall below', 'Six metres clear, with glass on the garden side.'],
        ['office', 'Home office', 'Home\noffice', 0, 9.3, 4.5, 13.2, 't', 'Vitrified tile, 600 × 1200 mm', 'Opens to the terrace for calls and tea.'],
        ['lib', 'Library', 'Library', 8.7, 9.3, 13.2, 13.2, 't', 'Engineered oak-look tile, 200 × 1200 mm', 'Shelves on two walls. The sofa turns into a guest bed.'],
        ['bal', 'Balcony', 'Balcony', -1.5, .4, 0, 4.6, 'p', 'Flamed granite, 20 mm', 'Floor falls 1 in 80 to the outer edge.'],
        ['bal2', 'Front balcony', 'Balcony', 5.4, 13.2, 8.7, 14.7, 'p', 'Flamed granite, 20 mm', 'Shades the dining window below.'],
        ['ter', 'Open terrace', 'Open\nterrace', 0, 13.2, 5.4, 18.6, 'p', 'Exterior tile, 600 × 600 mm', 'Over the car porch, waterproofed and laid to falls.']
      ]
    }
  };
})();
