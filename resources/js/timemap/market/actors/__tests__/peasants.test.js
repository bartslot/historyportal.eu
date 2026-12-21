import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { oneSkeleton, createGait } from '../peasants.js';

const bones = () => { const h = new THREE.Bone(), s = new THREE.Bone(); h.name = 'mixamorigHips'; s.name = 'mixamorigSpine'; h.add(s); s.position.y = 10; return [h, s]; };
const skin = (name, list) => { const m = new THREE.SkinnedMesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial()); m.name = name; m.bind(new THREE.Skeleton(list), new THREE.Matrix4()); return m; };

describe('peasants', () => {
  it('puts every mesh on the body\'s bones and drops the nested sets', () => {
    const outer = bones(), inner = bones(), raw = new THREE.Group();
    outer[0].add(inner[0]);
    const body = skin('body', outer), tunic = skin('tunic', inner);
    raw.add(outer[0], body, tunic);
    oneSkeleton(raw, body);
    expect(tunic.skeleton.bones).toEqual(outer);
    let n = 0; raw.traverse((o) => { if (o.isBone) n++; });
    expect(n).toBe(2);
  });
  it('starts each copy at its own moment and switches to a walk that keeps up with the feet', () => {
    const [hips] = bones();
    const clip = (name, stride) => { const c = new THREE.AnimationClip(name, 2, [new THREE.VectorKeyframeTrack('mixamorigHips.position', [0, 2], [0, 0, 0, 0, 1, 0])]); c.userData = { strideSpeed: stride }; return c; };
    const g = createGait(hips, { idle: clip('idle', 0), walk: clip('walk', 1.3) }, { phase: 0.5 });
    expect(g.actions.idle.time).toBe(1);
    g.update(0.01, 0.65);
    expect(g.actions.walk.isRunning()).toBe(true);
    expect(g.actions.walk.timeScale).toBeCloseTo(0.5, 5);
  });
});
