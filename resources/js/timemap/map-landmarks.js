import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import catalogue from './landmarks.json';
import { modelMatrix } from '../map/maplibre-compat.js';
import { buildFabric } from './city-fabric.js';
import { buildStreetScene } from './city/street-scene.js';
import { addStreetGround } from './city/ground-style.js';
import { loadDemSampler } from './city/dem-sampler.js';

// Famous buildings on the lesson map (Bart 2026-12-19: "if we zoom in, we will eventually see 3D
// blocks with little watercolour roofing"; first the Colosseum). Far out the building is the city's
// icon, drawn "ridiculously big" so the class sees a city is there; zoomed in it is the real thing
// at its real size. A click on it locks the map and flies down to it. Same machinery as the ships and horses (voyage-ships.js): a MapLibre custom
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

/** From this zoom a city's hills rise and its rivers show. */
export const CITY_ZOOM = 10;
const TERRAIN_EXAGGERATION = 2;     // Rome's hills are 40-60 m: a touch more than life, so they read
const WATER = '#6babbc';
/** A city's generated houses show from this zoom (a few streets across the screen). */
export const FABRIC_ZOOM = 13.5;            // CHART.detailWaterColor: the close-up coast's water

/** Far out, a landmark is drawn this long on screen; once its real size is bigger, the real size wins. */
export const ICON_PX = 90;
/** Icons show at every zoom, the whole world included (Bart 2026-12-19: "rome should be shown always"). */
const SHOW_FROM = 0;
/** Where a click on the icon flies to. */
const FLY_ZOOM = 16.6;
const FLY_PITCH = 55;
const FLY_MS = 6000;
const EARTH_CIRCUMFERENCE = 40_075_000;

const STONE = '#ecdcb8';      // travertine on paper: a shade warmer than the chart's land, so it reads as built
const SAND = '#d8b26e';       // the arena floor
const INK = '#4e3a2a';        // CHART.inkColor (map-chart.js)
const EDGE_ANGLE = 35;        // degrees between faces before an edge gets a line: the arches, not every facet
// A building ICON_PX long is all edges, so the ink comes in as it grows: light as an icon, firmer up close.
const INK_FAR = 0.35;
const INK_NEAR = 0.7;
/** Ink opacity for a building drawn `px` long on screen. */
export const inkAt = (px) => INK_FAR + (INK_NEAR - INK_FAR) * smoothstep(ICON_PX, ICON_PX * 4, px);
const WASH = 0.07;            // how far the watercolour drift moves the colour, either way
const POOL = 0.12;            // pigment pools at the foot of a wall: this much darker at the ground

const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Ground metres per screen pixel at a latitude and zoom (MapLibre's 512 px tiles). */
export const metresPerPixel = (lat, zoom) => (EARTH_CIRCUMFERENCE * Math.cos((lat * Math.PI) / 180)) / (512 * Math.pow(2, zoom));

/**
 * How much bigger than life a landmark is drawn: 1 once its real length is at least ICON_PX on
 * screen, more as the camera pulls away, so it holds ICON_PX as the city's icon.
 */
export const iconScale = (lengthM, mpp) => Math.max(1, (ICON_PX * mpp) / (Number(lengthM) || 100));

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
 * Paint one mesh: a watercolour wash in vertex colours (drift, and pooling towards the ground), flat
 * shaded so the low-poly facets read as brush strokes, and the hard edges inked over it.
 */
const paint = (mesh, base, height) => {
  const geom = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
  geom.deleteAttribute('uv');
  const pos = geom.attributes.position;
  const c = new THREE.Color(base);
  const out = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);   // metres, ground at y = 0
    const k = 1 + WASH * drift(v.x, v.y, v.z) - POOL * (1 - Math.min(1, v.y / (height * 0.35)));
    out[i * 3] = c.r * k;
    out[i * 3 + 1] = c.g * k;
    out[i * 3 + 2] = c.b * k;
  }
  geom.setAttribute('color', new THREE.BufferAttribute(out, 3));
  geom.computeVertexNormals();
  mesh.geometry = geom;
  mesh.material = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });

  const lines = new THREE.LineSegments(
    new THREE.EdgesGeometry(geom, EDGE_ANGLE),
    inkMaterial,
  );
  mesh.add(lines);
};

/**
 * Stand a loaded model on the map's convention: its real length in metres along the bearing of
 * its long axis, feet on y = 0, centred on its footprint. Returns the group to place.
 */
const prepare = (gltf, lm) => {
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
  const meshes = [];
  fit.traverse((n) => { if (n.isMesh) meshes.push(n); });
  for (const m of meshes) {
    const name = `${m.name} ${m.material?.name || ''}`;
    paint(m, [...ground].some((g) => name.includes(g)) ? SAND : STONE, height);
  }
  // MapLibre hands three.js a projection straight to clip space, so its frustum is not the view's.
  fit.traverse((n) => { n.frustumCulled = false; });

  const group = new THREE.Group();   // scaled up as the city's icon far out; the paint above stays put
  group.add(fit);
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

  const loaded = new Map();   // id -> THREE.Group | 'pending' | 'failed'
  const ensure = (lm) => {
    const got = loaded.get(lm.id);
    if (got) return typeof got === 'string' ? null : got;
    loaded.set(lm.id, 'pending');
    new GLTFLoader().load(lm.model, (gltf) => {
      const group = prepare(gltf, lm);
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

  // ── The city's ground: hills and water ────────────────────────────────────
  // Water as the close-up coast paints it, under the landmark; hills as a watercolour hillshade and,
  // in close-ups only, real relief (MapLibre's terrain, one source at a time: the city in view).
  const cityIds = (c) => ({ dem: `city-dem-${c.id}`, water: `city-water-${c.id}` });
  for (const c of CITIES) {
    const { dem, water } = cityIds(c);
    try {
      if (c.terrain && !map.getSource(dem)) {
        map.addSource(dem, {
          type: 'raster-dem', url: `pmtiles://${location.origin}${c.terrain}`, encoding: 'terrarium',
          tileSize: 256, maxzoom: c.terrain_maxzoom || 12, attribution: c.attribution || '',
        });
        // The shade reads its own copy: MapLibre draws a hillshade and the terrain best from separate sources.
        map.addSource(`${dem}-shade`, {
          type: 'raster-dem', url: `pmtiles://${location.origin}${c.terrain}`, encoding: 'terrarium',
          tileSize: 256, maxzoom: c.terrain_maxzoom || 12,
        });
        map.addLayer({
          id: `${dem}-shade`, type: 'hillshade', source: `${dem}-shade`, minzoom: CITY_ZOOM - 1,
          paint: {
            'hillshade-shadow-color': 'rgba(78, 58, 42, 0.55)',      // the chart's sepia ink, thinned
            'hillshade-highlight-color': 'rgba(246, 241, 228, 0.45)', // paper
            'hillshade-accent-color': 'rgba(78, 58, 42, 0.25)',
            'hillshade-exaggeration': ['interpolate', ['linear'], ['zoom'], CITY_ZOOM - 1, 0, CITY_ZOOM + 1, 0.5],
            'hillshade-illumination-direction': 315,
          },
        }, beforeId && map.getLayer(beforeId) ? beforeId : undefined);
      }
      if (c.water && !map.getSource(water)) {
        map.addSource(water, { type: 'geojson', data: `${location.origin}${c.water}` });
        const before = beforeId && map.getLayer(beforeId) ? beforeId : undefined;
        map.addLayer({
          id: `${water}-area`, type: 'fill', source: water, minzoom: CITY_ZOOM - 1, filter: ['==', ['get', 'kind'], 'area'],
          paint: { 'fill-color': WATER, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], CITY_ZOOM - 1, 0, CITY_ZOOM, 1] },
        }, before);
        map.addLayer({
          id: `${water}-river`, type: 'line', source: water, minzoom: CITY_ZOOM - 1, filter: ['==', ['get', 'kind'], 'river'],
          layout: { 'line-join': 'round', 'line-cap': 'round' },
          paint: {
            'line-color': WATER,
            // A river line where OSM has no bank polygon, about the Tiber's width (~100 m) close up.
            'line-width': ['interpolate', ['exponential', 2], ['zoom'], CITY_ZOOM - 1, 1, 14, 8, 17, 60],
            'line-opacity': ['interpolate', ['linear'], ['zoom'], CITY_ZOOM - 1, 0, CITY_ZOOM, 1],
          },
        }, before);
        map.addLayer({
          id: `${water}-ink`, type: 'line', source: water, minzoom: CITY_ZOOM, filter: ['==', ['get', 'kind'], 'area'],
          paint: { 'line-color': INK, 'line-width': 0.8, 'line-opacity': 0.6 },
        }, before);
      }
    } catch (e) { console.warn('[map-landmarks] city pack left out', c.id, e); }
  }

  // Relief only where a city's hills are loaded, and only close in: the chart itself stays flat.
  let terrainOn = null;
  const cityInView = () => {
    if (map.getZoom() < CITY_ZOOM) return null;
    const { lng, lat } = map.getCenter();
    return CITIES.find((c) => c.terrain && lng >= c.bbox[0] && lng <= c.bbox[2] && lat >= c.bbox[1] && lat <= c.bbox[3]) || null;
  };
  // ?lookTest=street (plan v2, M0): one street on a real slope by the Colosseum. Hills come down
  // from 2x to their real height by zoom 13.3, before any house stands on them.
  const streetTest = typeof location !== 'undefined' && /[?&]lookTest=street\b/.test(location.search);
  const showReference = streetTest && /[?&]ref=1\b/.test(location.search);
  const REAL_HILLS_ZOOM = 13.3;
  const RISE_FROM = 14.2, RISE_TO = 15.9;   // 3D houses grow out of the 2D plan between these zooms
  const exaggerationAt = (z) => {
    if (!streetTest) return TERRAIN_EXAGGERATION;
    const t = Math.min(1, Math.max(0, (z - 12) / (REAL_HILLS_ZOOM - 12)));
    return Math.round((TERRAIN_EXAGGERATION + (1 - TERRAIN_EXAGGERATION) * t) * 4) / 4;   // steps of 0.25
  };
  let terrainExag = null;
  const updateTerrain = () => {
    const c = cityInView();
    const want = c ? cityIds(c).dem : null;
    const exag = want ? exaggerationAt(map.getZoom()) : null;
    if (want === terrainOn && exag === terrainExag) return;
    terrainOn = want;
    terrainExag = exag;
    try { map.setTerrain(want ? { source: want, exaggeration: exag } : null); } catch (_) {}
  };
  map.on('moveend', updateTerrain);
  map.on('zoomend', updateTerrain);
  if (streetTest) map.on('zoom', updateTerrain);
  updateTerrain();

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
  // M0 street: ground layers by MapLibre (they drape), houses, ink and trees by the kit in city/.
  const streets = new Map();   // city id -> { data, group, grounded, removeGround } | 'pending'
  const streetFor = (c) => {
    const planUrl = c.plan || c.street_m0;
    if (!streetTest || !planUrl) return null;
    const got = streets.get(c.id);
    if (got) return got === 'pending' ? null : got;
    streets.set(c.id, 'pending');
    fetch(planUrl).then((r) => r.json()).then((data) => {
      // The 2D plan and the ground go up at once; the houses wait for ground heights.
      const st = { data, dem: null, group: null, grounded: false, retry: true, removeGround: addStreetGround(map, data, beforeId, c.reference ? { referenceUrl: c.reference, show: showReference } : undefined) };
      streets.set(c.id, st);
      map.triggerRepaint();
      // Ground heights from the elevation archive itself (see dem-sampler.js), over the town's extent.
      const pts = data.lots.flatMap((l) => l.polygon).concat([data.origin]);
      const lngs = pts.map((p) => p[0]), lats = pts.map((p) => p[1]);
      loadDemSampler(`${location.origin}${c.terrain}`, [Math.min(...lngs) - 0.002, Math.min(...lats) - 0.002, Math.max(...lngs) + 0.002, Math.max(...lats) + 0.002], c.terrain_maxzoom || 12)
        .then((dem) => { st.dem = dem; st.grounded = false; st.retry = true; map.triggerRepaint(); })
        .catch((e) => console.warn('[map-landmarks] street ground heights failed, using the drawn terrain', e));
    }).catch(() => console.warn('[map-landmarks] street failed to load', c.id));
    return null;
  };
  if (streetTest && typeof window !== 'undefined') window.__m0 = streets;   // look-test debugging
  const streetGroup = (st) => {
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
    st.group = buildStreetScene(st.data, terrainReady ? groundAt : () => 0);
    st.grounded = terrainReady && missing === 0;
    st.retry = false;
    st.group.visible = false;
    scene.add(st.group);
    return st.group;
  };
  const streetView = () => {
    for (const st of streets.values()) if (st !== 'pending' && st.data.view) return st.data.view;
    return null;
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

  const layer = {
    id: 'map-landmarks',
    type: 'custom',
    renderingMode: '3d',
    onAdd(mapInstance, gl) {
      renderer = new THREE.WebGLRenderer({ canvas: mapInstance.getCanvas(), context: gl, antialias: true });
      renderer.autoClear = false;
    },
    render(gl, args) {
      if (!renderer) return;
      const zoom = map.getZoom();
      drawn = [];
      if (zoom < SHOW_FROM) return;
      const canvas = map.getCanvas();
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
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
      const globe = args?.shaderData?.variantName === 'globe';
      const mainMatrix = args && args.defaultProjectionData ? args.defaultProjectionData.mainMatrix : args;

      // The houses first, then the landmarks stand in front of them.
      let fabricDrawn = false;
      const streetCity = streetTest ? cityInView() : null;
      const st = streetCity ? streetFor(streetCity) : null;
      if (st && zoom >= RISE_FROM) {
        const group = streetGroup(st);
        scene.children.forEach((n) => { if (n.isGroup) n.visible = n === group; });
        group.updateMatrixWorld(true);
        const [olng, olat] = st.data.origin;
        const base = group.userData.baseElevation;
        camera.projectionMatrix = new THREE.Matrix4()
          .fromArray(mainMatrix)
          .multiply(new THREE.Matrix4().fromArray(modelMatrix([olng, olat], base, globe)));
        // Fade towards paper by distance: w of the map centre on the ground, in this frame.
        const ctr = map.getCenter();
        const kx = 111320 * Math.cos((olat * Math.PI) / 180);
        const cy = (map.terrain ? (elevation(ctr.lng, ctr.lat) ?? base) : base) - base;
        const v = new THREE.Vector4((ctr.lng - olng) * kx, cy, -(ctr.lat - olat) * 110574, 1).applyMatrix4(camera.projectionMatrix);
        const u = group.userData.uniforms;
        u.uCenterW.value = Math.max(1e-6, v.w);
        // Ink: about 1.5 px close up, thinning and fading far out (look proposal: 0.6 px at 40 % by zoom 14).
        const near = smoothstep(14.5, 17.5, zoom);
        u.uPx.value = 1.5 * (window.devicePixelRatio || 1) * (0.4 + 0.6 * near);
        const ink = group.getObjectByName('ink');
        if (ink) ink.material.uniforms.uOpacity.value = 0.4 + 0.45 * near;
        u.uResolution.value.set(gl.drawingBufferWidth, gl.drawingBufferHeight);
        u.uFade.value = st.grounded ? 1 : 0;
        // The houses rise out of the 2D town plan (ground-style.js) as the class comes down.
        const rise = Math.max(0.02, smoothstep(RISE_FROM, RISE_TO, zoom));
        group.scale.set(1, rise, 1);
        group.updateMatrixWorld(true);
        renderer.resetState();
        // The elevation is flattened under the Colosseum (build-city-pack --close-bbox), so no depth
        // clear here: the hills hide what stands behind them.
        renderer.render(scene, camera);
        fabricDrawn = true;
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
        if (!standsIn(lm, year)) continue;
        const mpp = metresPerPixel(lm.lat, zoom);
        const k = iconScale(lm.length_m, mpp);
        const px = ((Number(lm.length_m) || 100) * k) / mpp;   // its length on screen
        // Only a landmark in or near view is fetched and drawn.
        const at = map.project([lm.lng, lm.lat]);
        if (at.x < -px || at.x > w + px || at.y < -px || at.y > h + px) continue;
        const group = ensure(lm);
        if (!group) continue;

        scene.children.forEach((c) => { if (c.isGroup) c.visible = c === group; });
        group.scale.setScalar(k);
        group.updateMatrixWorld(true);
        inkMaterial.opacity = inkAt(px);
        drawn.push({ lm, x: at.x, y: at.y, r: px * 0.55 });
        camera.projectionMatrix = new THREE.Matrix4()
          .fromArray(mainMatrix)
          .multiply(new THREE.Matrix4().fromArray(modelMatrix([lm.lng, lm.lat], groundAt(lm), globe)));
        renderer.resetState();
        // Drawn over the ground, never into it: that same bump in the elevation would push up through
        // the arena. The building still hides its own far side (depth is cleared, not switched off).
        // Not cleared after the houses: the building and the houses around it hide each other properly.
        if (map.terrain && !fabricDrawn) renderer.clearDepth();
        renderer.render(scene, camera);
      }
      // Hand the GL context back clean (no vertex array or program of ours left bound): without this the
      // city's hillshade, drawn off screen at the start of the next frame, came out flat.
      renderer.resetState();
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

  const flyTo = (lm) => {
    // Lock the map for the flight, so a stray drag doesn't pull the class off course.
    const locked = HANDLERS.filter((n) => map[n]?.isEnabled?.());
    locked.forEach((n) => map[n].disable());
    flying = true;
    const unlock = () => {
      flying = false;
      locked.forEach((n) => map[n]?.enable?.());
    };
    map.once('moveend', unlock);
    const view = streetTest ? streetView() : null;
    if (view) {
      map.flyTo({ center: view.center, zoom: Math.min(view.zoom, map.getMaxZoom()), pitch: view.pitch, bearing: view.bearing, duration: 7000, essential: true });
      return;
    }
    map.flyTo({ center: [lm.lng, lm.lat], zoom: Math.min(FLY_ZOOM, map.getMaxZoom()), pitch: FLY_PITCH, bearing: map.getBearing(), duration: FLY_MS, essential: true });
  };

  const onClick = (e) => {
    if (flying || !movable()) return;
    const d = hit(e.point);
    if (d && map.getZoom() < FLY_ZOOM - 0.5) flyTo(d.lm);
  };
  const onMove = (e) => {
    const over = !flying && movable() && hit(e.point) && map.getZoom() < FLY_ZOOM - 0.5;
    map.getCanvas().style.cursor = over ? 'pointer' : '';
  };
  map.on('click', onClick);
  map.on('mousemove', onMove);

  return {
    setYear(y) {
      year = Number(y);
      map.triggerRepaint();
    },
    /** Fly down to a landmark by id, as a click on it does. */
    flyTo(id) {
      const lm = LANDMARKS.find((l) => l.id === id);
      if (lm) flyTo(lm);
    },
    destroy() {
      map.off('click', onClick);
      map.off('mousemove', onMove);
      map.off('moveend', updateTerrain);
      map.off('zoomend', updateTerrain);
      map.off('zoom', updateTerrain);
      for (const st of streets.values()) if (st !== 'pending') st.removeGround?.();
      try { if (terrainOn) map.setTerrain(null); } catch (_) {}
      try { if (map.getLayer('map-landmarks')) map.removeLayer('map-landmarks'); } catch (_) {}
      try { if (map.getLayer(SOURCE)) map.removeLayer(SOURCE); if (map.getSource(SOURCE)) map.removeSource(SOURCE); } catch (_) {}
      scene.traverse((n) => { n.geometry?.dispose?.(); if (n.material !== inkMaterial) n.material?.dispose?.(); });
    },
  };
}
