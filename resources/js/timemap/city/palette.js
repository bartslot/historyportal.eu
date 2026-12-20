import * as THREE from 'three';

// The look of the generated city (M0 of the Rome plan): History Lines in 3D. Colours are the ones
// the landmarks and the ordinary-houses fabric already use (map-landmarks.js, city-fabric.js), so a
// street, the Colosseum and a far house all belong to one hand. Hex strings here; convert with
// `linear()` for shaders and vertex colours (three's ColorManagement turns sRGB hex into linear).

/** Paper: the lesson map's land wash. Distance fades towards it. */
export const PAPER = '#f3e8cf';
/** Sepia ink (CHART.inkColor in map-chart.js). */
export const INK = '#4e3a2a';

export const PLASTER = ['#ecdcb8', '#e6cfa4', '#efe2c6', '#dfc497', '#e9d6b0', '#efe2c6', '#e6cfa4', '#ecdcb8'];
/** About one house in eight has an ochre or faded red finish. */
export const PLASTER_RARE = ['#d4a36f', '#bd795d'];
export const ROOF = ['#c8835f', '#bf7756', '#cf9068', '#b86f4f'];
export const STONE = '#ecdcb8';          // travertine, as the landmarks
export const SAND = '#d8b26e';           // arena floor
export const PAVING = '#cbc2b0';      // pale grey-brown basalt (Astra's look proposal)
export const PAVING_WORN = '#e4d9c0';
export const DIRT = '#d8c39a';
export const GARDEN = '#cfdcb4';        // pale green wash for gardens and parks
export const SHADOW_TINT = '#78859a';    // cool violet-grey the painted shadows are mixed with

/** Painted openings on a street wall: shop mouths, doors, windows (darker plaster, no geometry cut). */
export const OPENING = '#6a4f3a';
export const WINDOW = '#8d7357';
/** Real recesses (house-kit.js): the dark warm inside of a taberna or a doorway (Astra's look proposal, section 5). */
export const OPENING_DEEP = '#684c39';
export const TIMBER = '#9c6f49';          // balconies (maeniana), shutters
export const TIMBER_DARK = '#7d5638';
export const BRICK = '#c9906b';           // brick-faced ground floors and warehouses
export const TERRACE = '#dccba6';         // flat roof sections
export const LINEN = ['#efe6d0', '#e3c9a4', '#d9b08c'];   // faded awnings
export const IMPLUVIUM = '#a9c0c4';       // the basin under an atrium's roof opening
export const GARDEN_DEEP = '#b4c693';     // a peristyle garden: a little stronger than the park wash

export const TREE_CROWN = ['#5f7355', '#586c4f', '#66795b'];   // dark sage greens
export const TREE_TRUNK = '#8a6a4c';                            // warm bark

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
export const INK_WEIGHTS = {
  landmark: 1.6,   // the Colosseum: the eye finds it first
  eave: 1.25,      // street-side roof line (about 1.5-2 px close up, as the look target)
  corner: 0.9,     // block corner
  side: 0.8,       // other exposed top edges
  ridge: 0.55,
};

/** A hex colour as a THREE.Color in linear working space. */
export const linear = (hex) => new THREE.Color(hex);
