// Rome market, AD 210 (plan sections 1-4, 7): puts the headless parts on the real map.
// One world, one clock: the street pass of map-landmarks.js calls frame() once per presented map frame,
// with the street group's projection; the market draws into the same GL context and depth, so the
// Colosseum drawn after it still hides and is hidden properly. Loaded only on request (?market under
// ?lookTest=street): the city, the far map and the lessons never import it.
import * as THREE from 'three';
import layoutJson from './market-layout.json';
import { createClock, CLOCK, validateLayout } from './contracts.js';
import { createWorld } from './simulation/world.js';
import { createDirector } from './director/director.js';
import { mountDirectorBand } from './director/band.js';
import { createWind } from './physics/wind.js';
import { createAwning } from './physics/awning.js';
import { createDust } from './physics/dust.js';
import { createReadout } from './metrics.js';
import { loadArissa } from './actors/arissa.js';
import { loadPeasants } from './actors/peasants.js';

// Timber, linen and the paper the city is washed on: placeholders until the History Lines wash is applied.
const TIMBER = 0x8a6a48, LINEN = 0xe9dfc8, RED_CLOTH = 0xa8382c;
// Actors as capsules until the rigged figures arrive (worker B): Arissa stands out, the rest are earth tones.
const ROLE_COLOUR = { hero: 0x2f5d8a, seller: 0x9a7b4f, porter: 0x6d5a45, shopper: 0xb59a74, passer: 0x8c8577, neighbour: 0x7d6b58 };

/**
 * @param {object} o
 * @param {HTMLElement} o.container the map's container (the director band and readout are mounted in it)
 * @param {{triggerRepaint():void, getBearing():number, on:Function, off:Function}} o.map
 * @param {object} [o.layout] market-layout.json
 */
export function createMarket({ container, map, layout = layoutJson, arissa: arissaUrls = null, neural = false }) {
  validateLayout(layout);
  const [lng0, lat0] = layout.origin;
  const kx = 111320 * Math.cos((lat0 * Math.PI) / 180), ky = 110574;
  const toLngLat = (x, z) => [lng0 + x / kx, lat0 - z / ky];

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x9a8a70, 1.6));
  const sun = new THREE.DirectionalLight(0xfff0d8, 1.4);
  sun.position.set(-30, 60, 20);   // afternoon sun from the south-west, as the city's wash
  scene.add(sun);
  const root = new THREE.Group();
  root.name = 'rome-market';
  scene.add(root);

  // ── Stalls: counter, four posts, the awning (fruit) or the red cloth (baskets) ──
  const owned = [];   // geometries and materials we made, disposed on exit
  const mat = (c) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 }); owned.push(m); return m; };
  const box = (w, h, d, m) => { const g = new THREE.BoxGeometry(w, h, d); owned.push(g); return new THREE.Mesh(g, m); };
  const timber = mat(TIMBER), linen = mat(LINEN), red = mat(RED_CLOTH);
  const stallGroups = new Map();
  for (const s of layout.stalls) {
    const g = new THREE.Group();
    g.name = `stall:${s.id}`;
    const xs = s.footprint.map((p) => p[0]), zs = s.footprint.map((p) => p[1]);
    const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
    const counter = box(x1 - x0, 0.9, z1 - z0, s.cloth === 'red' ? red : timber);
    counter.position.set((x0 + x1) / 2, 0.45, (z0 + z1) / 2);
    g.add(counter);
    if (s.cloth !== 'red') {
      const top = box(x1 - x0 + 0.1, 0.04, z1 - z0 + 0.1, linen);
      top.position.set((x0 + x1) / 2, 0.92, (z0 + z1) / 2);
      g.add(top);
    }
    root.add(g);
    stallGroups.set(s.id, g);
  }
  // the front starts just west of the square and runs at 5 m/s: the awning lifts about 2 s after a typed gust
  const wind = createWind({ seed: layout.seed, startX: -8, frontSpeed: 5 });
  let awning = createAwning({ layout, stallId: 'fruit' });
  root.add(awning.mesh);
  // The neural trial (plan 6): the pretrained NeDO optimizer moves a finer awning (5 cm cells, as it was trained
  // on) where WebGPU exists. Loaded only on request; anything missing keeps the XPBD awning and says why.
  let neuralNote = neural ? 'NeDO loading' : null;
  if (neural) (async () => {
    if (!globalThis.navigator?.gpu) throw new Error('no WebGPU');
    const fine = { layout, stallId: 'fruit', nx: 49, ny: 33 };
    const { createNedoBackend } = await import('./physics/nedo-backend.js');
    const backend = await createNedoBackend({ cloth: createAwning(fine).cloth });
    if (disposed) { backend.dispose(); return; }
    const next = createAwning({ ...fine, mode: 'neural', backend });
    root.remove(awning.mesh); awning.dispose?.();
    awning = next; awning.backend = backend;
    root.add(awning.mesh);
    neuralNote = null;
  })().catch((e) => { neuralNote = `Physics · XPBD (${e?.message ?? e})`; console.warn('[market] NeDO left out', e); });
  for (const [x, z] of awningPoles(awning)) {
    const pole = box(0.08, 1, 0.08, timber);
    pole.userData.pole = [x, z];
    root.add(pole);
  }
  const dust = createDust({ seed: layout.seed });
  root.add(dust.points);

  // ── People ──
  const world = createWorld(layout, { seed: layout.seed, scene: 1 });
  const capsule = new THREE.CapsuleGeometry(0.26, 1.1, 4, 10);
  owned.push(capsule);
  capsule.translate(0, 0.81, 0);   // feet at y = 0
  const roleMats = Object.fromEntries(Object.entries(ROLE_COLOUR).map(([k, c]) => [k, mat(c)]));
  const bodies = new Map();
  const bodyFor = (a) => {
    let m = bodies.get(a.id);
    if (!m) {
      m = new THREE.Group();
      m.add(new THREE.Mesh(capsule, a.id === layout.hero.id ? roleMats.hero : roleMats[a.role] ?? roleMats.passer));
      const sh = shadow(0.9, 0.9); sh.position.set(0.12, 0.01, 0.06); m.add(sh);
      const basket = new THREE.Mesh(basketGeo, basketMat); basket.position.set(0.32, 0.95, 0.1); basket.visible = false; basket.name = 'carry'; m.add(basket);
      m.name = `actor:${a.id}`;
      root.add(m);
      bodies.set(a.id, m);
    }
    return m;
  };

  // Soft contact shadows (plain dark discs on the paving) so people and stalls stand on the square, not over it.
  const shadowTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 4, 32, 32, 32);
    r.addColorStop(0, 'rgba(60,45,30,0.55)'); r.addColorStop(1, 'rgba(60,45,30,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const disc = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  owned.push(shadowTex, shadowMat, disc);
  const shadow = (w, d) => { const m = new THREE.Mesh(disc, shadowMat); m.scale.set(w, 1, d); m.renderOrder = -1; return m; };
  for (const [id, g] of stallGroups) {
    const s = layout.stalls.find((t) => t.id === id);
    const xs = s.footprint.map((p) => p[0]), zs = s.footprint.map((p) => p[1]);
    const sh = shadow(Math.max(...xs) - Math.min(...xs) + 0.9, Math.max(...zs) - Math.min(...zs) + 0.9);
    sh.position.set((Math.min(...xs) + Math.max(...xs)) / 2 + 0.25, 0.01, (Math.min(...zs) + Math.max(...zs)) / 2 + 0.15);   // a little to the east: afternoon sun
    g.add(sh);
  }
  // What someone carries: a basket at the hip (a bundle of groceries, bread or figs).
  const basketGeo = new THREE.CylinderGeometry(0.2, 0.15, 0.22, 10);
  owned.push(basketGeo);
  const basketMat = mat(0xb8925a);

  // Arissa's own body (plan 6) replaces her stand-in once it has loaded; without the local files she stays a capsule.
  let arissa = null, disposed = false;
  if (arissaUrls) loadArissa(arissaUrls).then((a) => {
    if (disposed) { a.dispose(); return; }
    arissa = a;
    const g = bodies.get(layout.hero.id);
    if (g) { g.children[0].visible = false; g.add(a.object); }
  }).catch((e) => console.warn('[market] Arissa left as a stand-in', e));

  // The others get bodies too when their files are staged (arissa.json `peasants`); without them they stay capsules.
  let peasants = null;
  const people = new Map();   // actor id -> its peasant
  if (arissaUrls?.peasants?.length) loadPeasants(arissaUrls.peasants, arissaUrls.clips ?? {}, layout.seed).then((p) => {
    if (disposed) { p.dispose(); return; }
    peasants = p;
  }).catch((e) => console.warn('[market] the others left as stand-ins', e));

  // ── Ground: market metres to the street group's metres, on the city's own heights ──
  let ground = null;   // (x, z) -> y in the root's frame
  const attach = ({ local, baseElevation, groundAt }) => {
    const [ox, oz] = local(layout.origin);
    const h0 = (groundAt?.(...layout.origin) ?? baseElevation) - baseElevation;
    root.position.set(ox, h0, oz);
    ground = (x, z) => ((groundAt?.(...toLngLat(x, z)) ?? baseElevation) - baseElevation) - h0;
    for (const [id, g] of stallGroups) {
      const s = layout.stalls.find((t) => t.id === id);
      // the stall stands on the lowest of its corners, so no foot hangs in the air
      g.position.y = Math.min(...s.footprint.map(([x, z]) => ground(x, z)));
    }
    root.traverse((o) => { if (o.userData.pole) { const [x, z] = o.userData.pole; o.scale.y = 2.4 - 0.3; o.position.set(x, ground(x, z) + (2.4 - 0.3) / 2, z); } });
  };

  // ── Director and readout ──
  let tick = 0;
  const director = createDirector({ send: (env) => world.enqueue(env), scene: 1, getTick: () => tick });
  const unsubscribe = world.subscribe((r) => director.receive(r));
  const cameraRight = () => { const b = (map.getBearing() * Math.PI) / 180; return [Math.cos(b), Math.sin(b)]; };
  const band = mountDirectorBand(container, director, { actors: [{ id: layout.hero.id, label: 'Arissa' }], getCameraRight: cameraRight });
  const readout = createReadout(container, map);

  // ── One clock ──
  const clock = createClock();
  let t = 0, lastWind = 'calm', live = true, lastAlpha = 0;
  const onVisible = () => { if (!document.hidden) clock.resume(performance.now() / 1000); };
  document.addEventListener('visibilitychange', onVisible);
  const heelPhase = new Map();

  /** Advance the world by the fixed steps owed and draw it with the street group's projection. */
  const frame = ({ renderer, projection }) => {
    if (!ground) return;
    const { steps, alpha } = clock.advance(performance.now() / 1000);
    if (steps) world.step(steps * CLOCK.physicsDt);
    const snap = world.snapshot();
    tick = snap.tick;
    if (snap.wind?.strength && snap.wind.strength !== lastWind) { wind.setStrength(snap.wind.strength, t); lastWind = snap.wind.strength; }
    for (let i = 0; i < steps; i++) {
      t += CLOCK.physicsDt;
      awning.step(CLOCK.physicsDt, wind, t, []);
      dust.step(CLOCK.physicsDt, wind, t);
    }
    const seen = new Set();
    for (const a of snap.actors) {
      const m = bodyFor(a);
      seen.add(a.id);
      const x = a.prev[0] + (a.pos[0] - a.prev[0]) * alpha, z = a.prev[1] + (a.pos[1] - a.prev[1]) * alpha;
      m.position.set(x, ground(x, z), z);
      m.rotation.y = Math.atan2(a.facing[0], a.facing[1]);
      m.getObjectByName('carry').visible = !!a.carrying;
      if (a.id === layout.hero.id && arissa) {
        if (!arissa.object.parent) { m.children[0].visible = false; m.add(arissa.object); }
        // the clip runs on the same part-step that places her body, or a planted foot trembles at 120 Hz
        arissa.update((steps + alpha - lastAlpha) * CLOCK.physicsDt, Math.hypot(a.vel[0], a.vel[1]));
      }
      if (a.id !== layout.hero.id && peasants) {
        let p = people.get(a.id);
        if (!p) { p = peasants.spawn(); people.set(a.id, p); m.children[0].visible = false; m.add(p.object); }
        p.update((steps + alpha - lastAlpha) * CLOCK.physicsDt, Math.hypot(a.vel[0], a.vel[1]));
      }
      // a puff of dust at each stride (every ~0.7 m walked)
      const speed = Math.hypot(a.vel[0], a.vel[1]);
      const ph = (heelPhase.get(a.id) ?? 0) + speed * CLOCK.physicsDt * steps;
      if (ph > 0.7) { dust.heelStrike(x, z, Math.min(1, speed / 1.3) * 0.5, 2); heelPhase.set(a.id, ph - 0.7); } else heelPhase.set(a.id, ph);
    }
    lastAlpha = alpha;
    for (const [id, m] of bodies) if (!seen.has(id)) { root.remove(m); bodies.delete(id); people.get(id)?.dispose(); people.delete(id); }
    const camera = new THREE.Camera();
    camera.projectionMatrix.copy(projection);
    renderer.resetState();
    renderer.render(scene, camera);
    readout.update({ people: snap.actors.length - 1, physics: neuralNote ?? awning.solver.describe() });
    if (live) map.triggerRepaint();   // keep the market alive while it is shown
  };

  return {
    root, world, director, layout, attach, frame,
    /** false stops asking for frames (stills and tests); the map then draws only when it moves */
    setLive(on) { live = !!on; if (live) { clock.resume(performance.now() / 1000); lastAlpha = 0; map.triggerRepaint(); } },
    dispose() {
      disposed = true;
      arissa?.dispose();
      for (const p of people.values()) p.dispose();
      peasants?.dispose();
      document.removeEventListener('visibilitychange', onVisible);
      unsubscribe?.();
      band.dispose();
      readout.dispose();
      world.dispose();
      awning.backend?.dispose(); awning.dispose?.();
      dust.points.geometry.dispose(); dust.points.material.dispose?.();
      for (const o of owned) o.dispose();
      scene.clear();
    },
  };
}

/** The awning's front corners (pinned to poles), in market metres. */
function awningPoles(awning) {
  const { cloth } = awning;
  const nx = cloth.nx, ny = cloth.ny, p = cloth.positions;
  return [cloth.index(0, ny - 1), cloth.index(nx - 1, ny - 1)].map((k) => [p[3 * k], p[3 * k + 2]]).filter(() => nx && ny);
}
