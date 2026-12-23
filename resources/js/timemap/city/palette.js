import * as THREE from 'three';

// The look of the generated city (M0 of the Rome plan): History Lines in 3D. Colours are the ones
// the landmarks and the ordinary-houses fabric already use (map-landmarks.js, city-fabric.js), so a
// street, the Colosseum and a far house all belong to one hand. Hex strings here; convert with
// `linear()` for shaders and vertex colours (three's ColorManagement turns sRGB hex into linear).

/** Paper: the lesson map's land wash. */
export const PAPER = '#f3e8cf';
/** Far houses dissolve into this: a pale blue-grey, the air between the eye and the hills (plan 5.3). */
export const HAZE = '#eee0c6';   // step 6: warmer, the air over a terracotta town (was a pale grey that read as a white band)
/** The ground beyond the district, lost in the distance: the pale warm tone of far roofs (MapLibre fog). */
export const FAR_GROUND = '#ead6b8';
/** The sky of the hero view: a pale wash at the top, running to paper at the horizon (target sample #dceef9). */
export const SKY = '#cbe4f8';
export const SKY_HORIZON = '#f4f1e6';
/** Distant hills under the sky: two soft washes, the far one bluer. */
export const HILL_NEAR = '#c3d0b8';   // look army round 2: the target's blue-green (#c9d2bc-#dfe3cc), paler: they are far
export const HILL_FAR = '#d3dfdb';
/** The foot of a cloud: white with a breath of the sky in it. */
export const CLOUD_SHADE = '#dfeaf2';
/** Sepia ink (Astra's starting palette; CHART.inkColor in map-chart.js is a shade lighter). */
export const INK = '#3a2a1e';   // a shade darker than Astra's sepia: the target's pen is near black-brown up close

// Astra's starting palette, sampled off the look target (plan 1.3): bright cream plaster, pale terracotta.
// They are material colours; the wash shader's light, drift and pooling bring the drawn pixels to the
// target samples (lit plaster #fcf1df, roof #edbc95-#f7c29b, paving #f8efe6, street shadow #d1cecf).
// Step 5: a step warmer, towards the target's cream and pale ochre plaster (lit #f6e6c3, ochre #f1d9ab).
// Step 8: the yellowest a shade paler again (the target's walls sample #fdf0da-#f8eace; the ochre is in its washes, which
// the wash shader lays in patches, and in the weathered feet of the walls).
export const PLASTER = ['#fbf0d9', '#f8e9cb', '#f8e8c8', '#fcf3e0', '#f6e4c0', '#f9ecd2', '#fbf1dc', '#f7e6c5'];
/** About one house in eight has an ochre or faded pink finish (pale, as everything in the target is). */
export const PLASTER_RARE = ['#f2d7a8', '#efcaa8'];
export const ROOF = ['#f3b68a', '#efac7e', '#f6bf95', '#e9a274', '#f4b98c'];   // look2/roofs: the target's warm orange terracotta (its lit tiles sample #f5b686-#f8c19a, the burnt ones #e1a97e); drawn as they are, without the paper lift that turned them pink
export const STONE = '#faebd3';          // travertine
export const SAND = '#e6c88e';           // arena floor
export const PAVING = '#fbf3e6';         // near-white paving of the target (step 8: a touch warmer, the target's #f8ede4-#fbf2e8)
export const PAVING_WORN = '#fff8ef';
export const DIRT = '#ecdcbc';
export const GARDEN = '#d9e3bd';         // pale green wash for gardens and parks
export const YARD = '#eadcbd';           // step 6: the trodden earth of the yards inside the blocks
export const SHADOW_TINT = '#7c7690';    // cool lavender-grey the painted ground shadows are mixed with (target #c9c4c8-#d1cecf on paving; step 5: 38 %, so the band across the street reads)
/** Shaded plaster stays warm and light in the target (#f9e0bb against #fcf1df lit). This is the filter full shade lays over a colour. */
export const SHADE_WARM = '#fdf5e8';
/** Bart 12-21, the flat look: every wash lets this share of the paper's white through its lights, and keeps this share of
 *  its colour (wash-material.js, uFlat). Tuned on the look target's tones (lit wall L 90, roof L 71 C 33). */
/** 12-21 (Astra round 3): how strongly the pen hatches the painted shadows on the ground (ground-style.js). */
export const SHADOW_HATCH = 0.3;
/** 12-21 (Astra round 3): the wash pools in patches of `size` m: thinner (lift, towards paper) or thicker (deep, x4 at the
 *  patch's heart: the hue deeper and richer). wash-material.js. */
export const PIGMENT_POOL = { size: 5, lift: 0.1, deep: 0.1, toneWall: 0.08, toneRoof: 0.12 };   // lift 0.12 bleached streaks into the near roofs; deep 0.05 was barely perceptible (Astra round 4)
export const PAPER_WASH = { lift: 0.3, sat: 1.05 };   // 0.42 turned the far roofs pink on the olive land

/** Painted openings on a street wall: shop mouths, doors, windows (darker plaster, no geometry cut). */
export const OPENING = '#8a6f58';
export const WINDOW = '#8f7862';
/** Real recesses (house-kit.js): the warm inside of a taberna or a doorway (target #9e8773; plan 1.3). */
export const OPENING_DEEP = '#8f7862';
/** The inside of an open shop (taberna) seen near: a deep warm shadow, as the target's shop mouths (#5d4b3e-#6f5b4a). */
export const SHOP_DEEP = '#6b5747';   // step 6: a step lighter, so the hatching and the wares read in the mouth
export const TIMBER = '#b98a5c';          // balconies (maeniana), shutters (target #c49a6e)
export const TIMBER_DARK = '#9a6f47';
export const BRICK = '#e2ab85';           // brick-faced ground floors and warehouses
export const TERRACE = '#efe2c6';         // flat roof sections
export const LINEN = ['#f6eeda', '#edd9b8', '#e6c4a2'];   // faded awnings
export const IMPLUVIUM = '#b9cfd2';       // the basin under an atrium's roof opening
export const GARDEN_DEEP = '#c3d2a0';     // a peristyle garden: a little stronger than the park wash

export const TREE_CROWN = ['#999e50', '#8a9248', '#a3a657'];   // light olive (Astra's crown values; target lit pine #afa559)
export const TREE_CROWN_LIGHT = '#c4c56f';
export const TREE_CROWN_DARK = '#717a40';
export const TREE_TRUNK = '#a07c58';                            // warm bark

/** The sun the whole look is lit and shadowed with: azimuth clockwise from north, altitude above the horizon. */
export const SUN = { azimuth: 315, altitude: 50 };

/**
 * Unit vector from the ground towards the sun in the model frame (x east, y up, z south), the frame
 * modelMatrix() in map/maplibre-compat.js gives. Azimuth 315 puts the sun north-west, so shadows fall south-east.
 */
export const sunDir = (sun = SUN) => {
  const az = (sun.azimuth * Math.PI) / 180;
  const alt = (sun.altitude * Math.PI) / 180;
  return new THREE.Vector3(Math.sin(az) * Math.cos(alt), Math.sin(alt), -Math.cos(az) * Math.cos(alt)).normalize();
};

/** Ink line weight in CSS pixels at the focus distance, per edge class (see house-kit.js). */
// 12-21 flat look: inner lines thinner, the eave kept strong (Astra round 2: without it the roof floated over the wall);
// Astra round 3, a pen hierarchy: the silhouettes (landmark, eave, side) about 15 % stronger, windows and fine detail 12 % lighter
export const INK_WEIGHTS = {
  landmark: 1.8,   // the Colosseum: the eye finds it first
  eave: 1.8,      // street-side roof line (step 12: 2.1 read 3-4 px on the near eaves, Astra asked 20-30 % less)
  corner: 1.05,    // block corner, shop lintels (step 12: 1.6 read 3 px on the near corners, 15-25 % less)
  side: 1.3,      // other exposed top edges (step 12: with the eaves, 1.7)
  ridge: 0.95,
  frame: 0.75,     // near: the mouth of a window or a shop, its stone surround
  fine: 0.6,       // near-ring detail: lattices, shutter battens, balcony rails
  hair: 0.34,      // near: brick courses, stone joints, cracks in the plaster (vernacular.js courses)
  scallop: 0.7,    // the arc over each cover end along a near eave
};

/** A hex colour as a THREE.Color in linear working space. */
export const linear = (hex) => new THREE.Color(hex);
/** The wash of drawn foliage, deep shade to full light, a row per species (leaf-material.js SPECIES): read off the look target. */
export const LEAF_RAMPS = [
  ['#7d7434', '#a39c4d', '#c3ba60', '#dfd27c'],   // umbrella pine
  ['#454a26', '#636a35', '#828648', '#a5a561'],   // cypress
  ['#6d6c36', '#a19c58', '#cbc070', '#e2d98c'],   // bush
  ['#6b4a38', '#9a7150', '#bd8f63', '#d6b084'],   // bark
  // the trees of the other cities (2026-12-22): the same paper, the same light, each its own green
  ['#6a7638', '#95a24e', '#bac468', '#dce093'],   // date palm, its fronds (look army round 2: paler, as the references wash them)
  ['#80694e', '#a88c69', '#c5aa82', '#dcc8a3'],   // date palm, its ringed trunk
  ['#6b3518', '#9c5222', '#c47a33', '#e0a253'],   // dates
  ['#5d6a2f', '#86933f', '#adb658', '#d3d483'],   // plane
  ['#4f6a2e', '#76923e', '#9fb756', '#c8d77e'],   // lime
  ['#4c5527', '#6d7633', '#8f9645', '#b4b563'],   // oak
  ['#66742f', '#91a043', '#b9c45d', '#dbe08a'],   // poplar, lighter than the cypress
  ['#5b6650', '#7f8a6e', '#a3ad90', '#c8cfb4'],   // olive, silvery grey-green
  ['#2f4a22', '#4b6a30', '#6e8b42', '#98ac60'],   // orange tree, dark and glossy
  ['#a8461a', '#d06a22', '#ec8f2e', '#f8b85a'],   // oranges
  ['#46582a', '#687c39', '#8fa04d', '#b8c26e'],   // sycamore fig
  ['#6a6f52', '#8f9470', '#b3b48e', '#d3cfae'],   // tamarisk, feathery grey-green
];
/** The pen of drawn foliage: nearly black, as the target's trees are inked. */
export const LEAF_INK = '#2a1c11';
/** The sky's wash where it pooled, the paper of a cloud, and the thin line where the wash dried against it. */
export const SKY_BLUE = '#a9d6f5';
export const CLOUD_WHITE = '#fdfbf6';
export const CLOUD_LINE = '#9fbfd6';

/**
 * Look army round 1, LIGHT: a painter's light in place of the computer's shading (wash-material.js uPaint, ground-style.js
 * shadows). on: 1 paints, 0 is the old Lambert-like light exactly; ?paintLight=0 in the page's address turns it off too.
 *   steps: the faces fall into three values, lit, turned (a half step) and shade, instead of a tone for every angle;
 *   shade/cast: linear filters for the form shade (a light step under the warm light, still warm: a cool one turned Cairo's and Rome's walls violet) and for a cast shadow (a cool
 *   lavender glaze); sun: the warm cast of the light on lit faces; paper: how much of the paper the light lets through;
 *   foot: the soft dark wash where a wall meets the ground (metres, depth);
 *   air: aerial perspective from air[0] to air[1] metres: the value steps flatten and the colour pales into the warm haze.
 */
export const PAINT_LIGHT = {
  on: typeof location !== 'undefined' && /[?&]paintLight=0\b/.test(location.search) ? 0 : 1,
  shade: [0.9, 0.86, 0.81],
  cast: [0.8, 0.78, 0.88],
  sun: [1.0, 0.985, 0.94],
  paper: 0.1,
  foot: { m: 1.6, depth: 0.28 },
  air: [140, 1600],
};
