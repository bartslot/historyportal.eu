import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import catalogue from './landmarks.json';
import { modelMatrix } from '../map/maplibre-compat.js';

// Famous buildings that rise out of the lesson map when the camera comes down on them (Bart
// 2026-12-19: "if we zoom in, we will eventually see 3D blocks with little watercolour roofing";
// first the Colosseum). Same machinery as the ships and horses (voyage-ships.js): a MapLibre custom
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

/** Below RISE_FROM nothing is drawn; by RISE_TO the building stands at its full height. */
export const RISE_FROM = 13;
export const RISE_TO = 14.5;
/** Fetch the model a little before it starts to rise, so it is there when it does. */
const LOAD_FROM = 12;

const STONE = '#ecdcb8';      // travertine on paper: a shade warmer than the chart's land, so it reads as built
const SAND = '#d8b26e';       // the arena floor
const INK = '#4e3a2a';        // CHART.inkColor (map-chart.js)
const EDGE_ANGLE = 35;        // degrees between faces before an edge gets a line: the arches, not every facet
// A building 30 px long is all edges, so the ink comes in as it grows: light far out, firmer up close.
const INK_FAR = 0.3;
const INK_NEAR = 0.7;
export const inkAt = (zoom) => INK_FAR + (INK_NEAR - INK_FAR) * smoothstep(14, 16.5, zoom);
const WASH = 0.07;            // how far the watercolour drift moves the colour, either way
const POOL = 0.12;            // pigment pools at the foot of a wall: this much darker at the ground

const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** How far up a landmark stands at this zoom: 0 flat (not drawn), 1 full height. */
export const riseAt = (zoom) => smoothstep(RISE_FROM, RISE_TO, zoom);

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

  const rise = new THREE.Group();   // y-scale = how far it has risen; the paint above stays put
  rise.add(fit);
  return rise;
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
    map.addLayer({ id: SOURCE, type: 'circle', source: SOURCE, minzoom: RISE_FROM, paint: { 'circle-opacity': 0, 'circle-stroke-opacity': 0, 'circle-radius': 1 } });
  } catch (_) { /* a re-added style: the credit is already there */ }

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
      if (zoom < LOAD_FROM) return;
      const rise = riseAt(zoom);
      inkMaterial.opacity = inkAt(zoom);
      const bounds = map.getBounds();
      const globe = args?.shaderData?.variantName === 'globe';
      const mainMatrix = args && args.defaultProjectionData ? args.defaultProjectionData.mainMatrix : args;

      for (const lm of LANDMARKS) {
        if (!standsIn(lm, year)) continue;
        // A building a kilometre off screen still loads early, but only one in or near view draws.
        const pad = 0.02;
        if (lm.lng < bounds.getWest() - pad || lm.lng > bounds.getEast() + pad || lm.lat < bounds.getSouth() - pad || lm.lat > bounds.getNorth() + pad) continue;
        const group = ensure(lm);
        if (!group || rise <= 0.001) continue;

        scene.children.forEach((c) => { if (c.isGroup) c.visible = c === group; });
        group.scale.set(1, rise, 1);
        group.updateMatrixWorld(true);
        camera.projectionMatrix = new THREE.Matrix4()
          .fromArray(mainMatrix)
          .multiply(new THREE.Matrix4().fromArray(modelMatrix([lm.lng, lm.lat], 0, globe)));
        renderer.resetState();
        renderer.render(scene, camera);
      }
    },
  };
  map.addLayer(layer, beforeId && map.getLayer(beforeId) ? beforeId : undefined);

  return {
    setYear(y) {
      year = Number(y);
      map.triggerRepaint();
    },
    destroy() {
      try { if (map.getLayer('map-landmarks')) map.removeLayer('map-landmarks'); } catch (_) {}
      try { if (map.getLayer(SOURCE)) map.removeLayer(SOURCE); if (map.getSource(SOURCE)) map.removeSource(SOURCE); } catch (_) {}
      scene.traverse((n) => { n.geometry?.dispose?.(); if (n.material !== inkMaterial) n.material?.dispose?.(); });
    },
  };
}
