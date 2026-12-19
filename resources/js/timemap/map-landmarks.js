import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import catalogue from './landmarks.json';
import { modelMatrix } from '../map/maplibre-compat.js';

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

/** Far out, a landmark is drawn this long on screen; once its real size is bigger, the real size wins. */
export const ICON_PX = 90;
/** Below this zoom (a continent) the icons are left out. */
const SHOW_FROM = 2;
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
      const globe = args?.shaderData?.variantName === 'globe';
      const mainMatrix = args && args.defaultProjectionData ? args.defaultProjectionData.mainMatrix : args;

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
          .multiply(new THREE.Matrix4().fromArray(modelMatrix([lm.lng, lm.lat], 0, globe)));
        renderer.resetState();
        renderer.render(scene, camera);
      }
    },
  };
  map.addLayer(layer, beforeId && map.getLayer(beforeId) ? beforeId : undefined);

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
      try { if (map.getLayer('map-landmarks')) map.removeLayer('map-landmarks'); } catch (_) {}
      try { if (map.getLayer(SOURCE)) map.removeLayer(SOURCE); if (map.getSource(SOURCE)) map.removeSource(SOURCE); } catch (_) {}
      scene.traverse((n) => { n.geometry?.dispose?.(); if (n.material !== inkMaterial) n.material?.dispose?.(); });
    },
  };
}
