// What a town leaves out or holds still when it is seen from high up (round 52).
import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { facing } from '../street-scene.js';
import { buildFarRoofs } from '../far-roofs.js';
import { holdPattern, wornPatternSteps, drain } from '../ground-style.js';

describe('the far blocks from high up', () => {
  const blocks = buildFarRoofs([[0, 0], [300, 0], [300, 300], [0, 300]], () => 0, { reach: 600 });
  const eye = new THREE.Vector3(900, 260, 700);

  it('leave out what is turned away, and nothing the eye can see from within the step', () => {
    let all = 0, kept = 0;
    for (const b of blocks) {
      const P = new THREE.BufferAttribute(b.positions, 3), out = new Uint32Array(P.count), n = facing(P, 0, P.count, eye, 20, out);
      all += P.count; kept += n;
      const in_ = new Set(out.slice(0, n)), N = new THREE.Vector3(), at = new THREE.Vector3();
      for (let v = 0; v < P.count; v += 3) {
        at.fromBufferAttribute(P, v); N.fromArray(b.normals, v * 3);
        for (const moved of [[0, 0, 0], [19, 0, 0], [-13, 0, 13], [0, -19, 0]]) if (N.dot(new THREE.Vector3(...moved).add(eye).sub(at)) > 1e-3) expect(in_.has(v)).toBe(true);
      }
    }
    expect(kept).toBeLessThan(all * 0.75);
    expect(kept).toBeGreaterThan(all * 0.4);
  });

  it('are closed towards the eye: a look at any wall or roof from there never ends on the back of one', () => {
    const ray = new THREE.Raycaster(), side = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    for (const b of blocks.slice(0, 60)) {
      const P = new THREE.BufferAttribute(b.positions, 3), whole = new THREE.BufferGeometry().setAttribute('position', P), part = whole.clone();
      const out = new Uint32Array(P.count), n = facing(P, 0, P.count, eye, 20, out);
      part.setIndex(new THREE.BufferAttribute(out.slice(0, n), 1));
      const A = new THREE.Mesh(whole, side), B = new THREE.Mesh(part, side), c = new THREE.Vector3();
      for (let v = 0; v < P.count; v += 3) {
        c.set(0, 0, 0); for (let k = 0; k < 3; k++) c.x += P.getX(v + k) / 3, c.y += P.getY(v + k) / 3, c.z += P.getZ(v + k) / 3;
        ray.set(eye, c.clone().sub(eye).normalize());
        const a = ray.intersectObject(A)[0], d = ray.intersectObject(B)[0];
        if (a) expect(Math.abs((d?.distance ?? Infinity) - a.distance), `${b.cx},${b.cz}`).toBeLessThan(0.7);   // (an eave overhangs by less)
      }
    }
  });

  it('are found in packed corners as well', () => {
    const b = blocks[0], n = b.positions.length / 3, data = new Float32Array(n * 5);
    for (let i = 0; i < n; i++) data.set(b.positions.slice(i * 3, i * 3 + 3), i * 5 + 1);
    const P = new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(data, 5), 3, 1), one = new Uint32Array(n), two = new Uint32Array(n);
    expect(facing(P, 0, n, eye, 20, one)).toBe(facing(new THREE.BufferAttribute(b.positions, 3), 0, n, eye, 20, two));
    expect(one).toEqual(two);
  });
});

describe('the ground from high up', () => {
  it('a pattern keeps its size on the ground over a whole zoom step, and is the map\'s own closer in', () => {
    const own = { fromScale: 2, toScale: 1, t: 0.4 }, layer = { getCrossfadeParameters: () => own };
    let zoom = 19.2;
    holdPattern({ getLayer: () => layer, getZoom: () => zoom }, 'x');
    expect(layer.getCrossfadeParameters()).toBe(own);
    zoom = 18.4; expect(layer.getCrossfadeParameters()).toEqual({ fromScale: 1, toScale: 1, t: 1 });   // come from further out: as it was
    own.fromScale = 0.5; expect(layer.getCrossfadeParameters()).toBe(own);                              // from closer in: the map's fade
    zoom = 17.99; expect(layer.getCrossfadeParameters()).toEqual({ fromScale: 0.5, toScale: 0.5, t: 1 });
    zoom = 16.5; expect(layer.getCrossfadeParameters().toScale).toBe(0.25);
    expect(() => holdPattern({ getLayer: () => ({}) }, 'x')).not.toThrow();
  });

  it('worn paving is pale, opaque, and runs on from tile to tile', () => {
    const { data, width: w } = drain(wornPatternSteps(128, '#efe5d2', '#f8f1e3', '#e6d5b0')), at = (x, y) => data[(y * w + x) * 4];
    let sum = 0, seam = 0, inside = 0;
    for (let i = 0; i < data.length; i += 4) { sum += data[i]; expect(data[i + 3]).toBe(255); }
    for (let y = 0; y < w; y++) { seam += Math.abs(at(0, y) - at(w - 1, y)); inside += Math.abs(at(60, y) - at(59, y)); }
    expect(sum / (w * w)).toBeGreaterThan(232);
    expect(seam).toBeLessThan(inside * 2 + 200);
  });
});
