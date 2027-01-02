// What makes a town look like itself. One profile per city, data only: vernacular.js builds every house from it, so a new
// town is a new profile (or a copy with other colours), never new code. Rome has none and keeps its own house kit.
//
// A profile:
//   walls, wallsRare     hex washes; one house in eight takes a rare one
//   base                 {c, share}: the ground floor in another material (stone under plaster)
//   bands                {step, h, c, share}: courses of brick through the stone, or the other way round
//   floorH               metres per floor
//   roof                 {kind: 'flat' | 'tile', c, pitch: [min, max] degrees, over, parapet: [min, max], gable: 'side' | 'street',
//                         steps: share of flat houses with an upper room, hip: share}
//                         plain: small flat tiles in straight rows, not barrels
//   jetty                metres every upper floor steps out over the street
//   frame                {c, share}: timber framing on the upper floors; beams: near, each timber a beam of its own
//   roof.verge           metres a gable's roof stands out over the street
//   hills                {near, far}: the washes of the hills on the horizon, whose heights are the real ones (skyline.js); foot: their foot, for a town that looks out over the sea; trees 0..1: how wooded; low: what stands along the edge of a plain, 'palms' | 'copses' | 'shore'; haze: what the far ground pales into (the sea's colour by the sea)
//                        open: [degrees, to either side, ...]: no cloud there, so a lighthouse or a dome stands against the blue
//   window               {shape, w, h, bay, c, frame, blank, ground}: blank: share left out; ground: 'none' | 'slit' | 'same'
//                        [shutters: {c, share}] two board leaves folded back beside each window
//                        [panes: {c, cross, leaf, board}] near: the shares of windows with a cross of stone or wood (c) and with a board leaf half shut (a guess)
//   loggia               {shape, w, h, frame}: the lights of the best room's window (extras.loggia: which houses have one)
//   door                 {shape, w, h, c, frame}
//   shop                 {shape, w, h, c, awning, share}: the street openings of a lot with shops
//   court                {share, min, floor, tree}: a court in lots over min m2
//   extras               {name: share of houses}: windcatch, badgir, funnel, stack, mashrabiya, balcony, altana, dormer, dome,
//                         spouts, mat, tower, loggia, saw, beams, cistern, pots
//   merlons              share of flat houses with square teeth on the parapet over the street
//   far                  the houses beyond the plan (far-roofs.js): {roof: 'flat' | 'tile', walls, roofs}
//   marks                {kind: 'brick' | 'stone' | 'plaster', h, len, joint, per}: a few pen strokes of the wall's stuff, one per `per` m2
//   water                the colour of its river or sea on the map (the coast's blue without)
//   banks                how its water's edge is drawn (shore-mesh.js): {kind: 'quay'} walled all along, or walls: [{line: [lng, lat][], r}] where it
//                        is walled within r metres of a line; stone, deck: metres of ground on the wall, inland: how far in its top is level with
//                        the ground, poles: mooring poles; and the open bank: beach: metres of shingle, green: 0..1 of grass, sand, grass: washes;
//                        beyond: places its drawn shore must reach though no street does
//   patch                {c, share}: plaster fallen off, the stones under it bare in ragged patches (near)
//   clear                how much farther than usual the air stays clear (1: Rome's haze)
//   wash                 {lift, sat}: how much paper shines through the paint and how much colour it keeps (palette.js PAPER_WASH)
//   roof.lip, .coping    how thick the parapet is, and the length of its coping bricks (0: none)
//   court.open           [min, max] share of the house the court takes, side by side
//                        [slabs, rows: level slabs, how many rows a tile], [paved: all of its land, up to the quays]
//   ground               {paving, worn, dirt, garden, yard}, fields: 0..1 how green the plots of the country round it are, 0: no fields; grass: 0..1 how much of it on open ground in the town; earth or slabs, and kind: how the street is drawn close by (street-mesh.js:
//                        slabs, setts, brick, gravel, earth; what each rests on: docs/city-plans.md, street sources)
//   trees                species sown in gardens and yards (weights)

const flat = (c, more = {}) => ({ kind: 'flat', c, parapet: [0.5, 1.1], steps: 0.35, ...more });
const tile = (c, more = {}) => ({ kind: 'tile', c, pitch: [16, 22], over: 0.45, gable: 'side', hip: 0.2, ...more });
const BRICK = { kind: 'brick', h: 0.22, len: 0.9, joint: 0.32, per: 4 };
const STONE = { kind: 'stone', h: 0.42, len: 1.5, joint: 0.75, per: 7 };
const PLASTER = { kind: 'plaster', h: 0.3, len: 0.7, per: 11 };
const RED_TILE = ['#e79a72', '#dd8c66', '#eaa680', '#d98560'];

export const STYLES = {
  constantinople: {
    walls: ['#fbf0da', '#f7e7ca', '#fdf5e6', '#f3dfc0', '#efc7a4'], wallsRare: ['#e6b08c', '#f6e2b2'], marks: BRICK,
    bands: { step: 1.9, h: 0.38, c: '#e6b08d', share: 0.45 },
    floorH: 3.2, roof: tile(['#e08d66', '#d67f5a', '#e59b74'], { hip: 0.5 }),
    window: { shape: 'rect', w: 0.8, h: 1.35, bay: 3.1, c: '#9a8674', frame: '#e9d3b4', blank: 0.25, ground: 'slit' },
    door: { shape: 'round', w: 1.4, h: 2.5, c: '#76543c', frame: '#dda07c' },
    shop: { shape: 'round', w: 2.6, h: 2.8, c: '#7a6350', awning: ['#e9c7a4', '#c98a7a', '#f1e2c4'], share: 1 },
    court: { share: 0.3, min: 200, floor: '#efe3c9', tree: 0.6 },
    extras: { balcony: 0.55, tower: 0.01 },
    far: { dense: 0.5, roof: 'tile', walls: ['#fbf0da', '#f3dfc0'], roofs: ['#e08d66', '#d98560'] },
    hills: { near: '#c3cfb4', far: '#d2dfdf', trees: 0.45, open: [85, 8], haze: '#d0dfde', sea: '#c5dade' },
    ground: { fields: 0.5, slabs: true, rows: 22, paving: '#f4ebdc', worn: '#fbf5ea', dirt: '#e7d6b6', garden: '#cbdcae', yard: '#e6d8b8' },
    banks: { beach: 6, green: 0.6, sand: '#e8d8b6' },
    water: '#7fb6c6',
    trees: { cypress: 5, broadleaf: 4, olive: 1 },
  },
  cordoba: {
    walls: ['#fdfaf2', '#fbf6ea', '#fefcf6', '#faf3e4'], wallsRare: ['#f6dfae', '#f5cfb4'], marks: PLASTER,
    floorH: 3.1, roof: tile(['#dda27a', '#d39570', '#e3b089', '#cf9a7c'], { over: 0.3, pitch: [14, 19] }),
    window: { shape: 'horseshoe', w: 0.75, h: 1.2, bay: 3.6, c: '#7b6a5e', frame: '#e6b98f', blank: 0.45, ground: 'none' },
    door: { shape: 'horseshoe', w: 1.5, h: 2.5, c: '#6f8a86', frame: '#dfa27c' },
    shop: { shape: 'horseshoe', w: 2.1, h: 2.5, c: '#7d6654', awning: ['#e8d3a6', '#b9c7a2', '#d99f86'], share: 0.8 },
    court: { share: 0.85, min: 95, floor: '#f1e6d2', tree: 0.8, tiled: true },
    extras: { mashrabiya: 0.12, tower: 0.012, pots: 0.3 },
    far: { dense: 0.65, roof: 'tile', walls: ['#fdfaf2', '#faf3e4'], roofs: ['#dda27a', '#cf9a7c'] },
    hills: { near: '#c0cdb0', far: '#d0ddd6', trees: 0.55, low: 'copses', open: [205, 6] },
    ground: { fields: 0.55, earth: true, kind: 'gravel', paving: '#f6eede', worn: '#fcf7ec', dirt: '#ecdcb8', garden: '#c9dba6', yard: '#eddfbf' },
    banks: { beach: 4, green: 0.95, grass: '#b9c98b' },
    water: '#a3c0a8',
    trees: { orange: 4, palm: 3, cypress: 3, olive: 2 },
  },
  paris: {
    walls: ['#f5ead2', '#f1e2c4', '#f8f0de', '#ecdcc0'], wallsRare: ['#eecb9d', '#e2c8b0'],
    base: { c: '#e6dcc8', share: 0.75 },
    floorH: 2.8, roof: tile(['#ee9e76', '#e8936a', '#f2aa83', '#eb986e', '#9fb1c8', '#e58f68', '#efa27b'], { plain: true, pitch: [48, 57], over: 0.25, verge: 0.42, gable: 'street', hip: 0 }),
    jetty: 0.38, frame: { c: '#93694a', share: 1, beams: true },
    window: { shape: 'rect', w: 0.95, h: 1.25, bay: 2.3, c: '#7c7470', frame: '#8a664a', blank: 0.2, ground: 'none', panes: { c: '#a87c58', cross: 0.42, leaf: 0.2, board: '#a27a55' } },
    door: { shape: 'pointed', w: 1.1, h: 2.1, c: '#6c4b36', frame: '#d8c9ae' },
    shop: { shape: 'rect', w: 2.3, h: 1.9, c: '#75604e', awning: ['#a5b0a0', '#c98f7a', '#d9c69b'], share: 1 },
    extras: { stack: 0.95, stackC: '#efe2cb', dormer: 0.6 },
    far: { dense: 0.45, roof: 'tile', steep: true, walls: ['#f5ead2', '#ecdcc0'], roofs: ['#eb9b74', '#9fb1c8', '#e48f69'] },
    hills: { near: '#c4d1ae', far: '#d3ded3', trees: 0.5, low: 'copses', open: [197.7, 10] },
    ground: { fields: 0.65, lush: 1, kind: 'setts', paving: '#e9e0cf', worn: '#f3ecdf', dirt: '#ddcfb2', garden: '#bfd3a0', yard: '#dccfae' },
    // two stretches of quay, the rest open bank (docs/city-plans.md, banks)
    banks: { beach: 6, green: 0.8, grass: '#b5c98a', sand: '#e6d6b2', stone: '#efe2c8', deck: 5, inland: 5, walls: [{ line: [[2.3466, 48.85745], [2.3440, 48.8583], [2.3412, 48.8591]], r: 42 }, { line: [[2.3436, 48.8540], [2.3418, 48.8552], [2.3402, 48.8563]], r: 42 }] },
    water: '#9dc0b4',
    trees: { broadleaf: 7, poplar: 3 },
  },
  alexandria: {
    walls: ['#fdf4df', '#faeed4', '#fff9ea', '#f7e8c8'], wallsRare: ['#f3d6ac', '#e9d9c4'], marks: STONE,
    base: { c: '#f3e3c0', share: 0.5 },
    floorH: 3.4, roof: flat(['#f7ead0', '#f3e3c4'], { parapet: [0.6, 1.2], steps: 0.45, tiled: 0.35, tc: RED_TILE }),
    window: { shape: 'rect', w: 0.95, h: 1.5, bay: 2.8, c: '#87786a', frame: '#fffaf0', blank: 0.15, ground: 'slit' },
    door: { shape: 'rect', w: 1.4, h: 2.8, c: '#6f7f86', frame: '#fffaf0' },
    shop: { shape: 'rect', w: 2.4, h: 2.8, c: '#7d6856', awning: ['#f3e7c8', '#9cb8c2', '#e3b48c'], share: 1 },
    court: { share: 0.5, min: 170, floor: '#f4e7c9', tree: 0.5 },
    extras: { balcony: 0.12, mat: 0.2 },
    far: { dense: 0.75, roof: 'flat', walls: ['#fdf4df', '#f7e8c8'], roofs: ['#f7ead0', '#e79a72'] },
    hills: { near: '#cfe1e0', far: '#dbe8e6', foot: '#cfe1e0', haze: '#bdd9dc', open: [33.6, 6, 319, 5] },
    ground: { fields: 0, grass: 0.4, slabs: true, rows: 22, paving: '#fdf6e6', worn: '#fffbf1', dirt: '#f0dfb8', garden: '#cfdcaa', yard: '#efe0bc' },
    clear: 4,
    banks: { beach: 9, green: 0.25, sand: '#f2dfb4' },
    water: '#6fb9c6',
    trees: { palm: 6, sycamore: 2, broadleaf: 1 },
  },
  cairo: {
    walls: ['#f8ecd2', '#f4e2c0', '#fbf2df', '#efdab2'], wallsRare: ['#e8c596', '#fcf6e8'], marks: STONE,
    base: { c: '#e6bd7c', share: 0.9 }, bands: { step: 1.1, h: 0.55, c: '#dba982', share: 0.18 },
    floorH: 3.3, roof: flat(['#f5e8cc', '#f0dfbd'], { parapet: [0.5, 1.1], steps: 0.6 }),
    jetty: 0.22,
    window: { shape: 'rect', w: 0.9, h: 1.5, bay: 2.5, c: '#866a50', frame: '#a9794f', blank: 0.1, ground: 'none' },
    door: { shape: 'pointed', w: 1.5, h: 2.8, c: '#6b4a34', frame: '#dcb079' },
    shop: { shape: 'rect', w: 2.2, h: 2.3, c: '#6f5946', awning: ['#fbf3e2', '#e9dcc0', '#d9b27d', '#b9c2ae'], awnings: 0.8, share: 1 },
    court: { share: 0.7, min: 130, floor: '#efdcb4', tree: 0.3 },
    extras: { windcatch: 0.75, mashrabiya: 0.85, mat: 0.6, pots: 0.4 }, oriels: 3, catcher: 2.7, jars: 2, merlons: 0.75,
    far: { dense: 0.6, roof: 'flat', walls: ['#f8ecd2', '#efdab2'], roofs: ['#f5e8cc', '#f0dfbd'] },
    hills: { near: '#e3d3ad', far: '#e6dcc6', low: 'palms', open: [198, 5] },
    ground: { fields: 0.25, grass: 0.2, shade: '#a58a70', shadow: [0.885, 0.815, 0.76], earth: true, paving: '#f1e2c1', worn: '#f8edd4', dirt: '#e9d3a3', garden: '#e3d5a4', yard: '#e8d2a4' },
    clear: 1.15,
    water: '#93bdb0', wash: { lift: 0.22, sat: 1.12 },
    trees: { palm: 6, sycamore: 4 },
  },
  carthage: {
    walls: ['#fdf7ea', '#f2c552', '#fffbf2', '#f6d374', '#f8ebd0'], wallsRare: ['#eebb4e', '#f0cfae'], marks: PLASTER, patch: { c: '#e9c48c', share: 0.65 },
    floorH: 3.0, roof: flat(['#f3e3c6', '#efdab6'], { parapet: [0.5, 1.0], steps: 0.5 }),
    window: { shape: 'rect', w: 0.7, h: 1.05, bay: 3.0, c: '#7d5a45', frame: '#efdfc4', blank: 0.45, ground: 'none' },
    door: { shape: 'rect', w: 1.2, h: 2.3, c: '#8b5b46', frame: '#e7c08f' },
    shop: { shape: 'rect', w: 2.0, h: 2.2, c: '#75604e', awning: ['#8a6d9b', '#c79a86', '#efe0c0'], share: 0.25 },
    court: { share: 0.8, min: 90, floor: '#efdfc0', tree: 0.4 },
    extras: { spouts: 0.9, cistern: 0.6, mat: 0.12, pots: 0.35 },
    far: { dense: 0.5, roof: 'flat', walls: ['#fcf5e6', '#f3dfb7'], roofs: ['#f3e3c6', '#efdab6'] },
    hills: { near: '#bfcdb0', far: '#cddcdc', trees: 0.4, haze: '#d3e0d8', sea: '#d1dcd3' },
    ground: { fields: 0.5, earth: true, paving: '#f3e5c9', worn: '#faf0db', dirt: '#e9d2a6', garden: '#c6d29c', yard: '#e9d5ae' },
    banks: { beach: 9, green: 0.35, sand: '#efdab0', beyond: [[10.32585, 36.8440]] },   // the far side of the war harbour: no street leads there
    water: '#7dbac8',
    trees: { olive: 6, palm: 2, orange: 2, pine: 1 },
  },
  baghdad: {
    walls: ['#f5dfb8', '#f2d7ab', '#f8e8c9', '#efd0a0'], wallsRare: ['#faf0da', '#ecbf94'], marks: BRICK,
    floorH: 3.6, roof: flat(['#f7e9cb', '#f3e2bf'], { parapet: [0.7, 1.1], steps: 0.3, lip: 0.6, coping: 0.85 }),
    window: { shape: 'rect', w: 0.6, h: 1.0, bay: 3.8, c: '#80644c', frame: null, blank: 0.5, ground: 'none' },
    door: { shape: 'rect', w: 1.3, h: 2.5, c: '#b98a5c', frame: '#8f6a48' },
    shop: { shape: 'pointed', w: 2.6, h: 2.95, c: '#8a705a', awning: ['#fbf3e2', '#e9e2d2', '#cfdcd2'], share: 1 },
    court: { share: 0.95, min: 85, floor: '#f6e8ca', tree: 0.75, open: [0.46, 0.6] },
    extras: { mat: 0.15, windcatch: 0.05, dome: 0.03, pots: 0.4, beams: 0.35 },
    far: { dense: 0.6, roof: 'flat', walls: ['#f7e5c4', '#f2d9b0'], roofs: ['#fff8e9', '#fdf1da'] },
    hills: { near: '#b9c78c', far: '#ddd8c2', low: 'palms', open: [54.5, 5], foot: '#e4e6cd', plain: '#d6d9aa', haze: '#dfe2c1' }, clear: 2.3,   // watered farmland to the horizon: the Sawad, canals and palm groves
    ground: { fields: 0.72, earth: true, paving: '#fdf5e6', worn: '#fffaf0', dirt: '#f3e2bf', garden: '#c9d8a2', yard: '#f1dfba', court: '#f8ecd3' },
    banks: { beach: 4, green: 0.7, grass: '#bfcb86', sand: '#ecd3a4' },
    water: '#8fbdb6', wash: { lift: 0.2, sat: 1.15 },
    trees: { palm: 9, broadleaf: 1 },
  },
  babylon: {
    walls: ['#f6dcb6', '#f3d2a6', '#f8e4c6', '#f0c79a'], wallsRare: ['#fbeedb', '#eebd8e'], marks: PLASTER,
    floorH: 3.7, roof: flat(['#f8e6c6', '#f5dfb9'], { parapet: [0.45, 0.8], steps: 0.35, lip: 0.95 }),
    window: { shape: 'rect', w: 0.6, h: 0.5, bay: 3.8, c: '#735842', frame: '#a97c55', blank: 0.55, ground: 'none', high: true },
    door: { shape: 'rect', w: 1.25, h: 2.4, c: '#8a6448', frame: '#a97c55' },
    shop: { shape: 'rect', w: 1.7, h: 2.3, c: '#8a6c52', awning: ['#f6e8cb', '#e4c9a0'], share: 0.4 },
    court: { share: 0.95, min: 80, floor: '#f7e6c8', tree: 0.35, open: [0.44, 0.58] },
    extras: { saw: 0.35, beams: 0.5, mat: 0.45, pots: 0.35 },
    far: { dense: 0.5, roof: 'flat', walls: ['#f6dcb6', '#f0c79a'], roofs: ['#f8e6c6', '#f5dfb9'] },
    hills: { near: '#c9d0a2', far: '#ddd8c2', low: 'palms' },
    ground: { fields: 0.45, earth: true, patches: 0.75, paving: '#fbf0dc', worn: '#fff8ea', dirt: '#f0dbb6', garden: '#bfd094', yard: '#efd9b2' },
    banks: { beach: 4, green: 0.7, grass: '#bfcb86', sand: '#ecd3a4' },
    water: '#8fbdb6', wash: { lift: 0.16, sat: 1.22 },
    trees: { palm: 9, tamarisk: 2 },
  },
  isfahan: {
    walls: ['#efd3a4', '#eacb98', '#f3dcb3', '#e4c08b'], wallsRare: ['#f8ecd3', '#deb483'], marks: BRICK,
    floorH: 3.3, roof: flat(['#ecd4a7', '#e7cb99'], { parapet: [0.5, 0.9], steps: 0.25 }),
    window: { shape: 'pointed', w: 0.95, h: 1.5, bay: 3.0, c: '#816a58', frame: '#f8efdc', blank: 0.35, ground: 'none' },
    door: { shape: 'pointed', w: 1.6, h: 2.8, c: '#6a7f7d', frame: '#8dbcc6' },
    shop: { shape: 'pointed', w: 2.7, h: 2.9, c: '#735c4a', awning: ['#d9b684', '#8fb3b5'], share: 1 },
    court: { share: 0.9, min: 100, floor: '#efdcb6', tree: 0.7, pool: '#9cc7cf' },
    extras: { dome: 0.75, badgir: 0.06, loggia: 0.25 },
    far: { dense: 0.55, roof: 'flat', domes: true, walls: ['#efd3a4', '#e4c08b'], roofs: ['#ecd4a7', '#e7cb99'] },
    hills: { near: '#d9c6a6', far: '#d8d3cf', haze: '#ecdfc6', open: [166, 8] }, clear: 1.8,
    ground: { fields: 0.15, earth: true, paving: '#f2dfba', worn: '#f8ebcf', dirt: '#e8d0a0', garden: '#bfd298', yard: '#e7cf9f' },
    banks: { kind: 'quay', stone: '#efe0c2', inland: 3 },
    trees: { plane: 6, poplar: 5, cypress: 2 },
  },
  venice: {
    walls: ['#f3c3b2', '#efb5a4', '#f7d6c4', '#f5e3b8', '#f8e9cf'], wallsRare: ['#e3a08c', '#f1dd9e'], marks: BRICK, patch: { c: '#dd9a78', share: 0.75 },
    base: { c: '#f3e8d8', share: 0.35 },
    floorH: 3.4, roof: tile(['#efb088', '#e9a47a', '#f4ba93'], { over: 0.45, shade: 0.4, pitch: [15, 20], hip: 0.55 }),
    window: { shape: 'rect', w: 0.85, h: 1.55, bay: 2.7, c: '#6f7376', frame: '#fffaf1', blank: 0.12, ground: 'slit', shutters: { c: '#8a9a6c', share: 0.75 }, panes: { c: '#f6ecd6', cross: 0.4, leaf: 0, board: '#8a9a6c' } },
    loggia: { shape: 'pointed', w: 0.95, h: 2.3, frame: '#fffaf1' },
    door: { shape: 'pointed', w: 1.5, h: 2.7, c: '#5f7470', frame: '#fffaf1' },
    shop: { shape: 'rect', w: 2.1, h: 2.3, c: '#6c5a50', awning: ['#c9796a', '#e9d7b0', '#8ea6a2'], awnings: 0.8, share: 0.9 },
    court: { share: 0.2, min: 260, floor: '#eee3d2', tree: 0.25 },
    extras: { funnel: 0.95, altana: 0.12, balcony: 0.08, loggia: 0.6 },
    far: { dense: 0.95, bank: 2.5, roof: 'tile', walls: ['#efb9a0', '#f3cbb0'], roofs: ['#efb088', '#f2b78f'] },
    hills: { near: '#c5d2c0', far: '#d3e0e8', low: 'shore', haze: '#d0e2dc', sea: '#c4dcd6' },
    ground: { fields: 0, grass: 0, slabs: true, kind: 'brick', rows: 44, paved: true, paving: '#f3d9c6', worn: '#f8e8da', dirt: '#ecd3bf', garden: '#c5d6a8', yard: '#e9dcc4' },
    banks: { kind: 'quay', stone: '#f0e2cb', inland: 3.5, poles: true },
    water: '#8cc0b8',
    trees: { broadleaf: 2, cypress: 1 },
  },
  florence: {
    walls: ['#f5dfa6', '#f1d596', '#f8e8bd', '#eecb8c', '#f8edcd'], wallsRare: ['#efc294', '#ecd2a2'], marks: STONE,
    base: { c: '#e3bd82', share: 0.85 }, towerC: '#ecd7ad',
    floorH: 3.6, roof: tile(['#f1b085', '#eba476', '#f4b98f'], { over: 1.35, pitch: [14, 18], hip: 0.45, brackets: '#96683f' }),
    window: { shape: 'rect', w: 0.85, h: 1.75, bay: 2.8, c: '#7c6857', frame: '#fbf1dc', blank: 0.12, ground: 'slit', hood: true, panes: { c: '#e9d8b8', cross: 0.34, leaf: 0.24, board: '#a9835e' } },
    door: { shape: 'round', w: 1.7, h: 3.0, c: '#6d4c36', frame: '#cfb180' },
    shop: { shape: 'round', w: 2.7, h: 3.0, c: '#705944', awning: ['#c47a5e', '#ead9b0', '#93a08a'], share: 0.9 },
    court: { share: 0.3, min: 300, floor: '#efe0c0', tree: 0.3 },
    extras: { tower: 0.06, loggia: 0.2, stack: 0.4 },
    far: { dense: 0.4, roof: 'tile', walls: ['#f0d39d', '#e9c78c'], roofs: ['#f0ae83', '#f3b78d'] },
    hills: { near: '#bfcdb0', far: '#cddcd6', trees: 0.8, open: [48, 11] },
    ground: { fields: 0.65, slabs: true, rows: 22, paving: '#efe5d2', worn: '#f8f1e3', dirt: '#e6d5b0', garden: '#c2d2a0', yard: '#e6d6b2' },
    // the right bank walled along the lungarni, the left not (docs/city-plans.md, banks)
    banks: { beach: 5, green: 0.75, grass: '#bccb8c', sand: '#ead8b4', stone: '#ead3a6', deck: 5, inland: 5, smooth: 16, walls: [{ line: [[11.2607, 43.7660], [11.25885, 43.76685], [11.25345, 43.76844], [11.2511, 43.76955], [11.24795, 43.77045], [11.2465, 43.7710]], r: 48 }] },
    water: '#9cc3b8',
    trees: { cypress: 5, olive: 4, broadleaf: 1 },
  },
  hormuz: {
    walls: ['#fcf6ea', '#f7eddb', '#fffaf1', '#f0dfc4'], wallsRare: ['#e9c4a4', '#ecd5a6'], marks: STONE, patch: { c: '#ecc9a2', share: 0.6 },
    base: { c: '#ead7ba', share: 0.4 },
    floorH: 3.3, roof: flat(['#f3e6cc', '#efdfc0'], { parapet: [0.8, 1.5], steps: 0.5 }),
    window: { shape: 'rect', w: 0.75, h: 1.25, bay: 3.2, c: '#7f6a5b', frame: '#fffdf6', blank: 0.4, ground: 'slit' },
    door: { shape: 'rect', w: 1.5, h: 2.6, c: '#745038', frame: '#fffdf6' },
    shop: { shape: 'rect', w: 2.3, h: 2.4, c: '#725c4b', awning: ['#e5cd9d', '#b9705c', '#7fa3a8'], awnings: 0.8, share: 1 },
    court: { share: 0.7, min: 120, floor: '#f1e4c8', tree: 0.15 },
    extras: { badgir: 0.45, mat: 0.85, beams: 0.35, pots: 0.65 }, jars: 4,
    far: { dense: 0.25, roof: 'flat', walls: ['#fcf6ea', '#f0dfc4'], roofs: ['#f3e6cc', '#efdfc0'] },
    hills: { near: '#e2c4b2', far: '#e2d6d6', sea: '#dcdfd0', bare: true, trees: 0 },   // red, orange and yellow rock over salt (NASA Earth Observatory, Iran's Rainbow Island); how the crags stand is a guess
    ground: { fields: 0, grass: 0, earth: true, paving: '#f4e6cb', worn: '#faf0dc', dirt: '#ecd4ac', garden: '#d5d3a4', yard: '#ebd5b0', shade: '#a0785f' },
    banks: { beach: 14, green: 0, sand: '#f0dcb2' },
    water: '#7cc0c4',
    trees: {},
  },
};

/** The style of a plan: its own object, or a name in STYLES; null for Rome. */
export const styleOf = (style) => (!style ? null : typeof style === 'string' ? STYLES[style] ?? null : style);
