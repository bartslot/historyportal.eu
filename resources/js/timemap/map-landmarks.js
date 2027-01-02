import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import catalogue from './landmarks.json';
import { mapTransform, modelMatrix, settleGround } from '../map/maplibre-compat.js';
import { sharePictures } from '../map/tile-pictures.js';
import { rememberTerrainCoords } from '../map/terrain-coords.js';
import { buildFabric } from './city-fabric.js';
import { buildStreetScene, buildStreetSceneSteps, seenBehind, startView } from './city/street-scene.js';
import { groundDrawn } from './city/ground-drawn.js';
import { askShares, crew, fleetHand, masonsFor, nearFrom } from './city/crew.js';
import { townHeights } from './city/dem-heights.js';
import { loadPlants, plantsGrown } from './city/plants.js';
import { createInkMesh } from './city/ink-lines.js';
import { FADE_S } from './city/lod-fade.js';
import { addStreetGround, cutOnce } from './city/ground-style.js';
import { CITY_ZOOM, addCityPack, addShipCredit, citiesToKeep, cityIds, removeCityPack, tintRound, turnWaves } from './city/city-pack.js';
import { styleOf } from './city/styles.js';
import { buildPartsFar } from './city/monument-icon.js';
import { loadDemSampler } from './city/dem-sampler.js';
import { createCityUniforms, createWashMaterial, fadeRanges, shadeMultiplier } from './city/wash-material.js';
import { createCloudFlight, takeOff } from './city/cloud-flight.js';
import { createHorizonHills, createClouds, createFarPlain, plainDepth } from './city/horizon.js';
import { buildAmphitheatre, buildAmphitheatreFar } from './city/amphitheatre.js';
import { amphitheatreFootprint, mapLocal } from './city/no-overlap.js';
import { loadKit, creditLine } from './city/kit.js';
import { endSigns, groundInOne } from './city/map-signs.js';
import { addShips, shipCredit, SHIPS_URL } from './city/ships.js';
import { addPeople } from './city/people.js';
import { addSpectators } from './city/spectators.js';
import { pacer } from './city/pace.js';
import { warmHills, townInMind } from './city/warm-hills.js';
import { rehearsal, chipGate, linkList, sender } from './city/rehearse.js';
import { primerSteps, primerPeople } from './city/primer.js';
import * as LOOK from './city/palette.js';

// Famous buildings on the lesson map (Bart 2026-12-19: "if we zoom in, we will eventually see 3D
// blocks with little watercolour roofing"; first the Colosseum). Far out the building is the city's
// sign, a small pen-and-wash drawing the size of the chart's mountain signs (Bart 12-21: the old 90 px
// icon covered the coast); zoomed in it is the real thing at its real size. A click on it locks the map and flies down to it. Same machinery as the ships and horses (voyage-ships.js): a MapLibre custom
// layer drawn by three.js on the map's own GL context, each model stood on the ground with
// modelMatrix(). The difference is scale: a ship is a marker, held to a readable size on screen,
// while a building is the real thing at its real size and place, so it is placed by its footprint.
//
// The look is History Lines rather than the model's photo textures: paper-coloured stone with a
// loose watercolour drift, thin sepia ink on the edges, the arena sand washed in ochre.
//
// Lazy: lesson-map.js imports this only once the close-up coast is there, and a model is fetched
// the first time the camera is close enough to see it.

export const LANDMARKS = Array.isArray(catalogue?.landmarks) ? catalogue.landmarks : [];
/** Close-up packs per city: its hills (elevation tiles) and its water (scripts/build-city-pack.py). */
export const CITIES = Array.isArray(catalogue?.cities) ? catalogue.cities : [];

export { CITY_ZOOM };
const TERRAIN_EXAGGERATION = 2;     // Rome's hills are 40-60 m: a touch more than life, so they read
/** A city's generated houses show from this zoom (a few streets across the screen). */
export const FABRIC_ZOOM = 13.5;

/**
 * Far out a landmark is the sign of its city, drawn about as big as the chart's mountain signs: ICON_MIN_PX long at
 * country zoom, growing to ICON_PX by zoom 10; once its real size is bigger, the real size wins (Bart 12-21: at 90 px the
 * Colosseum covered the coast by Rome and dwarfed Italy).
 */
export const ICON_MIN_PX = 28;
export const ICON_PX = 40;
/** A sign made of parts is this much bigger: its parts are finer than the Colosseum's ring. */
const PARTS_ICON = 1.3;
/** The sign's length on screen at a zoom, before the real size takes over. */
export const iconPx = (zoom) => ICON_MIN_PX + (ICON_PX - ICON_MIN_PX) * smoothstep(4, 10, zoom);
/**
 * A landmark with a far icon (city/amphitheatre.js buildAmphitheatreFar) is that drawing far out, seen from FAR_ELEV
 * degrees above at the least (like the chart's peaks, which stand upright whatever the pitch). Between FAR_MORPH its
 * view and height come down to the map's own, so it is the building's shape when the detailed model takes over, and
 * between FAR_FADE the two cross by a dither (each pixel is one or the other, never both blended).
 */
export const FAR_ELEV = 32;
export const FAR_MORPH = [11.5, 13.3];
export const FAR_FADE = [13.2, 13.7];
/** How much of the far icon (1) and of the detailed model (0) a zoom shows. */
export const farShare = (zoom) => 1 - smoothstep(FAR_FADE[0], FAR_FADE[1], zoom);
/** Icons show at every zoom, the whole world included (Bart 2026-12-19: "rome should be shown always"). */
const SHOW_FROM = 0;
/** Where a click on the icon flies to. */
const FLY_ZOOM = 16.6;
const FLY_PITCH = 55;
const FLY_MS = 6000;
/** How long a click on a town waits for its plan (plan.json, ~2.6 MB for Rome) before it sets off without it; it then turns
 *  toward the plan's start view when the plan comes in (flyOnPlan). Bart 12-23: the first click on Rome flew to the old high
 *  view, as the plan was fetched only once the town was in view (zoom 10), after the flight had picked its view. */
export const PLAN_WAIT_MS = 300;

/**
 * Fly as soon as the view is known. The plan in within `ms`: `go(view)` once, with its view. Slower: `go(null)` at once (the
 * flight sets off toward the landmark), then `retarget(view)` when the plan comes in with a view. Resolves to what happened.
 * @param {Promise<any>} plan the town's plan.json
 * @param {(data: any) => any} viewOf its start view (street-scene.js startView)
 */
export function flyOnPlan(plan, viewOf, { go, retarget, ms = PLAN_WAIT_MS, wait = (t) => new Promise((r) => setTimeout(r, t)) }) {
  const view = Promise.resolve(plan).then((d) => viewOf(d) || null, () => null);
  return Promise.race([view.then((v) => ({ v })), wait(ms).then(() => null)]).then((inTime) => {
    if (inTime) { go(inTime.v); return 'in-time'; }
    go(null);
    return view.then((v) => { if (v) retarget(v); return v ? 'retargeted' : 'no-view'; });
  });
}
/** Did a flight end somewhere else than its view? (a tenth of a zoom, a degree, a few metres on the screen's scale) */
export function isOffView(now, view) {
  const c = Array.isArray(view.center) ? view.center : [view.center.lng, view.center.lat], turn = (((now.bearing - view.bearing) % 360) + 540) % 360 - 180;
  const reach = 40 / 2 ** view.zoom;   // about 30 px
  return Math.abs(now.zoom - view.zoom) > 0.1 || Math.abs(now.pitch - view.pitch) > 1 || Math.abs(turn) > 1
    || Math.abs(now.center.lng - c[0]) * Math.cos((c[1] * Math.PI) / 180) > reach || Math.abs(now.center.lat - c[1]) > reach;
}
/**
 * How high the middle of the view lies during a flight, `k` of the way (0..1): from the height it left to the height of the
 * ground where it lands, all of it while the map is still far out. `from` is where in the flight that height became known.
 */
export function flightLevel(start, end, k, from = 0) {
  return start + (end - start) * smoothstep(from, Math.min(0.98, Math.max(from + 0.25, 0.55)), k);
}
const EARTH_CIRCUMFERENCE = 40_075_000;

function smoothstep(a, b, x) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

const STONE = '#ecdcb8';      // travertine on paper: a shade warmer than the chart's land, so it reads as built
const SAND = '#d8b26e';       // the arena floor
const INK = '#4e3a2a';        // CHART.inkColor (map-chart.js)
const EDGE_ANGLE = 35;        // degrees between faces before an edge gets a line: the arches, not every facet
// A building ICON_PX long is all edges, so the ink comes in as it grows: light while small, firmer up close.
const INK_FAR = 0.35;
const INK_NEAR = 0.7;
/** Ink opacity for a building drawn `px` long on screen. */
export const inkAt = (px) => INK_FAR + (INK_NEAR - INK_FAR) * smoothstep(ICON_PX, ICON_PX * 4, px);
const WASH = 0.07;            // how far the watercolour drift moves the colour, either way
const POOL = 0.12;            // pigment pools at the foot of a wall: this much darker at the ground


/** Ground metres per screen pixel at a latitude and zoom (MapLibre's 512 px tiles). */
export const metresPerPixel = (lat, zoom) => (EARTH_CIRCUMFERENCE * Math.cos((lat * Math.PI) / 180)) / (512 * Math.pow(2, zoom));

/**
 * How much bigger than life a landmark is drawn: 1 once its real length is at least `px` on screen,
 * more as the camera pulls away, so it holds `px` (iconPx at the zoom) as the city's sign.
 */
export const iconScale = (lengthM, mpp, px = ICON_PX) => Math.max(1, (px * mpp) / (Number(lengthM) || 100));

/** Whether a landmark belongs on a map of this year. */
export const standsIn = (lm, year) =>
  !Number.isFinite(year) || ((lm.from ?? -Infinity) <= year && year <= (lm.to ?? Infinity));

// A cheap, smooth value noise: the drift of a wash across a wall, not a texture.
const drift = (x, y, z) =>
  Math.sin(x * 0.045 + Math.sin(z * 0.03) * 2.1) * 0.5 +
  Math.sin(z * 0.052 + y * 0.04 + 1.7) * 0.35 +
  Math.sin((x + z) * 0.11 + 0.6) * 0.15;

// One ink for every landmark, so a zoom changes it once.
const inkMaterial = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: INK_NEAR });

/**
 * Let a material fade in by a screen dither, as the wash does (uFade, and the wash's own hash, so the far icon's
 * inverted dither leaves exactly these pixels): a pixel is drawn or not, never a see-through ghost of the building.
 */
const ditherFade = (material, fade) => {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uFade = fade;
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `uniform float uFade;
float fadeHash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
void main() {
  if (fadeHash(floor(gl_FragCoord.xy)) >= uFade) discard;`);
  };
  material.customProgramCacheKey = () => 'landmark-dither';
};

/**
 * The zoom that gives a hero view the same picture on every screen: a map's camera backs off as its window grows taller, and
 * the views (scripts/city/cities) are framed on a window VIEW_H pixels high.
 */
const VIEW_H = 720;
export const viewZoom = (view, map) => view.zoom + Math.log2((map.getCanvas?.().clientHeight || VIEW_H) / VIEW_H);

/**
 * Paint one mesh: a watercolour wash in vertex colours (drift, and pooling towards the ground), flat
 * shaded so the low-poly facets read as brush strokes, and the hard edges inked over it.
 */
const paint = (mesh, base, height, look = null, recessAt = null, fade = null) => {
  const geom = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
  geom.deleteAttribute('uv');
  const pos = geom.attributes.position;
  const c = new THREE.Color(base);
  const out = new Float32Array(pos.count * 3);
  const heights = new Float32Array(pos.count);
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);   // metres, ground at y = 0
    // In the city look the wash material adds drift, light and pooling itself; here it is baked in.
    // Its arches and passages are painted deeper, the way the target fills them with a warm brown wash.
    const deep = look && recessAt ? recessAt(v) : 0;
    const k = look ? 1 - 0.4 * deep : 1 + WASH * drift(v.x, v.y, v.z) - POOL * (1 - Math.min(1, v.y / (height * 0.35)));
    out[i * 3] = c.r * k;
    out[i * 3 + 1] = c.g * (look ? 1 - 0.46 * deep : k);
    out[i * 3 + 2] = c.b * (look ? 1 - 0.54 * deep : k);
    heights[i] = Math.max(0, v.y);
  }
  geom.setAttribute('color', new THREE.BufferAttribute(out, 3));
  geom.computeVertexNormals();
  mesh.geometry = geom;
  if (look) {
    // One hand for the houses and the building among them: the city's wash, lit by the same sun, in the same haze.
    geom.setAttribute('height', new THREE.BufferAttribute(heights, 1));
    mesh.material = createWashMaterial(look.uniforms);
  } else {
    mesh.material = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    if (fade) ditherFade(mesh.material, fade);
  }

  const edges = new THREE.EdgesGeometry(geom, EDGE_ANGLE);
  if (look) {
    // Seen across the roofs the crown of short upright edges (corbels, mast sockets) closes into a dark comb: leave those out.
    const p = edges.attributes.position, keep = [];
    const a = new THREE.Vector3(), b = new THREE.Vector3();
    for (let i = 0; i < p.count; i += 2) {
      a.fromBufferAttribute(p, i).applyMatrix4(mesh.matrixWorld);
      b.fromBufferAttribute(p, i + 1).applyMatrix4(mesh.matrixWorld);
      const len = a.distanceTo(b);
      const crown = Math.max(a.y, b.y) > height * 0.8;
      if (crown && (len < 2 || Math.abs(a.y - b.y) > len * 0.7)) continue;
      keep.push(p.getX(i), p.getY(i), p.getZ(i), p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1));
    }
    edges.setAttribute('position', new THREE.Float32BufferAttribute(keep, 3));
  }
  const lines = new THREE.LineSegments(edges, inkMaterial);
  mesh.add(lines);
};

/**
 * Stand a loaded model on the map's convention: its real length in metres along the bearing of
 * its long axis, feet on y = 0, centred on its footprint. Returns the group to place.
 */
const prepare = (gltf, lm, look = null) => {
  const obj = gltf.scene;
  obj.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(obj);
  const size = box.getSize(new THREE.Vector3());
  const along = size.x > size.z ? 'x' : 'z';
  const scale = (Number(lm.length_m) || 100) / Math.max(size.x, size.z);
  const centre = box.getCenter(new THREE.Vector3());

  // Recentre and rescale in the model's own frame, so the wash below works in metres.
  const fit = new THREE.Group();
  obj.position.set(-centre.x, -box.min.y, -centre.z);
  fit.add(obj);
  fit.scale.setScalar(scale);
  // Long axis to north (-Z in modelMatrix's frame), then turned to its bearing (clockwise from north).
  const toNorth = along === 'x' ? Math.PI / 2 : 0;
  fit.rotation.y = toNorth - ((Number(lm.bearing) || 0) * Math.PI) / 180;
  fit.updateMatrixWorld(true);

  const height = size.y * scale;
  const ground = new Set(Array.isArray(lm.ground) ? lm.ground : []);
  const fade = { value: 1 };
  const meshes = [];
  fit.traverse((n) => { if (n.isMesh) meshes.push(n); });
  // City look: how deep a point lies behind the outer face of a round or oval building (0 on the face,
  // 1 in an arch or a passage, 0 again in the open middle). The outer face is the largest radius found at
  // each height, measured as a share of the footprint's half axes.
  let recessAt = null;
  if (look) {
    const half = Math.max(size.x, size.z) * scale / 2, halfShort = Math.min(size.x, size.z) * scale / 2;
    const turn = -fit.rotation.y, ct = Math.cos(turn), st2 = Math.sin(turn);
    const radius = (v) => {
      const x = v.x * ct + v.z * st2, z = -v.x * st2 + v.z * ct;   // back into the model's own axes
      return along === 'x' ? Math.hypot(x / half, z / halfShort) : Math.hypot(x / halfShort, z / half);
    };
    const BIN = 1.5, outer = [];
    const v = new THREE.Vector3();
    for (const m of meshes) {
      const pos = m.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
        const k = Math.max(0, Math.floor(v.y / BIN));
        outer[k] = Math.max(outer[k] ?? 0, radius(v));
      }
    }
    recessAt = (p) => {
      const k = Math.max(0, Math.floor(p.y / BIN));
      const o = Math.max(outer[k] ?? 0, outer[k + 1] ?? 0, outer[k - 1] ?? 0) || 1;
      const rel = (o - radius(p)) / o;
      return smoothstep(0.004, 0.02, rel) * (1 - smoothstep(0.1, 0.16, rel));
    };
  }
  for (const m of meshes) {
    const name = `${m.name} ${m.material?.name || ''}`;
    paint(m, [...ground].some((g) => name.includes(g)) ? (look ? LOOK.SAND : SAND) : (look ? LOOK.STONE : STONE), height, look, recessAt, fade);
  }
  // MapLibre hands three.js a projection straight to clip space, so its frustum is not the view's.
  fit.traverse((n) => { n.frustumCulled = false; });

  const group = new THREE.Group();   // scaled up as the city's icon far out; the paint above stays put
  group.add(fit);
  group.userData.fade = look ? look.uniforms.uFade : fade;
  return group;
};

/**
 * Add the landmark layer to a lesson map.
 *
 * @param {import('maplibre-gl').Map} map
 * @param {{ beforeId?: string, year?: number }} [opts]
 * @returns {{ setYear(y: number): void, destroy(): void }}
 */
export function addMapLandmarks(map, { beforeId, year: startYear } = {}) {
  let year = Number(startYear);
  const camera = new THREE.Camera();
  const scene = new THREE.Scene();
  // The ships' light (voyage-ships.js), with the sun from the north-west as on a drawn map.
  scene.add(new THREE.AmbientLight(0xffffff, 1.9));
  const sun = new THREE.DirectionalLight(0xfff3d6, 1.6);
  sun.position.set(-0.6, 1, -0.5);
  scene.add(sun);
  let renderer = null;

  // ?lookTest=street: the city look (city/*.js). Its uniforms are shared by the houses, their ink, the kit
  // pieces and, in this mode, the landmark models, so everything stands in one light and one haze.
  const streetTest = typeof location !== 'undefined' && /[?&]lookTest=street\b/.test(location.search);
  if (streetTest && !/[?&]ownpictures\b/.test(location.search)) try { sharePictures(map); rememberTerrainCoords(map); } catch (e) { console.warn('[map-landmarks] the map works as it does without help', e); }
  const cityUniforms = streetTest ? createCityUniforms() : null;
  // The landmarks never wait for the houses' ground: their own fade stays at 1.
  const landmarkLook = streetTest ? { uniforms: { ...cityUniforms, uFade: { value: 1 }, uRise: { value: 1 } } } : null;
  const horizon = streetTest ? new THREE.Group() : null;
  if (horizon) {
    horizon.name = 'horizon';
    horizon.add(createClouds());
    horizon.add(createHorizonHills());
    horizon.add(createFarPlain());
    horizon.visible = false;
    scene.add(horizon);
    // A pale wash of sky over the roofs, running to paper at the horizon, and the far ground lost in haze.
    // horizon.userData.haze: the far ground's paling colour, when a town by the sea brings its own (styles.js hills.haze)
    const sky = () => {
      try {
        map.setSky({
          'sky-color': LOOK.SKY, 'horizon-color': horizon.userData.haze ?? LOOK.SKY_HORIZON, 'fog-color': horizon.userData.haze ?? LOOK.FAR_GROUND,
          'sky-horizon-blend': 0.85, 'horizon-fog-blend': 0.75, 'fog-ground-blend': 0.25, 'atmosphere-blend': 0,
        });
      } catch (_) { /* a style without sky support: the page background shows */ }
    };
    horizon.userData.sky = sky;
    // Set now if the style takes it, and again when the map has loaded and settled: isStyleLoaded() can be
    // false after 'load' has already fired (sources still arriving), and the sky was then never set.
    if (map.isStyleLoaded?.()) sky();
    map.once('load', sky);
    map.once('idle', sky);
    // The chart's peak and forest symbols are map signs: seen from among the roofs they would stand on the horizon as cut-outs. They
    // fade on the way down and are out of the picture from SIGNS_TO on (city/map-signs.js).
    const signs = () => endSigns(map);
    signs();
    map.on('zoomend', signs);
    map.on('idle', signs);
  }

  const loaded = new Map();   // id -> THREE.Group | 'pending' | 'failed'
  const ensure = (lm) => {
    if (lm.city_look?.parts) return null;   // a monument of a plan is built with its town (street-scene.js), not here
    const got = loaded.get(lm.id);
    if (got) return typeof got === 'string' ? null : got;
    // City look: a building the kit can build by code (landmarks.json `city_look`) is built, not fetched.
    if (landmarkLook && lm.city_look?.kind === 'amphitheatre') {
      const built = buildAmphitheatre({ length_m: lm.length_m, ...lm.city_look }, landmarkLook.uniforms);
      built.rotation.y = -((Number(lm.bearing) || 0) * Math.PI) / 180;   // long axis to north, then to its bearing
      const group = new THREE.Group();
      group.add(built);
      group.userData.fade = landmarkLook.uniforms.uFade;
      group.visible = false;
      scene.add(group);
      loaded.set(lm.id, group);
      return group;
    }
    loaded.set(lm.id, 'pending');
    new GLTFLoader().load(lm.model, (gltf) => {
      const group = prepare(gltf, lm, landmarkLook);
      group.visible = false;
      scene.add(group);
      loaded.set(lm.id, group);
      map.triggerRepaint();
    }, undefined, () => {
      loaded.set(lm.id, 'failed');
      console.warn('[map-landmarks] model failed to load', lm.model);
    });
    return null;
  };

  // ── The far icon: the landmark as a sign of its city (city/amphitheatre.js buildAmphitheatreFar) ─────────
  // Drawn in screen space: an orthographic camera puts it on its place on the map, ICON_MIN_PX..ICON_PX long, seen from
  // FAR_ELEV degrees above at the least, lit from the upper left as the chart's drawings are, its shade side a warm ochre.
  const farCamera = new THREE.Camera();
  const farUniforms = createCityUniforms();
  farUniforms.uMPerW.value = 0;       // no haze, no ink fade: one picture at one distance
  farUniforms.uCenterW.value = 1;     // clip w is 1 everywhere, so the pen keeps its width
  farUniforms.uSunDir.value = new THREE.Vector3(-0.8, 0.45, 0.4).normalize();   // in the icon's screen frame: x right, y up, z out of the screen
  farUniforms.uShadeMul.value = shadeMultiplier('#d2b088');
  const farIcons = new Map();   // id -> THREE.Group
  const farFor = (lm) => {
    if (lm.city_look?.kind !== 'amphitheatre' && !lm.city_look?.parts) return null;
    let g = farIcons.get(lm.id);
    if (!g) {
      g = lm.city_look.parts ? buildPartsFar(lm, farUniforms) : buildAmphitheatreFar({ length_m: lm.length_m, width_m: lm.city_look.width_m, height_m: lm.city_look.height_m, bays: lm.city_look.far_bays ?? 16 }, farUniforms);
      g.matrixAutoUpdate = false;
      g.visible = false;
      scene.add(g);
      farIcons.set(lm.id, g);
    }
    return g;
  };
  const turnY = new THREE.Matrix4(), stretch = new THREE.Matrix4();

  // CC BY asks for the maker's name where the model shows: a footprint source carries it, so the
  // map's own (i) lists it on the close-ups that draw the building and nowhere else.
  const SOURCE = 'landmarks-credit';
  const credit = [...new Set(LANDMARKS.map((l) => l.attribution).filter(Boolean))].join(' · ');
  try {
    map.addSource(SOURCE, {
      type: 'geojson',
      attribution: credit,
      data: {
        type: 'FeatureCollection',
        features: LANDMARKS.map((l) => ({ type: 'Feature', properties: { id: l.id }, geometry: { type: 'Point', coordinates: [l.lng, l.lat] } })),
      },
    });
    map.addLayer({ id: SOURCE, type: 'circle', source: SOURCE, minzoom: SHOW_FROM, paint: { 'circle-opacity': 0, 'circle-stroke-opacity': 0, 'circle-radius': 1 } });
  } catch (_) { /* a re-added style: the credit is already there */ }

  // the chart's own papers (sea grain, land) are patterns too, on flat ground: one cut for all the close views
  for (const [id, z] of [['chart-world', 12], ['chart-land', 12], ['chart-detail']]) cutOnce(map.getSource(id), z);

  // ── The city's ground: hills and water (city/city-pack.js) ─────────────────
  // Only the town the class is near is on the map. It comes on before its first layer shows, and goes when another town is
  // near or its own years (landmarks.json from, to) are over.
  const streets = new Map();   // city id -> { data, group, grounded, removeGround } | 'pending'
  const packs = new Set();   // ids of the towns whose ground is on the map
  let ahead = null;          // the town a flight is on its way to
  let shipCredits = null;
  const creditShips = (c) => {
    if (streetTest && shipCredits && c.ships?.length) addShipCredit(map, c, shipCredit(shipCredits, c.ships.map((s) => s.model)));
  };
  // a town's water, fetched once, for its shadows (ground-style.js) and its roofs beyond the plan
  const waters = new Map();
  const waterOf = (c) => {
    if (!waters.has(c.id)) waters.set(c.id, c.water ? fetch(`${location.origin}${c.water}`).then((r) => r.json()).catch(() => null) : null);
    return waters.get(c.id);
  };
  // Bart, 2026-12: "please make it smooth when zooming in". The sums of a town and of its ground are done in two workers
  // (city/town-worker.js) while the class flies; where there are none, or one fails, here between the frames as before.
  // ?oneThread: without them, to compare.
  const crewOf = () => (streetTest && typeof Worker !== 'undefined' && !/[?&]oneThread\b/.test(location.search) ? crew() : null);
  const builders = crewOf(), painters = crewOf(), masons = builders ? Array.from({ length: masonsFor() }, crewOf) : [];   // masons: a town's houses, shared between them
  let ended = false;   // the map is being taken down
  const filesOf = (c) => ({ plan: new URL(c.plan || c.street_m0, location.href).href, water: c.water ? new URL(c.water, location.href).href : null });
  const layStreet = (c, st) => {
    st.removeGround ??= addStreetGround(map, st.data, beforeId, { work: painters?.works() ? (what, args) => painters.ask('ground', { ...filesOf(c), what, args }) : null, city: c.id === 'rome' ? null : c.id, colours: groundColours(st.data), standing: st.group?.userData.treesStanding, water: st.data.style ? waterOf(c) : null, waterColour: styleOf(st.data.style)?.water, ...(c.reference ? { referenceUrl: c.reference, show: showReference } : {}) });
  };
  const keptCities = () => {
    const { lng, lat } = map.getCenter(), box = map.getCanvas();
    return new Set(citiesToKeep(CITIES, [...packs], { lng, lat, zoom: map.getZoom(), px: Math.max(box.clientWidth, box.clientHeight) || 1280 }, (c) => standsIn(c, year), ahead));
  };
  const arrive = (keep) => {
    for (const c of CITIES) {
      if (!keep.has(c.id) || packs.has(c.id)) continue;
      packs.add(c.id);
      addCityPack(map, c, beforeId);
      creditShips(c);
      const st = streets.get(c.id);
      if (st && st !== 'pending') layStreet(c, st);
    }
  };
  const leave = (keep) => {
    for (const c of CITIES) {
      if (keep.has(c.id) || !packs.delete(c.id)) continue;
      const st = streets.get(c.id);
      if (st && st !== 'pending') { st.removeGround?.(); st.removeGround = null; }
      removeCityPack(map, c);
    }
  };

  // Relief only where a city's hills are loaded, and only close in: the chart itself stays flat.
  let terrainOn = null;
  const cityInView = () => {
    if (map.getZoom() < CITY_ZOOM) return null;
    const { lng, lat } = map.getCenter();
    return CITIES.find((c) => c.terrain && standsIn(c, year) && lng >= c.bbox[0] && lng <= c.bbox[2] && lat >= c.bbox[1] && lat <= c.bbox[3]) || null;
  };
  // ?lookTest=street (plan v2, M0): one street on a real slope by the Colosseum. Hills come down
  // from 2x to their real height by zoom 13.3, before any house stands on them.
  const showReference = streetTest && /[?&]ref=1\b/.test(location.search);
  const REAL_HILLS_ZOOM = 13.3;
  // the near ring's detail is under a pixel further out than this. 18.2 left the houses in front of Baghdad's start view (17.7: 64 m up)
  // bare boxes, and Paris's (18.0) (Mac, check 64)
  const NEAR_RING_ZOOM = 17.5;
  const RING_FAR_UNDER = 17;   // step 8: under this zoom (the mid and far views) the roofs beyond the plan show too
  const SEATS_ZOOM = 15.6;     // the full seats of the Circus tell from further off
  const PEOPLE_ZOOM = 16.8;   // from here a person is a few pixels tall
  const RISE_FROM = 14.2, RISE_TO = 15.9;   // 3D houses grow out of the 2D plan between these zooms
  const CLEAR_UNDER = 16.2;                 // under this zoom the town is drawn over the terrain, not into it
  const exaggerationAt = (z) => {
    if (!streetTest) return TERRAIN_EXAGGERATION;
    const t = Math.min(1, Math.max(0, (z - 12) / (REAL_HILLS_ZOOM - 12)));
    return Math.round((TERRAIN_EXAGGERATION + (1 - TERRAIN_EXAGGERATION) * t) * 4) / 4;   // steps of 0.25
  };
  let terrainExag = null;
  const oneGround = streetTest ? groundInOne(map) : null;
  const updateTerrain = () => {
    const keep = keptCities();
    arrive(keep);
    const c = cityInView();
    const want = c ? cityIds(c).dem : null;
    const exag = want ? exaggerationAt(map.getZoom()) : null;
    try { if (want) oneGround?.gather(); else if (terrainOn) oneGround?.back(); } catch (_) { /* the style is being replaced */ }
    if (want !== terrainOn || exag !== terrainExag) {
      terrainOn = want;
      terrainExag = exag;
      try { map.setTerrain(want ? { source: want, exaggeration: exag } : null); } catch (_) {}
    }
    leave(keep);   // after the terrain has let go of its hills
    try { tintRound(map, c ?? CITIES.find((o) => o.id === ahead)); } catch (_) { /* the style is being replaced */ }
  };
  // Every town that was once flown to stayed on the graphics chip and in memory, a few hundred MB each: a class that saw them all had a
  // page of several GB. The one on the map and the one before it stay (back and forth is quick), the others go, and are built again when asked.
  // On a computer of 8 GB or less (a school laptop) only the one on the map stays; a browser that does not say counts as large.
  const TOWNS_KEPT = (globalThis.navigator?.deviceMemory ?? 16) <= 8 ? 1 : 2, visited = [], HIGH_UP = 9;
  const release = (keeps) => {
    for (const [id, st] of streets) {
      if (keeps(id) || st === 'pending' || !st.group || st.people === undefined) continue;   // (still coming in)
      streets.delete(id);
      st.removeGround?.();
      scene.remove(st.group);
      st.group.userData.dispose();
      builders?.ask('forget', { plan: st.files.plan }).catch(() => {});
    }
  };
  // Where only one town is kept, the old one goes while the flight is high up, out of sight of both: they stood in memory together
  // until the landing, and that was the page's peak (Mac check 44).
  const halfway = () => {
    if (flying && ahead && map.getZoom() < 12) try { tintRound(map, CITIES.find((o) => o.id === ahead)); } catch (_) { /* the style is being replaced */ }   // out of sight still
    if (TOWNS_KEPT > 1 || !flying || !ahead || map.getZoom() > HIGH_UP) return;
    release((id) => id === ahead);
  };
  const letGo = () => {
    const here = cityInView();
    if (!streetTest || ended || flying || !here || map.isMoving()) return;
    if (visited.includes(here.id)) visited.splice(visited.indexOf(here.id), 1);
    visited.unshift(here.id);
    if (!streets.get(here.id)?.group) { setTimeout(letGo, 3000); return; }   // first the one we are in
    release((id) => visited.indexOf(id) >= 0 && visited.indexOf(id) < TOWNS_KEPT || inMind?.id === id && !visited.includes(id));
    visited.length = Math.min(visited.length, TOWNS_KEPT);
  };
  const arrived = () => { if (!map.isMoving()) setTimeout(letGo, 1500); if (!map.isMoving()) ahead = null; };   // (a change of lens in flight is a moveend too)
  map.on('moveend', arrived); map.on('zoom', halfway);
  const settled = settleGround(map);
  map.on('moveend', updateTerrain);
  map.on('zoomend', updateTerrain);
  map.on('moveend', () => { for (const c of CITIES) if (packs.has(c.id)) turnWaves(map, c, map.getBearing()); });
  const onWay = () => arrive(keptCities());   // the ground comes on during the way in, the hills rise at its end
  if (!streetTest) map.on('move', onWay);
  if (streetTest) { map.on('zoom', updateTerrain); map.on('move', updateTerrain); }   // move: gliding into the city, the hills stayed off until the glide ended
  updateTerrain();
  // while the map stands still before the first flight: the hills' shaders, then the town this map is about, worked out and drawn once
  let inMind = null;
  const standing = () => CITIES.filter((c) => c.terrain && standsIn(c, year));
  const coolHills = streetTest ? warmHills(map, () => !terrainOn && standing().length > 0, () => {
    if (ended || flying || map.isMoving() || !builders?.works()) return;
    inMind = townInMind(map.getCenter(), standing());
    if (inMind) streetFor(inMind);
    prime();
  }) : null;
  // and one of everything a town is drawn with (city/primer.js): a town that came in late made its shaders in one stop before the landing
  let primer = null, primed = false;
  const prime = () => {
    if (primer || !standing().length) return;
    let plantsIn = false;
    loadPlants().then(() => { plantsIn = true; }, () => { plantsIn = true; });
    const towns = standing().filter((c) => c.plan || c.street_m0).map((c) => c.id);
    const steps = primerSteps(towns, { uniforms: ownUniforms(), kit: cityKit, plants: plantsGrown(), plantsPending: () => !plantsIn });
    const run = () => {
      if (ended) return;
      if (flying || map.isMoving()) { setTimeout(run, 500); return; }   // a flight has the frames to itself
      const until = performance.now() + SLICE_MS;
      let r;
      try { do { r = steps.next(); } while (!r.done && r.value !== 'wait' && performance.now() < until); } catch (e) { console.warn('[map-landmarks] no shaders ahead', e); return; }
      if (!r.done) { later(run, r.value === 'wait' ? 30 : 0); return; }
      const group = r.value;
      const ready = () => { if (ended) return; group.userData.linked = false; primer = group; scene.add(group); map.triggerRepaint(); };
      // its people (2.5 MB) after the land and the hills: on a slow line they came in first, and the class flew over an empty sea (Mac, check 63)
      const since = performance.now(), busy = () => [...streets.values()].some((st) => st === 'pending' || st.demWait) || !map.areTilesLoaded();
      const people = () => { if (ended) return; if (busy() && performance.now() - since < 30000) setTimeout(people, 250); else primerPeople(group, towns[0]).then(ready, ready); };
      people();
    };
    later(run, 0);
  };

  // ── The city's houses (city-fabric.js) ──────────────────────────────────────
  // A pack may carry generated houses. One still marked `preview` (a look test on today's
  // footprints, not the period) loads only with ?lookTest in the address.
  const lookTest = typeof location !== 'undefined' && /[?&]lookTest\b/.test(location.search);
  const fabrics = new Map();   // city id -> { boxes, group, grounded } | 'pending'
  const fabricFor = (c) => {
    if (!c.fabric || (c.fabric_preview && !lookTest)) return null;
    const got = fabrics.get(c.id);
    if (got) return got === 'pending' ? null : got;
    fabrics.set(c.id, 'pending');
    fetch(c.fabric).then((r) => r.json()).then((j) => {
      fabrics.set(c.id, { boxes: j.boxes || [], group: null, grounded: false, origin: { lng: c.fabric_origin[0], lat: c.fabric_origin[1] } });
      map.triggerRepaint();
    }).catch(() => console.warn('[map-landmarks] houses failed to load', c.id));
    return null;
  };
  const elevation = (lng, lat) => {
    try { const h = map.queryTerrainElevation([lng, lat]); return Number.isFinite(h) ? Math.max(0, h) : null; } catch (_) { return null; }
  };
  // Build (or rebuild once the hills are in) the houses, each standing on its own street level.
  const fabricGroup = (f) => {
    const terrainReady = !!map.terrain && elevation(f.origin.lng, f.origin.lat) !== null;
    if (f.group && (f.grounded || !terrainReady)) return f.group;
    if (f.group) { scene.remove(f.group); f.group.traverse((n) => { n.geometry?.dispose?.(); n.material?.dispose?.(); }); }
    f.group = buildFabric(f.boxes, f.origin, terrainReady ? (lng, lat) => elevation(lng, lat) ?? 0 : () => 0);
    f.grounded = terrainReady;
    f.group.visible = false;
    scene.add(f.group);
    return f.group;
  };
  // The Roman kit (free models, low poly): fetched once in the city look. Its makers are named where the
  // pieces show, the same way as the landmarks' makers: a source that carries the credit.
  const KIT_URL = '/timemap/assets/kit/kit-roman.glb', KIT_USED = ['amphora', 'dolium', 'bowl'];   // the trees are drawn by code now (city/trees.js)
  const cityKit = streetTest ? loadKit(KIT_URL, () => map.triggerRepaint()) : null;
  if (streetTest) {
    fetch('/timemap/assets/kit/credits.json').then((r) => (r.ok ? r.json() : null)).then((credits) => {
      const line = creditLine(credits, KIT_USED);
      const at = CITIES.find((c) => c.plan || c.street_m0);
      if (!line || !at || map.getSource('city-kit-credit')) return;
      const [x0, y0, x1, y1] = at.bbox;
      map.addSource('city-kit-credit', { type: 'geojson', attribution: line,
        data: { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [(x0 + x1) / 2, (y0 + y1) / 2] } } });
      map.addLayer({ id: 'city-kit-credit', type: 'circle', source: 'city-kit-credit', minzoom: NEAR_RING_ZOOM - 1.5, paint: { 'circle-opacity': 0, 'circle-stroke-opacity': 0, 'circle-radius': 1 } });
    }).catch(() => { /* no credits file: nothing to show */ });
  }
  // The ships' makers are named where their ships lie (CC BY).
  if (streetTest && CITIES.some((c) => c.ships?.length)) {
    fetch(`${SHIPS_URL}/credits.json`).then((r) => (r.ok ? r.json() : null)).then((credits) => {
      shipCredits = credits;
      for (const c of CITIES) if (packs.has(c.id)) creditShips(c);
    }).catch(() => { /* no credits file: nothing to show */ });
  }
  // M0 street: ground layers by MapLibre (they drape), houses, ink and trees by the kit in city/.
  // every town has its own table of house heights and near houses; the light, the haze and the pen are shared
  const ownUniforms = () => ({ ...cityUniforms, uNearFlags: { value: null }, uGroundY: { value: null } });
  const groundColours = (data) => { const s = styleOf(data.style); return s ? { ...s.ground, roof: s.far?.roofs?.[0] } : undefined; };
  // Each town's plan is fetched once, by whichever wants it first: a hover or click on its landmark, or the town in view.
  const plans = new Map();      // city id -> Promise of its plan.json
  const planData = new Map();   // city id -> the plan, once in
  const planOf = (c) => {
    if (!plans.has(c.id)) {
      const p = fetch(c.plan || c.street_m0).then((r) => r.json());
      plans.set(c.id, p);
      p.then((d) => { planData.set(c.id, d); }, () => { plans.delete(c.id); });
    }
    return plans.get(c.id);
  };
  const streetFor = (c) => {
    const planUrl = c.plan || c.street_m0;
    if (!streetTest || !planUrl) return null;
    const got = streets.get(c.id);
    if (got) return got === 'pending' ? null : got;
    streets.set(c.id, 'pending');
    for (const hands of [builders, ...masons]) hands?.ask('load', filesOf(c)).catch(() => {});   // each reads the plan while the heights are on their way
    // step 15: the buildings the kit builds by code among the houses (the Colosseum) are built now, while the class is far
    // out, so their shaders are compiled ahead with the town's (precompile) instead of in the frame they first show
    for (const lm of LANDMARKS) if (lm.city_look && standsIn(lm, year)) { const g = ensure(lm); if (g) g.visible = false; }
    planOf(c).then((data) => {
      // The 2D plan and the ground go up at once; the houses wait for ground heights.
      const st = { data, files: filesOf(c), ships: c.ships?.map((s) => ({ ...s, water: styleOf(data.style)?.water })), bbox: data.style ? c.bbox : null, dem: null, group: null, grounded: false, retry: true, uniforms: ownUniforms(), removeGround: null };
      streets.set(c.id, st);
      if (packs.has(c.id)) layStreet(c, st);
      map.triggerRepaint();
      // Ground heights from the elevation archive itself (see dem-sampler.js), over the town's extent.
      const pts = data.lots.flatMap((l) => l.polygon).concat([data.origin], data.appia?.line ?? []);
      const lngs = pts.map((p) => p[0]), lats = pts.map((p) => p[1]);
      // step 10: and the city's water, so the roofs beyond the plan keep off the river and its banks
      const water = waterOf(c) ?? Promise.resolve(null);
      // step 15: and the drawn plants, grown in a worker meanwhile (city/plants.js); the town waits for the heights (the
      // map's own answer, before they are in, built it twice), and only at its plants for those
      st.demWait = true;
      loadPlants().then(() => { st.plantsIn = true; }, () => { st.plantsIn = true; });
      Promise.all([loadDemSampler(`${location.origin}${c.terrain}`, [Math.min(...lngs) - 0.019, Math.min(...lats) - 0.014, Math.max(...lngs) + 0.019, Math.max(...lats) + 0.014], c.terrain_maxzoom || 12), water])
        .then(([dem, w]) => { st.water = w; st.dem = dem; 
          st.demWait = false; st.grounded = false; st.retry = true; prebuild(st); map.triggerRepaint(); })
        .catch((e) => { st.demWait = false; map.triggerRepaint(); console.warn('[map-landmarks] street ground heights failed, using the drawn terrain', e); });
    }).catch(() => console.warn('[map-landmarks] street failed to load', c.id));
    return null;
  };
  if (streetTest && typeof window !== 'undefined') window.__m0 = streets;   // look-test debugging
  // Step 15 (Bart 12-21: "theres a big lag when zooming in", "can you please make it smooth when zooming in?"): with the
  // ground heights of the archive itself (st.dem) the town no longer waits for the map's terrain, so it is built as soon as
  // they are in, while the class is still far out (the city in view from zoom 10), in steps of a few milliseconds between
  // the frames (street-scene.js buildStreetSceneSteps). It was built in one go in the frame the zoom passed RISE_FROM: a
  // freeze of 1 to 2 s, then the first refill grew the trees and the shaders were linked, half a second more.
  const SLICE_MS = 6;
  const later = (fn, wait) => (typeof requestIdleCallback === 'function' && !wait ? requestIdleCallback(fn, { timeout: 100 }) : setTimeout(fn, wait));
  // What joins a town that is already up (ships, people) stays hidden until its shaders are linked: drawn at once, that link
  // was one frame of up to half a second in the middle of the flight.
  const joining = [], arriving = [];   // arriving: linked or not, their meshes and pictures still go to the graphics chip
  const joins = (holder) => { holder.visible = false; holder.userData.linked = holder.userData.sent = false; joining.push(holder); map.triggerRepaint(); };
  const sliceBuild = (st, ms) => {
    if (!st.steps) return true;
    const t0 = performance.now(), until = t0 + ms;
    let r;
    do { r = st.steps.next(); } while (!r.done && r.value !== 'wait' && performance.now() < until);
    if (typeof window !== 'undefined') (window.__citySlices ??= []).push(performance.now() - t0);   // look-test numbers
    if (!r.done) return false;
    st.steps = null;
    st.group = r.value;
    setTimeout(() => st.removeGround?.standing(st.group.userData.treesStanding), 0);
    st.grounded = true;     // the archive's heights do not change: no rebuild when the map settles
    st.retry = false;
    st.group.visible = false;
    st.group.userData.linked = false;
    scene.add(st.group);
    addShips(st.group, st.ships, (lng, lat) => st.dem(lng, lat), st.fleet).then((f) => { if (f) joins(f); }).finally(() => { for (const m of masons) m.rest(); });   // the others went home with their share (crew.js askShares)
    addPeople(st.group, st.data.style ?? st.data.city, st.dem.coarser ?? st.dem).then((f) => { st.people = f ?? null; if (f) joins(f.holder); }).catch((e) => { st.people = null; console.warn('[map-landmarks] nobody in the streets', e); });
    st.spectators = addSpectators(st.group, st.data, st.heightAt);
    st.spectators?.ready.then((h) => { if (!ended) joins(h); });
    map.triggerRepaint();
    return true;
  };
  // the buildings drawn by code among the houses (the Colosseum): nothing is built in them (no-overlap.js)
  const monumentRings = () => LANDMARKS.filter((lm) => lm.city_look?.kind === 'amphitheatre').map((lm) => ({ id: lm.id, ring: amphitheatreFootprint(lm) }));
  // the town's arrays from the worker, and then the scene set up from them; refused, the whole build is done here
  const prebuild = (st) => {
    if (st.group || st.steps || st.asked || !st.dem) return;
    if (!builders?.works() || !st.dem.parts) { startSteps(st); return; }
    st.asked = true;
    const t0 = performance.now();
    askShares(builders, masons, { ...st.files, bbox: st.bbox, ships: st.ships ?? [], monuments: monumentRings() }, st.dem.parts).then(
      (made) => { st.fleet = (base) => fleetHand(builders, masons).ask('ships', { plan: st.files.plan, ships: st.ships, origin: st.data.origin, base }); st.great = (k) => builders.ask('great', { plan: st.files.plan, k }).finally(() => map.triggerRepaint()); st.near = nearFrom(builders, st.files.plan, () => map.triggerRepaint()); startSteps(st, made); st.workMs = Math.round(performance.now() - t0); },
      (e) => { if (ended) return; console.warn('[map-landmarks] the town is built on the page', e); startSteps(st); });
  };
  const startSteps = (st, made = null) => {
    st.asked = false;
    if (st.group || st.steps) return;
    const { groundAt, groundFar, lowAt } = townHeights(st.data, st.dem, st.bbox);
    const base = st.dem(...st.data.origin) ?? 0, plain = mapLocal(st.data.origin);
    st.heightAt = (x, z) => groundAt(...plain.from([x, z])) - base;   // in the scene's metres, as the Circus is built on it
    st.steps = buildStreetSceneSteps(st.data, groundAt, { uniforms: st.uniforms, kit: cityKit, groundFar, lowAt, water: st.water ?? null, ships: st.ships ?? [], plants: plantsGrown(), plantsPending: () => !st.plantsIn,
      made, near: st.near ?? null, great: st.great ?? null, monuments: monumentRings() });
    // in the browser's idle time between the frames (as much of it as there is, up to 12 ms when nothing moves), and at
    // least a slice of SLICE_MS every 100 ms while the map never idles; one that stopped to wait for the plants tries
    // again a frame later
    let last = performance.now();
    const run = (deadline) => {
      if (!st.steps) return;
      // where a frame takes long (a school laptop) those slices are too few and the town took a minute: a fifth of the time gone by
      const now = performance.now(), gone = now - last;
      const ms = deadline && !deadline.didTimeout ? Math.min(12, Math.max(SLICE_MS, deadline.timeRemaining())) : Math.min(120, Math.max(SLICE_MS, gone / 5));
      last = now;
      if (!sliceBuild(st, ms)) later(run, st.plantsIn ? 0 : 16);
    };
    later(run, 0);
  };
  // The town's shaders compiled and linked ahead, and their uniforms read (the stall of the first use), in a task of its own
  // before the houses rise: where the browser links in parallel (KHR_parallel_shader_compile) once it is done.
  let inkProto = null, toLink = null;   // the near ring's pen (no house ids) is made at its first refill: its program is linked ahead on this one
  const precompile = (group, done) => {
    inkProto ??= createInkMesh([], cityUniforms);
    const materials = new Set([...renderer.compile(group, camera, scene), ...renderer.compile(inkProto, camera, scene)]);
    // every program of a material: one worn by a mesh and by instanced pieces has two, and only the last is its current one
    const programs = () => [...materials].flatMap((m) => { const o = renderer.properties.get(m); return o?.programs ? [...o.programs.values()] : [o?.currentProgram]; }).filter(Boolean);
    // a few programs a task: a dozen in one go held a frame up for 50 ms on the way into the Circus
    const warm = async () => {
      const rest = pacer();
      for (const p of programs()) { if (ended) return; p.getUniforms?.(); await rest(); }
      done?.();
      map.triggerRepaint();
    };
    if (!renderer.extensions.has('KHR_parallel_shader_compile')) { setTimeout(warm, 0); return; }
    // a first visit translates every shader, and asking a program that is not ready stops the picture until it is: up to 10 s
    const until = performance.now() + 10000;
    const poll = () => { if (programs().every((p) => p.isReady?.() !== false) || performance.now() > until) warm(); else setTimeout(poll, 10); };
    setTimeout(poll, 10);
  };
  // Step 15: the near ring's first houses built ahead while the class comes down to it, between the frames
  let nearAhead = null;
  const prepareNearAhead = (group, view) => {
    const pending = !nearAhead;
    nearAhead = { group, view };
    if (!pending) return;
    const run = () => {
      const a = nearAhead;
      if (!a) return;
      if (a.group.userData.prepareNear(a.view, performance.now() + SLICE_MS)) { nearAhead = null; return; }
      setTimeout(run, 0);
    };
    setTimeout(run, 0);
  };
  const streetGroup = (st) => {
    if (st.demWait) return null;   // the heights are on their way
    if (st.dem) {
      // the archive's heights: built ahead (prebuild), and finished here if the class came down faster than that
      prebuild(st);
      if (!st.steps && !st.group) return null;   // the worker is at it: what it sends asks for a frame
      if (!sliceBuild(st, 3 * SLICE_MS)) { map.triggerRepaint(); return null; }
      return st.group;
    }
    // House heights are baked at build time: only build on hills at their real height.
    // Straight after a jump the elevation tiles can still be missing, and the map then answers 0 m.
    const terrainReady = !!map.terrain && terrainExag === 1 && (st.dem || (elevation(...st.data.origin) ?? 0) > 0.5);
    if (st.group && (st.grounded || !terrainReady || !st.retry)) return st.group;
    if (st.group) { scene.remove(st.group); st.group.userData.dispose(); }
    // Every house checks the ground under it: hill tiles arrive one by one, and a missing one answers
    // 0 m, which buried a whole row. Until all of them answer, rebuild when the map settles again.
    let missing = 0;
    const height = st.dem ? (lng, lat) => st.dem(lng, lat) : elevation;
    const base = terrainReady ? (height(...st.data.origin) ?? 0) : 0;
    const groundAt = (lng, lat) => {
      const h = height(lng, lat);
      if (h === null || h <= 0.5) { missing++; return base; }
      return h;
    };
    st.group = buildStreetScene(st.data, terrainReady ? groundAt : () => 0, { uniforms: st.uniforms, kit: cityKit, groundFar: terrainReady && st.dem ? st.dem : null, lowAt: terrainReady && st.dem?.low ? st.dem.low : null, water: st.water ?? null });
    st.grounded = terrainReady && missing === 0;
    st.retry = false;
    st.group.visible = false;
    scene.add(st.group);
    return st.group;
  };
  // Where "fly to" lands: the plan's start view among the roofs if it has one (startView), else the lesson's view.
  const cityOf = (lm) => CITIES.find((o) => lm && lm.lng > o.bbox[0] && lm.lng < o.bbox[2] && lm.lat > o.bbox[1] && lm.lat < o.bbox[3]) || null;
  // the town whose plan a flight to this landmark still has to wait for (none: its view is known now)
  const planToWaitFor = (lm) => {
    if (!streetTest || lm?.view) return null;
    const c = cityOf(lm);
    return c && (c.plan || c.street_m0) && !planData.has(c.id) ? c : null;
  };
  const streetView = (lm) => {
    if (lm?.view) return lm.view;
    const c = cityOf(lm);
    const data = c && planData.get(c.id);
    return (data && startView(data)) || c?.view || null;
  };

  // The hills arrive after the terrain switches on: rebuild the houses on them when the map settles.
  map.on('idle', () => {
    for (const f of [...fabrics.values(), ...streets.values()]) {
      if (f === 'pending' || !f.group || f.grounded || !map.terrain) continue;
      f.retry = true;
      map.triggerRepaint();
    }
  });

  // Where each landmark was drawn in the last frame: centre and radius in CSS pixels, for clicks.
  let drawn = [];
  let rehearse = null, gate = null, shipper = null;

  // The people walk by the clock. A map that stands still is drawn 30 times a second for them, no more; for a class that
  // asked for less motion they stand where they are.
  const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const peopleClock = () => (calm ? 40 : performance.now() / 1000 + 40);
  let walking = 0;
  const walkOn = () => { if (!walking) walking = setTimeout(() => { walking = 0; map.triggerRepaint(); }, 33); };

  const layer = {
    id: 'map-landmarks',
    type: 'custom',
    renderingMode: '3d',
    onAdd(mapInstance, gl) {
      renderer = new THREE.WebGLRenderer({ canvas: mapInstance.getCanvas(), context: gl, antialias: true });
      // reading every shader's log makes the browser wait for the graphics chip, a few ms a program in the frame it is first used;
      // a shader that fails still says so in the console when it is drawn. &shaderlog=1 has the logs back
      renderer.debug.checkShaderErrors = typeof location !== 'undefined' && /[?&]shaderlog/.test(location.search);
      renderer.autoClear = false;
      renderer.info.autoReset = false;   // one count for the whole layer: houses, pieces and landmarks
      if (streetTest && typeof window !== 'undefined') window.__cityRenderer = renderer;   // look-test debugging
    },
    render(gl, args) {
      if (!renderer) return;
      const zoom = map.getZoom();
      drawn = [];
      if (zoom < SHOW_FROM) return;
      renderer.info.reset();
      const canvas = map.getCanvas();
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      // The camera in metres: how far the eye is from the centre point, and what one unit of clip w is.
      const centre = map.getCenter();
      const mppNow = metresPerPixel(centre.lat, zoom);
      // How far the eye really is from the centre, in pixels. (MapLibre 6 has no map.transform: with it this fell back to 1.5 * h, the
      // distance of the 36.87 degree lens. Most start views have a wider one, and the near ring then lay round a spot behind the camera:
      // the houses in front of Baghdad's stayed bare boxes.) The haze, the pen and the height of the horizon's hills keep the old measure, as they were tuned by it.
      const eyeW = mapTransform(map)?.cameraToCenterDistance || 1.5 * h, eyeM = eyeW * mppNow;
      const centreW = 1.5 * h;                                                // the haze's and the pen's measure, in pixels
      const tanHalf = (0.5 * h) / centreW;                                    // tan of half the vertical field of view
      const centreM = centreW * mppNow;
      const bearing = (map.getBearing() * Math.PI) / 180, pitch = (map.getPitch() * Math.PI) / 180;
      const forward = [Math.sin(bearing), -Math.cos(bearing)];   // on the ground: x east, z south
      const back = eyeM * Math.sin(pitch);                    // the eye stands this far behind the centre
      /** Metres from the eye to a place on the ground. */
      const eyeDistance = (lng, lat) => {
        const dx = (lng - centre.lng) * 111320 * Math.cos((centre.lat * Math.PI) / 180) + forward[0] * back;
        const dz = -(lat - centre.lat) * 110574 + forward[1] * back;
        return Math.hypot(dx, dz, eyeM * Math.cos(pitch));
      };
      if (cityUniforms) {
        const u = cityUniforms;
        u.uCenterW.value = centreW;
        u.uMPerW.value = mppNow;
        // the clear air of a town whose great sight stands far off (styles.js clear)
        const fade = fadeRanges(centreM), clear = styleOf(cityInView()?.id)?.clear ?? 1;
        // look army round 2: in a view along the roofs the far town pales and loses its pen sooner: some 500 m of houses fold
        // into a few pixels under the horizon there, and their lines made a dark band of it. From above nothing changes.
        const low = smoothstep(16.5, 18, zoom) * smoothstep(60, 74, map.getPitch()), part = (k) => 1 - (1 - k) * low;
        u.uHaze.value.set(fade.haze[0] * clear * part(0.65), fade.haze[1] * clear * part(0.55));
        u.uInkFade.value.set(fade.ink[0] * clear * part(0.86), fade.ink[1] * clear * part(0.68));
        u.uResolution.value.set(gl.drawingBufferWidth, gl.drawingBufferHeight);
        // Ink: about 1.5 px close up, thinning and fading far out (look proposal: 0.6 px at 40 % by zoom 14); the far factor
        // a little under a third, so the heavier street pen (palette INK_WEIGHTS) does not darken the town from afar.
        u.uPx.value = (1.5 + 0.5 * smoothstep(17.5, 19, zoom)) * (window.devicePixelRatio || 1) * (0.27 + 0.73 * smoothstep(14.5, 17.5, zoom)) * (1 + 0.12 * smoothstep(18, 19.2, zoom));   // a firmer pen among the roofs (step 10: 1.12, was 1.35: with the step-8 swell it read as felt-tip)
      }
      // Stand on the hills when the city's relief is up. The elevation tiles are a SURFACE model, so the
      // building itself is in them as a 30 m bump: take the street around it (the lowest of a ring of
      // points just outside the footprint), not the middle.
      const groundAt = (lm) => {
        if (!map.terrain) return 0;
        const r = ((Number(lm.length_m) || 100) * 0.9) / 111_320;
        let low = Infinity;
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          try {
            const h = map.queryTerrainElevation([lm.lng + (r * Math.cos(a)) / Math.cos((lm.lat * Math.PI) / 180), lm.lat + r * Math.sin(a)]);
            if (Number.isFinite(h)) low = Math.min(low, h);
          } catch (_) { /* tile not loaded */ }
        }
        return Number.isFinite(low) ? Math.max(0, low) : 0;
      };
      // City look: the elevation is flattened under the building (build-city-pack --close-bbox), so the
      // height at its middle is its floor. The ring above reaches into the valleys beyond the square and
      // stood the building some metres into the ground.
      const cityGround = (lm) => {
        if (!streetTest || !map.terrain || !lm.city_look) return null;
        for (const s of streets.values()) {
          if (s === 'pending' || !s.dem) continue;
          const h = s.dem(lm.lng, lm.lat);
          // not before the ground drawn there has come up: where the hills came late the Colosseum hung over its own ring for half a second (Mac, check 64)
          if (Number.isFinite(h) && h > 0.5) { const up = map.queryTerrainElevation([lm.lng, lm.lat]) ?? 0; return up > 0.5 ? h * (terrainExag ?? 1) : Math.max(0, up); }
        }
        return null;
      };
      const globe = args?.shaderData?.variantName === 'globe';
      const mainMatrix = args && args.defaultProjectionData ? args.defaultProjectionData.mainMatrix : args;

      // The houses first, then the landmarks stand in front of them.
      let fabricDrawn = false;
      let cityStats = null;
      const streetCity = streetTest ? cityInView() : null;
      const st = streetCity ? streetFor(streetCity) : null;
      // the drawn hills are checked again on every arrival: away (another city, zoomed out, no terrain) they are let go of
      for (const s of streets.values()) if (s !== 'pending' && (s !== st || zoom < CLEAR_UNDER || !map.terrain)) s.drawn = false;
      // step 15: the town built ahead is compiled ahead too (the shaders' link cost a frame of 0.7 s as the houses rose),
      // and on the way down to the near ring its houses are built ahead, a few milliseconds a frame
      // (again whenever something new has joined the scene: the town, a landmark's model, a far icon)
      const early = !st && inMind ? streets.get(inMind.id) : null, coming = st ?? (early === 'pending' ? null : early);
      toLink ??= linkList(scene);
      const fresh = coming ? toLink.due() : null;
      if (fresh) {
        const done = () => fresh.forEach((n) => { n.userData.linked = true; });
        try { precompile(scene, done); } catch (_) { done(); }   // the town, the horizon, the landmarks
        renderer.resetState();
      }
      if (joining.length) {
        for (const h of joining.splice(0)) { arriving.push(h); const done = () => { h.userData.linked = true; h.visible = h.userData.sent; }; try { precompile(h, done); } catch (_) { done(); } }
        renderer.resetState();
      }
      if (primer && !primed && !coming && toLink.due(primer)) {
        const done = () => { primer.userData.linked = true; };
        try { precompile(primer, done); } catch (_) { done(); }
        renderer.resetState();
      }
      if (primer && !primed && !map.isMoving() && zoom < RISE_FROM) {
        rehearse ??= rehearsal(renderer, scene);
        if (!shipper) { shipper = sender(renderer); shipper.warm(); }
        gate ??= chipGate(gl);
        // with the drawing state the town itself is drawn in: a Mac makes a shader once for every way of blending, and with the map's own
        // the walls' great shader was made a second time that nothing uses, a stop of half a second (Mac, check 20)
        renderer.resetState();
        if (primer.userData.linked && gate.free()) { if (rehearse([primer, horizon], 1)) gate.set(); else { primed = true; if (typeof window !== 'undefined') window.__primed = Math.round(performance.now()); }   // look-test debugging
          renderer.resetState(); }
        if (!primed) map.triggerRepaint();
      }
      // the town goes to the graphics chip in parts, in a flight too: whole, it stopped the flight for a tenth of a second (Paris)
      if (coming?.group && !coming.group.userData.sent) {
        renderer.resetState();
        coming.group.userData.sent = (shipper ??= sender(renderer)).send(coming.group);
        renderer.resetState();
        map.triggerRepaint();
      } else if (arriving.length) {   // then the ships and the people, in small helpings: the chip is still busy with the town
        const h = arriving[0];
        renderer.resetState();
        if ((shipper ??= sender(renderer)).send(h, 3e6)) { arriving.shift(); h.userData.sent = true; h.visible = h.userData.linked; }
        renderer.resetState();
        map.triggerRepaint();
      }
      if (coming?.group?.userData.sent && zoom < RISE_FROM && !map.isMoving()) {   // never in a flight: even one thing a frame piles up on the graphics chip, one stop of 0.6 s
        rehearse ??= rehearsal(renderer, scene);
        renderer.resetState();
        if (rehearse([coming.group, horizon], 3)) map.triggerRepaint();
        renderer.resetState();
      }
      // the town's build also takes a slice of each frame the map draws (the idle time between them is scarce in a flight)
      if (st && st.steps && zoom < RISE_FROM) sliceBuild(st, SLICE_MS);
      const built = st && zoom >= RISE_FROM ? streetGroup(st) : null, group = built?.userData.linked === false || built?.userData.sent === false ? null : built;   // shown once its shaders are linked and its meshes sent
      if (group) {
        scene.children.forEach((n) => { if (n.isGroup && n !== horizon) n.visible = n === group; });
        group.updateMatrixWorld(true);
        const [olng, olat] = st.data.origin;
        const base = group.userData.baseElevation;
        camera.projectionMatrix = new THREE.Matrix4()
          .fromArray(mainMatrix)
          .multiply(new THREE.Matrix4().fromArray(modelMatrix([olng, olat], base, globe)));
        const u = group.userData.uniforms;
        // the eye in the group's metres: the point the projection sends to w = 0 (the wash outlines foliage with it)
        const eye4 = new THREE.Vector4(0, 0, 1, 0).applyMatrix4(camera.projectionMatrix.clone().invert());
        if (Math.abs(eye4.w) > 1e-12) u.uEye.value.set(eye4.x / eye4.w, eye4.y / eye4.w, eye4.z / eye4.w);
        const near = smoothstep(14.5, 17.5, zoom);
        u.uFade.value = st.grounded ? 1 : 0;
        // The eye on the ground, in the plan's metres (x east, z south), and where it looks.
        const [cx, cz] = group.userData.local([centre.lng, centre.lat]);
        // The near ring (recessed windows, tiles on the eaves, timber) only where it can be seen: close in.
        const nearView = { eye: [cx - forward[0] * back, cz - forward[1] * back], forward, ahead: back * 0.6, behind: seenBehind(eyeM * Math.cos(pitch), pitch, (0.5 * h) / eyeW, w / h), enabled: st.grounded && zoom >= NEAR_RING_ZOOM, budget: 8, fade: FADE_S,
          reach: 1 + 0.55 * (1 - smoothstep(18.2, 19.2, zoom)) + 0.8 * (1 - smoothstep(NEAR_RING_ZOOM, 18.4, zoom)) };   // just inside the ring's zoom the trees stand as far out as they did from above, and thin a few at a time further down
        // on the way down: the ring the view will have when the zoom reaches NEAR_RING_ZOOM about this centre (the eye stands
        // back from it by a length that halves with each zoom step)
        if (st.grounded && zoom < NEAR_RING_ZOOM && group.userData.prepareNear) {
          const k = Math.pow(2, zoom - NEAR_RING_ZOOM), b = back * k;
          prepareNearAhead(group, { eye: [cx - forward[0] * b, cz - forward[1] * b], forward, ahead: b * 0.6 });
        }
        group.userData.updateNear(nearView);
        group.userData.showStreets?.(st.grounded ? zoom : 0, bearing);
        // the people in the streets, once one can make them out; they walk on while the map stands still
        if (st.people) {
          const seen = st.people.update({ eye: nearView.eye, up: eyeM * Math.cos(pitch), forward, seen: camera.projectionMatrix.elements, now: peopleClock(), show: st.grounded && zoom >= PEOPLE_ZOOM, dpr: window.devicePixelRatio || 1 });
          if (seen && !calm) walkOn();
        }
        if (st.spectators?.update({ now: peopleClock(), show: st.grounded && zoom >= SEATS_ZOOM }) && !calm) walkOn();
        if (u.uNow && u.uNow.value < u.uNow.until + 0.05) map.triggerRepaint();   // something comes or goes (lod-fade.js)
        if (group.userData.nearPending || group.userData.greatPending?.()) map.triggerRepaint();   // the ring's houses are still being built: another frame
        // flat roofs behind parapets carry three lines where a tiled roof has one: a thinner pen from high up, or the town is a dark plate
        const town = styleOf(st.data.style)?.far, thin = !town ? 1 : town.roof === 'flat' ? 0.4 : 0.6;
        const pen = thin + (1 - thin) * smoothstep(15.6, 17.6, zoom);
        for (const name of ['ink', 'ink-near', 'ink-back', 'ink-ships']) {
          const ink = group.getObjectByName(name);
          if (ink) ink.material.uniforms.uOpacity.value = (0.3 + 0.6 * smoothstep(14.8, 17.5, zoom)) * pen;   // 12-21 flat look: a lighter pen from the mid view (was 0.25 + 0.65 from 14.5: a wire net, Astra), never so faint the town falls apart from its edge   // step 8: lighter from high up, so the plan's houses do not stand out of the town round them as a dark plate
        }
        // Distant hills under the sky: where the ground plane ends, seen from this camera.
        const far = new THREE.Vector4(cx + forward[0] * 60000, 0, cz + forward[1] * 60000, 1).applyMatrix4(camera.projectionMatrix);
        const air = styleOf(st.data.style)?.hills?.haze ?? null;
        if (air !== (horizon.userData.haze ?? null)) { horizon.userData.haze = air; setTimeout(horizon.userData.sky, 0); }   // not while the map draws
        let hu = null;
        for (const part of horizon.children) {
          part.userData.paint?.(styleOf(st.data.style)?.hills, st.data.city);
          hu = part.userData.uniforms;
          hu.uHorizon.value = far.w > 0 ? far.y / far.w : 2;
          // it keeps counting through south: from +180 to -180 the horizon jumped to other hills there (Mac, check 66)
          hu.uBearing.value = bearing + 2 * Math.PI * Math.round((hu.uBearing.value - bearing) / (2 * Math.PI));
          hu.uTanHalf.value.set((0.5 * w) / eyeW, tanHalf);    // sideways the real lens: with the other one the hills slid against the town when the map turned (Mac, check 65)
          hu.uWide.value = centreW / eyeW;
          hu.uShow.value = Math.max(smoothstep(16, 17.5, zoom), smoothstep(1.24, 1.3, pitch) * smoothstep(15.7, 16.1, zoom));   // look6: whole in a wide view that looks along the land too (the Circus, zoom 16.25 at 75.5 degrees)
          if (part.name === 'far-plain') { const up = centreM * Math.cos(pitch); hu.uDeep.value = plainDepth(up); hu.uShow.value *= smoothstep(130, 200, up); part.visible = st.data.city === 'rome' && hu.uShow.value > 0.01; }
        }
        horizon.visible = far.w > 0 && hu.uHorizon.value < 1.05 && zoom >= 15.7;
        if (!horizon.visible) for (const part of horizon.children) part.userData.uniforms.uBearing.value = 0;   // whoever comes down again finds the same hills, however often the map went round
        // The houses rise out of the 2D town plan (ground-style.js) as the class comes down.
        const rise = Math.max(0.02, smoothstep(RISE_FROM, RISE_TO, zoom));
        // Each house grows from its own ground (uRise in the shaders): a scale on the whole group pressed the hills flat
        // too, and at the town's edges the houses then stood metres under their own plots (they showed twice from afar).
        u.uRise.value = rise;
        group.scale.set(1, 1, 1);
        group.updateMatrixWorld(true);
        // The roofs beyond the plan show at every height: from above the town thins out into the country round its plan. (They
        // went from zoom 17 when the view had no horizon, and a town looked down on stopped dead at its plan's edge.)
        group.userData.cull(camera.projectionMatrix, horizon.visible && zoom >= 17, zoom < RING_FAR_UNDER || !horizon.visible, zoom >= RISE_FROM + 1.2);
        renderer.resetState();
        // The elevation is flattened under the Colosseum (build-city-pack --close-bbox), so no depth
        // clear close in: the hills hide what stands behind them. From afar the houses are still low (rise)
        // and the terrain is drawn from coarse tiles that stand over them in places: whole districts then sank
        // under the 2D plan (they read brown) and the park's trees went. Cleared there: from that high nothing
        // stands behind a hill.
        if (zoom < CLEAR_UNDER && map.terrain) renderer.clearDepth();
        // step 14: the walls' deep feet (down to the lowest ground coarser tiles may drape) only where the terrain hides them:
        // drawn in depth with the houses (zoom CLEAR_UNDER and over), at its real height, and the houses set on it. Step 15
        // (Bart 12-21, "we still have the tower houses"): with the terrain off or not yet in, nothing hid them (it was 1 then)
        // and only once the hills are really drawn round the view: straight after a jump their tiles are still on the way, the map
        // draws the flat ground or a coarse parent, and the deep feet stood over it as towers (Mac step 15, "jump in")
        if (zoom >= CLEAR_UNDER && map.terrain && !st.drawn) {
          // its tiles for this view all in (a coarse parent answered close enough at the middle, and the deep feet stood over
          // the rest), and the heights at the middle and round it those of the archive
          const dem = cityIds(streetCity).dem;
          let loaded = false;
          try { loaded = map.isSourceLoaded(dem); } catch (_) { /* not added yet */ }
          st.drawn = loaded && groundDrawn(centre, Math.min(400, 0.3 * h * mppNow), st.dem, elevation);
        }
        if (!st.drawn && zoom >= CLEAR_UNDER) map.triggerRepaint();
        u.uDeep.value = zoom >= CLEAR_UNDER && map.terrain && terrainExag === 1 && st.grounded && st.drawn ? 1 : 0;
        renderer.render(scene, camera);
        if (streetTest && typeof window !== 'undefined') window.__cityCam = camera.projectionMatrix.clone();   // look-test debugging: project plan points
        horizon.visible = false;
        fabricDrawn = true;
        cityStats = group.userData.stats();
      } else if (zoom >= FABRIC_ZOOM && !streetTest) {
        const c = cityInView();
        const f = c ? fabricFor(c) : null;
        if (f) {
          const group = fabricGroup(f);
          scene.children.forEach((n) => { if (n.isGroup) n.visible = n === group; });
          group.userData.ink.opacity = 0.25 + 0.3 * smoothstep(FABRIC_ZOOM, 16.5, zoom);
          group.updateMatrixWorld(true);
          const base = map.terrain ? (elevation(f.origin.lng, f.origin.lat) ?? 0) : 0;
          camera.projectionMatrix = new THREE.Matrix4()
            .fromArray(mainMatrix)
            .multiply(new THREE.Matrix4().fromArray(modelMatrix([f.origin.lng, f.origin.lat], base, globe)));
          renderer.resetState();
          if (map.terrain) renderer.clearDepth();
          renderer.render(scene, camera);
          fabricDrawn = true;
        }
      }

      for (const lm of LANDMARKS) {
        if (!standsIn(lm, year) || zoom < (lm.from_zoom ?? 0)) continue;   // from_zoom: a city's second sign waits until there is room beside the first
        const mpp = metresPerPixel(lm.lat, zoom);
        const lengthM = Number(lm.length_m) || 100;
        // Among the city's own houses a building is its true size: the icon's swelling (for the bare chart) made the
        // Colosseum a fifth too big in the far view, over the plan it stands on.
        const k = fabricDrawn && lm.city_look ? 1 : iconScale(farFor(lm)?.userData.size ?? lengthM, mpp, iconPx(zoom) * (lm.city_look?.parts ? PARTS_ICON : 1));
        const px = (lengthM * k) / mpp;   // its length on screen
        // Only a landmark in or near view is fetched and drawn.
        const at = map.project([lm.lng, lm.lat]);
        if (at.x < -px || at.x > w + px || at.y < -px || at.y > h + px) continue;
        // a monument of parts stands among the houses of its town (street-scene.js); from afar it is only its sign
        const parts = !!lm.city_look?.parts;
        const far = fabricDrawn ? null : farFor(lm);
        let share = far ? (parts ? 1 : farShare(zoom)) : 0;
        drawn.push({ lm, x: at.x, y: at.y, r: Math.max(px * 0.55, 14) });

        // The building itself: its real model, scaled up while it is smaller than the sign.
        const group = share < 1 && !parts ? ensure(lm) : null;
        // ... once its shaders are linked: on a computer's first visit the Colosseum's stopped the picture for 0.8 s. Its sign
        // stays until then
        if (group && group.userData.linked === undefined) {
          group.userData.linked = false;
          const done = () => { group.userData.linked = true; };
          try { precompile(group, done); } catch (_) { done(); }
          renderer.resetState();
        }
        if (group && !group.userData.linked && far) share = 1;
        if (group?.userData.linked) {
          scene.children.forEach((c) => { if (c.isGroup) c.visible = c === group; });
          group.scale.setScalar(k);
          group.updateMatrixWorld(true);
          if (group.userData.fade) group.userData.fade.value = 1 - share;
          // In the city look a building seen across the roofs carries lighter ink: at 500 m every arch edge at full strength is a blot.
          inkMaterial.opacity = (1 - share) * inkAt(px) * (streetTest ? 0.55 + 0.45 * (1 - smoothstep(150, 450, eyeDistance(lm.lng, lm.lat))) : 1);
          // A building built by code carries its own ink: full when a bay is about 18 px wide, lighter when its arches are under 4 px.
          const ownInk = group.getObjectByName('amphitheatre-ink');
          if (ownInk) {
            const bayPx = (6.7 * h) / (Math.max(1, eyeDistance(lm.lng, lm.lat)) * h / eyeW);
            // its pen crosses with the far icon's by opacity: its own fade, apart from the wash's dither
            if (!ownInk.userData.ownFade) { ownInk.material.uniforms.uFade = { value: 1 }; ownInk.userData.ownFade = true; }
            ownInk.material.uniforms.uOpacity.value = (1 - share) * (0.3 + 0.5 * smoothstep(4, 18, bayPx));
          }
          camera.projectionMatrix = new THREE.Matrix4()
            .fromArray(mainMatrix)
            .multiply(new THREE.Matrix4().fromArray(modelMatrix([lm.lng, lm.lat], cityGround(lm) ?? groundAt(lm), globe)));
          renderer.resetState();
          // Drawn over the ground, never into it: that same bump in the elevation would push up through
          // the arena. The building still hides its own far side (depth is cleared, not switched off).
          // Not cleared after the houses: the building and the houses around it hide each other properly.
          if (map.terrain && !fabricDrawn) renderer.clearDepth();
          renderer.render(scene, camera);
        }

        // The sign: the far icon, on top (the layer is the map's last), through its own depth only.
        // On a computer's first visit its shader (the whole town's, so the town is ready for it) stopped the opening of the page for a
        // second: it is linked beside the page first, and drawn for the first time only while the map stands still.
        if (far && far.userData.linked === undefined) {
          far.userData.linked = false;
          const done = () => { far.userData.linked = true; };
          try { precompile(far, done); } catch (_) { done(); }
          renderer.resetState();
        }
        if (far?.userData.linked && !far.userData.seen && map.isMoving()) map.once('moveend', () => map.triggerRepaint());
        if (share > 0 && far.userData.linked && (far.userData.seen || !map.isMoving())) {
          far.userData.seen = true;
          const t = smoothstep(FAR_MORPH[0], FAR_MORPH[1], zoom);
          const own = 90 - map.getPitch();
          const lifted = Math.min(own, FAR_ELEV);
          const elev = ((lifted + (own - lifted) * t) * Math.PI) / 180;
          const ys = 1 + (1 / far.userData.heightScale - 1) * t;   // drawn tall as a sign, its own height as the building
          turnY.makeRotationY((((map.getBearing() - (Number(lm.bearing) || 0)) * Math.PI) / 180));
          stretch.makeScale(1, ys, 1);
          far.matrix.makeRotationX(elev).multiply(turnY).multiply(stretch);
          far.matrixWorldNeedsUpdate = true;
          far.updateMatrixWorld(true);
          // pixels per metre, the place in clip space, and a depth that spans the building (nudged so the ink's bias works)
          const f = px / lengthM;
          farCamera.projectionMatrix.set(
            (2 * f) / w, 0, 0, (2 * at.x) / w - 1,
            0, (2 * f) / h, 0, 1 - (2 * at.y) / h,
            0, 0, -1 / (2 * lengthM), 0.3,
            0, 0, 0, 1);
          const dpr = (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
          farUniforms.uFade.value = share;
          farUniforms.uResolution.value.set(gl.drawingBufferWidth, gl.drawingBufferHeight);
          farUniforms.uPx.value = dpr * (0.85 + 0.35 * smoothstep(30, 90, px));
          const outline = far.getObjectByName('amphitheatre-far-outline').material.uniforms;
          outline.uOutlinePx.value = dpr * 1.4;
          outline.uOpacity.value = share;
          far.getObjectByName('amphitheatre-far-ink').material.uniforms.uOpacity.value = 0.92 * share;
          scene.children.forEach((c) => { if (c.isGroup) c.visible = c === far; });
          renderer.resetState();
          renderer.clearDepth();
          renderer.render(scene, farCamera);
        }
      }
      // Hand the GL context back clean (no vertex array or program of ours left bound): without this the
      // city's hillshade, drawn off screen at the start of the next frame, came out flat.
      renderer.resetState();
      // Look-test numbers: what three.js submitted in this frame, and what the city says it holds.
      if (streetTest && typeof window !== 'undefined') window.__cityStats = { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, city: cityStats };
    },
  };
  // On top of the style: a custom 3D layer in the middle splits MapLibre's terrain drape, and the hills
  // under it lost their shading. It has depth, so labels it stands in front of are the only cost.
  map.addLayer(layer);

  // ── Click to fly there ──────────────────────────────────────────────────────
  // Only on a map the class can move: a timed scene's camera belongs to the timeline.
  const HANDLERS = ['dragPan', 'scrollZoom', 'boxZoom', 'dragRotate', 'keyboard', 'doubleClickZoom', 'touchZoomRotate', 'touchPitch'];
  const movable = () => HANDLERS.some((n) => map[n]?.isEnabled?.());
  const hit = (point) => drawn.find((d) => Math.hypot(point.x - d.x, point.y - d.y) <= d.r);
  let flying = false;
  let flight = 0;   // the current flight, so a plan that comes in after it ended (or after another click) is not flown to
  const DEFAULT_FOV = 36.87;
  const STREET_MS = 7000, CLOUD_MS = 9500;   // from the far map it goes through the clouds, and takes its time there
  const flightMs = () => (streetTest && !calm && map.getZoom() < 9 ? CLOUD_MS : STREET_MS);
  const clouds = streetTest ? createCloudFlight(map, { calm }) : null;
  // the lens eased to its new width while the flight turns, rather than in one jump
  const easeFov = (to, ms, alive) => {
    const from = map.getVerticalFieldOfView?.() ?? DEFAULT_FOV, t0 = performance.now();
    if (!Number.isFinite(from) || Math.abs(from - to) < 0.01) { map.setVerticalFieldOfView(to); return; }
    const step = () => {
      if (!alive()) return;
      const t = Math.min(1, (performance.now() - t0) / ms);
      map.setVerticalFieldOfView(from + (to - from) * smoothstep(0, 1, t));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const viewCamera = (view, duration) => ({ center: view.center, zoom: Math.min(viewZoom(view, map), map.getMaxZoom()), pitch: view.pitch, bearing: view.bearing, duration, essential: true });

  // a move by the class (a drag, a wheel), so a plan that comes in after the flight landed does not pull the map from under them
  let touched = 0;
  const onTouch = (e) => { if (e?.originalEvent) touched++; };
  map.on('movestart', onTouch);

  // a town's ground comes on before the flight there, not in the middle of it
  const headFor = (lm) => {
    ahead = CITIES.find((c) => lm.lng >= c.bbox[0] && lm.lng <= c.bbox[2] && lm.lat >= c.bbox[1] && lm.lat <= c.bbox[3])?.id ?? null;
    updateTerrain();
    // and its houses: worked out while the class still looks at the world map, not from zoom 10 on
    const c = CITIES.find((o) => o.id === ahead);
    if (c && c.terrain && standsIn(c, year)) streetFor(c);
  };

  // A flight's middle goes to the height of the ground where it lands, known ahead from the elevation archive. The map itself
  // knows it only once the hills there are loaded, often in the last moments: it then found its camera under a hill (Isfahan
  // lies 1,570 m up), and lifted it out by turning the view up.
  const levels = new Map();   // "lng,lat" -> Promise<metres | null>
  const levelAt = ([lng, lat]) => {
    const c = CITIES.find((o) => o.terrain && lng >= o.bbox[0] && lng <= o.bbox[2] && lat >= o.bbox[1] && lat <= o.bbox[3]);
    if (!c) return Promise.resolve(null);
    const key = `${lng},${lat}`, e = 1e-4;
    if (!levels.has(key)) levels.set(key, loadDemSampler(`${location.origin}${c.terrain}`, [lng - e, lat - e, lng + e, lat + e], c.terrain_maxzoom || 12, 2).then((dem) => dem.coarser(lng, lat)).catch(() => { levels.delete(key); return null; }));
    return levels.get(key);
  };
  const camera_ = map._camera ?? map;   // the two states a flight may edit (MapLibre has no elevation for flyTo)
  const setLevel = (h) => { for (const t of [camera_._requestedCameraState, camera_.transform]) if (t && t.elevation !== h) t.setElevation?.(h); };
  let endLevel = null;
  const holdLevel = (view, ms, alive) => {
    endLevel?.();
    if (!streetTest || !map.setCenterClampedToGround || !camera_.transform?.setElevation) return;
    const t0 = performance.now();
    const at = Array.isArray(view.center) ? view.center : [view.center.lng, view.center.lat];
    const town = CITIES.find((c) => at[0] >= c.bbox[0] && at[0] <= c.bbox[2] && at[1] >= c.bbox[1] && at[1] <= c.bbox[3]);
    if (!Number.isFinite(town?.level)) return;
    // the catalogue's height of the start view to set off with (register.py), the very spot's once the archive has told it
    const now = () => camera_.transform.elevation / (terrainOn ? terrainExag || 1 : 1);
    let ground = town.level, since = 0, start = now();
    map.setCenterClampedToGround(false);
    const k = () => Math.min(1, (performance.now() - t0) / ms);
    const level = () => flightLevel(start, ground, k(), since) * (terrainExag ?? exaggerationAt(map.getZoom()));
    const onFrame = () => {
      const flying = alive();
      if (flying) setLevel(level());
      if (flying && (k() < 1 || map.isMoving())) return;
      // landed, or somebody took over: back to the map once its own hills are in. Before that it would find 0 there, and jump
      const own = map.terrain ? map.queryTerrainElevation(flying ? at : map.getCenter()) : 0;
      // (on a slow line it went back too soon, after 30 s or in a moment when nothing was loading, and the camera fell to 0 with the town
      // up in the sky; Mac, check 61. As long as the map knows no ground here it holds on, unless the town itself found no heights either)
      const st = streets.get(town.id), blind = st && st !== 'pending' && !st.demWait && !Number.isFinite(st.dem?.coarser(at[0], at[1]) ?? NaN);   // (a file that never came gives heights too: none)
      if (!map.terrain || blind || Math.abs((own ?? 1e9) - camera_.transform.elevation) < 3 || (own > 0.01 && (map.areTilesLoaded() || performance.now() - t0 > ms + 30000))) endLevel?.();
    };
    levelAt(at).then((h) => {
      if (h === null || endLevel !== end || Math.abs(h - ground) < 1 || k() >= 1) return;
      since = k(); start = now(); ground = Math.max(0, h);
    });
    // Each frame of the flight MapLibre lifts a camera out of the ground, and turned the view down for it: it asked with the height the
    // flight set off from (0 m), before onFrame set ours, so with Rome's hills just in every frame counted as 40 m under them (Mac, check 63)
    const lift = camera_._raiseCameraByPitchAndZoom;
    if (lift) camera_._raiseCameraByPitchAndZoom = function (tr) { if (alive()) tr.setElevation(level()); return lift.call(this, tr); };
    const end = () => { endLevel = null; if (lift) delete camera_._raiseCameraByPitchAndZoom; map.off('move', onFrame); map.off('render', onFrame); map.setCenterClampedToGround(true); };
    endLevel = end;
    map.on('move', onFrame); map.on('render', onFrame);
  };

  const flyTo = (lm) => {
    const me = ++flight, mine = touched, ms = flightMs();
    let locked = [];
    // Lock the map for the flight, so a stray drag doesn't pull the class off course.
    const lock = () => {
      locked = HANDLERS.filter((n) => map[n]?.isEnabled?.());
      locked.forEach((n) => map[n].disable());
      flying = true;
    };
    // the flight's own end: a change of lens is a moveend too (setVerticalFieldOfView), but not one with the camera at rest
    let aim = null, again = 0;
    const landed = () => {
      if (map.isMoving()) return;
      // the hills that come in on arrival can push the camera out of its view (Isfahan lies 1,570 m up): it is set once more
      if (aim && again < 3 && flight === me && isOffView({ center: map.getCenter(), zoom: map.getZoom(), pitch: map.getPitch(), bearing: map.getBearing() }, aim)) {
        if (++again < 3) map.easeTo({ ...aim, duration: 500, essential: true }); else map.jumpTo(aim);
        return;
      }
      map.off('moveend', landed);
      flying = false;
      locked.forEach((n) => map[n]?.enable?.());
      locked = [];
    };
    const go = (view) => {
      if (flight !== me) return;
      if (view) {
        // A view may narrow the field of view (the hero street: a longer lens, so the Colosseum stands larger).
        map.setVerticalFieldOfView(view.fov ?? DEFAULT_FOV);   // (a moveend at rest, so the heading is set after it)
        headFor(lm);
        map.flyTo(aim = viewCamera(view, ms));
        holdLevel(view, ms, () => flight === me && touched === mine);
      } else {
        headFor(lm);
        map.flyTo({ center: [lm.lng, lm.lat], zoom: Math.min(FLY_ZOOM, map.getMaxZoom()), pitch: FLY_PITCH, bearing: map.getBearing(), duration: streetTest ? ms : FLY_MS, essential: true });
      }
      map.on('moveend', landed);
    };
    const setOffFor = () => {
      const town = planToWaitFor(lm);
      if (!town) { go(streetTest ? streetView(lm) : null); return; }
      // The town's plan is not in yet (a first click): wait for it a moment (PLAN_WAIT_MS), else set off toward the landmark at
      // once and turn toward the plan's start view when it comes in, in the time the flight had left (a flight that has
      // landed by then, with the map untouched since, flies on from where it stopped).
      let setOff = 0;
      flyOnPlan(planOf(town), startView, {
        go: (view) => { setOff = performance.now(); go(view ?? town.view ?? null); },
        retarget: (view) => {
          if (flight !== me || touched !== mine) return;
          const left = Math.max(2500, ms - (performance.now() - setOff));
          if (flying) map.off('moveend', landed);   // flyTo stops the flight under way, and that stop is a moveend at rest
          else lock();
          map.flyTo(aim = viewCamera(view, left));
          holdLevel(view, left, () => flight === me && touched === mine);
          again = 0;
          map.on('moveend', landed);
          easeFov(view.fov ?? DEFAULT_FOV, Math.min(1500, left), () => flight === me);
        },
      });
    };
    lock();
    clouds?.fly(() => flight === me && flying);
    // off before the map ever came to rest: the hills' shaders are made first, or the flight stops for them halfway
    const hills = coolHills?.soon();
    if (hills) hills.then(() => { if (flight === me) setOffFor(); }); else setOffFor();
  };

  const onClick = (e) => {
    if (flying || !movable()) return;
    const d = hit(e.point);
    if (d && map.getZoom() < FLY_ZOOM - 0.5) flyTo(d.lm);
  };
  let over = null, resting = 0;
  const onMove = (e) => {
    const d = !flying && movable() && map.getZoom() < FLY_ZOOM - 0.5 ? hit(e.point) : null;
    map.getCanvas().style.cursor = d ? 'pointer' : '';
    // a hover fetches the town's plan ahead, so the click usually finds it in
    const town = d && planToWaitFor(d.lm);
    if (town) planOf(town);
    // and one that rests on a sign has the town worked out, before the click
    const at = d && cityOf(d.lm), id = at?.id ?? null;
    if (id === over) return;
    clearTimeout(resting);
    over = id;
    if (at?.terrain && builders?.works()) resting = setTimeout(() => { if (!ended && !flying) streetFor(inMind = at); }, 200);
  };
  map.on('click', onClick);
  map.on('mousemove', onMove);

  return {
    setYear(y) {
      year = Number(y);
      updateTerrain();
      map.triggerRepaint();
    },
    /** Fly down to a landmark by id, as a click on it does. */
    flyTo(id) {
      const lm = LANDMARKS.find((l) => l.id === id);
      if (lm) flyTo(lm);
    },
    /** Fly to a town's start view by its id (CITIES), as a click on its sign does. */
    flyToCity(id) {
      const c = CITIES.find((o) => o.id === id);
      if (c) flyTo({ id: c.id, lng: (c.bbox[0] + c.bbox[2]) / 2, lat: (c.bbox[1] + c.bbox[3]) / 2 });
    },
    /** Back up out of a town to a camera of the far map, through the clouds again. */
    flyOut(camera) {
      const me = ++flight, mine = touched;
      map.flyTo({ pitch: 0, bearing: 0, ...camera, duration: flightMs(), easing: takeOff, essential: true });
      clouds?.fly(() => flight === me && touched === mine && map.isMoving());
      easeFov(DEFAULT_FOV, 2500, () => flight === me);
    },
    destroy() {
      endLevel?.(); clouds?.destroy();
      ended = true; clearTimeout(resting); builders?.stop(); painters?.stop(); masons.forEach((m) => m.stop());
      map.off('click', onClick);
      map.off('movestart', onTouch);
      map.off('mousemove', onMove);
      map.off('moveend', updateTerrain);
      map.off('zoomend', updateTerrain);
      map.off('zoom', updateTerrain);
      map.off('move', updateTerrain);
      map.off('move', onWay);
      map.off('moveend', arrived); map.off('zoom', halfway);
      coolHills?.off();
      settled();
      try { if (terrainOn) { map.setTerrain(null); oneGround?.back(); } leave(new Set()); } catch (_) {}
      try { if (map.getLayer('map-landmarks')) map.removeLayer('map-landmarks'); } catch (_) {}
      try { if (map.getLayer(SOURCE)) map.removeLayer(SOURCE); if (map.getSource(SOURCE)) map.removeSource(SOURCE); } catch (_) {}
      scene.traverse((n) => { n.geometry?.dispose?.(); if (n.material !== inkMaterial) n.material?.dispose?.(); });
    },
  };
}
