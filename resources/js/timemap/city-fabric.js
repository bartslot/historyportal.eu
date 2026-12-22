import * as THREE from 'three';

// The ordinary houses of a city, generated from simple shapes (Bart 2026-12-19: "the objects look
// quite easy to build using just cubes and simple geometry"). Each house is an oriented box with a
// hipped tile roof, painted like the landmarks: plaster walls in a loose wash, terracotta roofs, and
// sepia ink on the edges. One merged mesh for the whole city: thousands of houses, one draw call.
//
// Input is a list of oriented rectangles [lng, lat, length_m, width_m, bearing, height_m | null].
// Where they come from decides what the city IS: today's footprints make a look test, blocks traced
// from a period plan (Lanciani's Forma Urbis for Rome) make that period.

const PLASTER = ['#ecdcb8', '#e6cfa4', '#efe2c6', '#dfc497', '#e9d6b0'];
const ROOF = ['#c8835f', '#bf7756', '#cf9068', '#b86f4f'];
const INK = '#4e3a2a';
const OVERHANG = 0.4;      // m the roof reaches past the wall
const PITCH = 0.45;        // roof rise per metre of half-width (~24 degrees, Roman tile roofs)

/** A small seeded random, so the same city is always built the same way. */
export const seeded = (seed) => {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
};

/** Height of a house with no measured height: Roman insulae ran three to five storeys. */
export const houseHeight = (rand, length, width) => {
  const floors = width < 8 ? 2 + Math.floor(rand() * 2) : 3 + Math.floor(rand() * 3);
  return Math.min(floors * 3.3, 6 + Math.max(length, width));
};

/**
 * Build the city's houses.
 *
 * @param {Array<number[]>} boxes [lng, lat, length_m, width_m, bearing, height_m|null]
 * @param {{lng:number, lat:number}} origin the point the group is placed at (model space metres around it)
 * @param {(lng:number, lat:number) => number} [groundAt] metres above sea level of the street there
 * @returns {THREE.Group}
 */
export function buildFabric(boxes, origin, groundAt = () => 0) {
  const kx = 111320 * Math.cos((origin.lat * Math.PI) / 180);
  const ky = 110574;
  const base0 = groundAt(origin.lng, origin.lat);
  const rand = seeded(boxes.length * 7919);

  const pos = [];
  const col = [];
  const c = new THREE.Color();
  const tri = (a, b, d, colour) => {
    pos.push(...a, ...b, ...d);
    for (let i = 0; i < 3; i++) col.push(colour.r, colour.g, colour.b);
  };
  const quad = (a, b, d, e, colour) => { tri(a, b, d, colour); tri(a, d, e, colour); };

  // A look test covers a square of today's blocks: thin it out towards a ragged round edge so it
  // reads as a town fading into the country, not a cut-out tile.
  const dist = (b) => Math.hypot((b[0] - origin.lng) * kx, (b[1] - origin.lat) * ky);
  const reach = Math.min(...[0, 1].map((i) => Math.max(...boxes.map((b) => Math.abs((b[i] - (i ? origin.lat : origin.lng)) * (i ? ky : kx)))))) || 1;
  const edgeRand = seeded(4243);
  const kept = boxes.filter((b) => {
    const f = dist(b) / reach;
    return f < 0.6 || edgeRand() > (f - 0.6) / 0.4;
  });

  for (const [lng, lat, length, width, bearing, measured] of kept) {
    const h = measured && measured > 3 ? Math.min(measured, 30) : houseHeight(rand, length, width);
    // Model space: x east, y up, z south (modelMatrix's frame); the box's long side along `bearing`.
    const cx = (lng - origin.lng) * kx;
    const cz = -(lat - origin.lat) * ky;
    const y0 = groundAt(lng, lat) - base0;
    const t = (bearing * Math.PI) / 180;
    const ux = [Math.sin(t), -Math.cos(t)];          // along the length (bearing clockwise from north)
    const vx = [Math.cos(t), Math.sin(t)];           // across
    const P = (a, b, y) => [cx + ux[0] * a + vx[0] * b, y, cz + ux[1] * a + vx[1] * b];
    const L = length / 2;
    const W = width / 2;

    // Walls: one plaster wash per house, a touch darker at the foot (pigment pooling).
    c.set(PLASTER[Math.floor(rand() * PLASTER.length)]).multiplyScalar(0.94 + rand() * 0.1);
    const foot = c.clone().multiplyScalar(0.9);
    const corners = [[-L, -W], [L, -W], [L, W], [-L, W]];
    for (let i = 0; i < 4; i++) {
      const [a1, b1] = corners[i];
      const [a2, b2] = corners[(i + 1) % 4];
      // two bands: the lower third pooled darker
      const yMid = y0 + h * 0.3;
      quad(P(a1, b1, y0), P(a2, b2, y0), P(a2, b2, yMid), P(a1, b1, yMid), foot);
      quad(P(a1, b1, yMid), P(a2, b2, yMid), P(a2, b2, y0 + h), P(a1, b1, y0 + h), c);
    }

    // Hipped roof: ridge along the length, a tile wash per house.
    const r = new THREE.Color(ROOF[Math.floor(rand() * ROOF.length)]).multiplyScalar(0.95 + rand() * 0.1);
    const shade = r.clone().multiplyScalar(0.82);
    const Lo = L + OVERHANG;
    const Wo = W + OVERHANG;
    const rise = Math.min(Wo * PITCH, 6);
    const ridge = Math.max(0, Lo - Wo);
    const top = y0 + h + rise;
    const e = [P(-Lo, -Wo, y0 + h), P(Lo, -Wo, y0 + h), P(Lo, Wo, y0 + h), P(-Lo, Wo, y0 + h)];
    const k1 = P(-ridge, 0, top);
    const k2 = P(ridge, 0, top);
    quad(e[0], e[1], k2, k1, r);          // long side
    quad(e[2], e[3], k1, k2, shade);      // the other long side, in shadow
    tri(e[1], e[2], k2, r);               // hip ends
    tri(e[3], e[0], k1, shade);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geom.computeVertexNormals();
  const mesh = new THREE.Mesh(geom, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }));
  const ink = new THREE.LineSegments(
    new THREE.EdgesGeometry(geom, 30),
    new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.45 }),
  );
  const group = new THREE.Group();
  group.add(mesh, ink);
  group.traverse((n) => { n.frustumCulled = false; });
  group.userData.ink = ink.material;
  return group;
}
