// The people round Arissa (Dec 21): a handful of light bodies on her rig, cloned per actor with shared geometry and
// materials. Same Mixamo clips, each copy at its own moment and pace, so no two move in step. Local files only, as hers.
import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { canonicalBone, hipsOf, inPlace } from './arissa.js';
import { rng } from '../contracts.js';

const WALKS_FROM = 0.15;   // m/s, as Arissa
const FADE_S = 0.3;
// other dye baths of the same wool, multiplied over the cloth's texture: as drawn, faded and greyer, redder and darker
const DYES = [[1, 1, 1], [1.12, 1.16, 1.24], [0.86, 0.68, 0.56]];

/**
 * Three's FBXLoader gives every skinned mesh a skeleton of its own, nested in one another: six sets of bones per person.
 * All meshes onto the body's bones (each keeps its own bind), the other sets removed.
 */
export function oneSkeleton(raw, body) {
  const byName = new Map(body.skeleton.bones.map((b) => [canonicalBone(b.name), b]));
  const keep = new Set(body.skeleton.bones);
  raw.updateMatrixWorld(true);
  raw.traverse((m) => {
    if (!m.isSkinnedMesh || m === body) return;
    const bones = m.skeleton.bones.map((b) => byName.get(canonicalBone(b.name)));
    if (bones.some((b) => !b)) throw new Error(`peasant: ${m.name} has a bone the body lacks`);
    m.bind(new THREE.Skeleton(bones, m.skeleton.boneInverses), m.bindMatrix);
  });
  const spare = [];
  raw.traverse((o) => { if (o.isBone && !keep.has(o)) spare.push(o); });
  for (const b of spare) if (![...keep].some((k) => { let p = k.parent; while (p) { if (p === b) return true; p = p.parent; } return false; })) b.removeFromParent();
  return raw;
}

/** Idle and walk on one skeleton, started at `phase` (0..1) of the clip; the walk keeps up with the feet. */
export function createGait(root, clips, { phase = 0, pace = 1 } = {}) {
  const mixer = new THREE.AnimationMixer(root);
  const actions = Object.fromEntries(Object.entries(clips).map(([k, c]) => [k, mixer.clipAction(c)]));
  let current = null;
  const play = (name) => {
    const next = actions[name];
    if (!next || next === current) return;
    next.reset().play();
    next.time = phase * next.getClip().duration;
    if (current) current.crossFadeTo(next, FADE_S, false);
    current = next;
  };
  if (actions.idle) actions.idle.timeScale = pace;
  play(actions.idle ? 'idle' : 'walk');
  return {
    actions,
    /** @param {number} speed m/s over the ground, in the body's own size (divide by its scale factor) */
    update(dt, speed) {
      const stride = actions.walk?.getClip().userData.strideSpeed;
      if (speed > WALKS_FROM && actions.walk) { play('walk'); actions.walk.timeScale = stride ? speed / stride : 1; } else play('idle');
      mixer.update(dt);
    },
    dispose() { mixer.stopAllAction(); mixer.uncacheRoot(root); },
  };
}

/**
 * @param {{model:string, heightM:number, body:string}[]} list arissa.json's `peasants`
 * @param {Record<string,string>} clipUrls idle and walk, the same files as Arissa's
 * @param {number} seed the market's seed: the same people every time
 * @returns {Promise<{spawn():{object:THREE.Group, update(dt:number, speed:number):void, dispose():void, kind:number}, dispose():void}>}
 */
export async function loadPeasants(list, clipUrls, seed, loader = new FBXLoader()) {
  const [models, clipFiles] = await Promise.all([
    Promise.all(list.map((p) => loader.loadAsync(p.model))),
    Promise.all(['idle', 'walk'].filter((k) => clipUrls[k]).map(async (k) => [k, await loader.loadAsync(clipUrls[k])])),
  ]);
  const kinds = models.map((raw, i) => {
    let body = null;
    raw.traverse((o) => { if (o.isSkinnedMesh) { o.frustumCulled = false; if (o.name === list[i].body) body = o; } });
    if (!body) throw new Error(`peasant ${i}: no ${list[i].body} in the file`);
    oneSkeleton(raw, body);
    // the mantle is a single layer of cloth and a hitched-up skirt shows its inside
    const cloth = [];
    raw.traverse((o) => { if (/Palla|Tunic/.test(o.name)) cloth.push(o); });
    const dyed = Object.fromEntries(cloth.map((o) => {
      const base = [o.material].flat()[0];
      base.side = THREE.DoubleSide;
      return [o.name, DYES.map((c) => { const m = base.clone(); m.color.multiply(new THREE.Color(...c)); return m; })];
    }));
    body.geometry.computeBoundingBox();
    const top = raw.getObjectsByProperty('isSkinnedMesh', true).reduce((y, m) => { m.geometry.computeBoundingBox(); return Math.max(y, m.geometry.boundingBox.max.y); }, -Infinity);
    const scale = list[i].heightM / (top - body.geometry.boundingBox.min.y);
    raw.scale.setScalar(scale);
    const hipY = hipsOf(raw).position.y;
    const clips = Object.fromEntries(clipFiles.filter(([, f]) => f.animations?.[0]).map(([k, f]) => {
      const rigHipY = hipsOf(f)?.position.y ?? 0;
      return [k, inPlace(f.animations[0], scale, rigHipY > 0 ? hipY / rigHipY : 1)];
    }));
    return { raw, clips, dyed };
  });
  const r = rng(seed);
  let last = -1;
  return {
    spawn() {
      let kind = Math.floor(r() * kinds.length);
      if (kind === last) kind = (kind + 1) % kinds.length;   // no twins side by side
      last = kind;
      const size = 0.97 + 0.06 * r();
      const object = new THREE.Group();
      object.name = 'peasant';
      const copy = cloneSkinned(kinds[kind].raw);
      const dye = Math.floor(r() * DYES.length);
      copy.traverse((o) => { const d = kinds[kind].dyed[o.name]; if (d) o.material = d[dye]; });
      object.add(copy);
      object.scale.setScalar(size);
      const gait = createGait(hipsOf(copy), kinds[kind].clips, { phase: r(), pace: 0.88 + 0.24 * r() });
      return {
        object, kind,
        update: (dt, speed) => gait.update(dt, speed / size),
        dispose() { gait.dispose(); object.removeFromParent(); object.traverse((o) => { if (o.isSkinnedMesh) o.skeleton.dispose(); }); },
      };
    },
    dispose() {
      for (const { dyed } of kinds) for (const m of Object.values(dyed).flat()) m.dispose();
      for (const { raw } of kinds) raw.traverse((o) => { o.geometry?.dispose?.(); for (const m of [o.material].flat()) { m?.map?.dispose?.(); m?.dispose?.(); } });
    },
  };
}
