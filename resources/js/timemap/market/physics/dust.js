// Pooled ground dust puffs (plan 6): emitted on heel strikes, drifting with the shared wind.
// Fixed pool, no allocation per frame. Live particles stay packed at [0, count), so the
// THREE.Points draws exactly drawRange(0, count); a dying particle swaps with the last live one.

import * as THREE from 'three';
import { rng } from '../contracts.js';

/**
 * @param {object} o
 * @param {number} [o.capacity=192]
 * @param {number} [o.seed=210]
 * @param {number} [o.ground=0] market ground height, m
 */
export function createDust({ capacity = 192, seed = 210, ground = 0 } = {}) {
  const pos = new Float32Array(3 * capacity);
  const vel = new Float32Array(3 * capacity);
  const age = new Float32Array(capacity);
  const life = new Float32Array(capacity);
  const fade = new Float32Array(capacity); // 1 at birth -> 0 at death, for the lead's shader
  const r = rng(seed);
  const w3 = [0, 0, 0];
  let count = 0, dropped = 0, emitted = 0;

  const geometry = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage);
  const fadeAttr = new THREE.BufferAttribute(fade, 1).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', posAttr);
  geometry.setAttribute('fade', fadeAttr);
  geometry.setDrawRange(0, 0);
  const material = new THREE.PointsMaterial({ color: 0xc8b48c, size: 0.06, transparent: true, opacity: 0.45, depthWrite: false });
  const points = new THREE.Points(geometry, material);
  points.name = 'market:dust';
  points.frustumCulled = false;

  function kill(i) {
    const last = count - 1;
    if (i !== last) {
      for (let c = 0; c < 3; c++) { pos[3 * i + c] = pos[3 * last + c]; vel[3 * i + c] = vel[3 * last + c]; }
      age[i] = age[last]; life[i] = life[last]; fade[i] = fade[last];
    }
    count--;
  }

  return {
    points, positions: pos, fade,
    get count() { return count; },
    get capacity() { return capacity; },
    get dropped() { return dropped; },
    get emitted() { return emitted; },
    /** a heel strike at a foot position; strength 0..1 scales the puff (a run kicks more than a step) */
    heelStrike(x, z, strength = 1, n = 5) {
      const want = Math.max(1, Math.round(n * strength));
      for (let q = 0; q < want; q++) {
        if (count >= capacity) { dropped++; continue; }
        const i = count++, a = r() * Math.PI * 2, s = (0.15 + r() * 0.25) * strength;
        pos[3 * i] = x + Math.cos(a) * 0.05; pos[3 * i + 1] = ground + 0.02; pos[3 * i + 2] = z + Math.sin(a) * 0.05;
        vel[3 * i] = Math.cos(a) * s; vel[3 * i + 1] = 0.12 + r() * 0.2 * strength; vel[3 * i + 2] = Math.sin(a) * s;
        age[i] = 0; life[i] = 0.8 + r() * 0.9; fade[i] = 1;
        emitted++;
      }
    },
    /** advance by dt: drag toward the wind, slow settling, ground contact, ageing */
    step(dt, wind, t) {
      const k = 3.0; // 1/s, how fast a fine puff takes on the air's velocity
      for (let i = count - 1; i >= 0; i--) {
        age[i] += dt;
        if (age[i] >= life[i]) { kill(i); continue; }
        const j = 3 * i;
        if (wind) wind.sample(pos[j], pos[j + 1], pos[j + 2], t, w3); else { w3[0] = 0; w3[1] = 0; w3[2] = 0; }
        vel[j] += (w3[0] - vel[j]) * k * dt;
        vel[j + 1] += ((w3[1] - vel[j + 1]) * k - 0.6) * dt;
        vel[j + 2] += (w3[2] - vel[j + 2]) * k * dt;
        pos[j] += vel[j] * dt; pos[j + 1] += vel[j + 1] * dt; pos[j + 2] += vel[j + 2] * dt;
        if (pos[j + 1] < ground) { pos[j + 1] = ground; if (vel[j + 1] < 0) vel[j + 1] = 0; }
        fade[i] = 1 - age[i] / life[i];
      }
      geometry.setDrawRange(0, count);
      posAttr.needsUpdate = true; fadeAttr.needsUpdate = true;
    },
    dispose() { geometry.dispose(); material.dispose(); },
  };
}
