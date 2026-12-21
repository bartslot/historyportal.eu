// Arissa on the market (plan section 6): the rigged FBX, weapons hidden, one authoritative pose for her
// four skinned meshes, Mixamo clips played in place (navigation owns where she is). The FBX and clips
// are never in git or public/: the preview serves a local copy (scripts/rome-market/stage-arissa.mjs).
import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';

export const ARISSA_HEIGHT_M = 1.77;
const HIPS = 'mixamorig:Hips';

/** Mixamo exports name bones mixamorig:, mixamorig1:, mixamorig2: ... Arissa's are mixamorig:. */
export const canonicalBone = (name) => name.replace(/^mixamorig\d*:/, 'mixamorig:');

/**
 * A clip ready for Arissa: bone prefixes made hers, the hips' ground travel taken out (the simulation moves
 * her), and its stride length kept in userData.strideSpeed (m/s at her size) so the walk can match the feet.
 * @param {THREE.AnimationClip} clip
 * @param {number} unitsToMetres her scale (raw FBX units to metres)
 */
export function inPlace(clip, unitsToMetres = 1) {
  const tracks = clip.tracks.map((t) => {
    const [node, prop] = [t.name.slice(0, t.name.lastIndexOf('.')), t.name.slice(t.name.lastIndexOf('.') + 1)];
    const name = `${canonicalBone(node)}.${prop}`;
    const out = t.clone();
    out.name = name;
    return out;
  });
  let strideSpeed = 0;
  const hips = tracks.find((t) => t.name === `${HIPS}.position`);
  if (hips && hips.times.length > 1) {
    const v = hips.values, n = hips.times.length;
    const dx = v[3 * (n - 1)] - v[0], dz = v[3 * (n - 1) + 2] - v[2];
    strideSpeed = (Math.hypot(dx, dz) * unitsToMetres) / (hips.times[n - 1] - hips.times[0] || 1);
    // keep the bob (y) and the sway round the mean; take out the travel along the clip
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1);
      v[3 * i] -= v[0] + dx * f;
      v[3 * i + 2] -= v[2] + dz * f;
    }
  }
  const out = new THREE.AnimationClip(clip.name, clip.duration, tracks);
  out.userData = { strideSpeed };
  return out;
}

/**
 * @param {{model:string, clips:Record<string,string>}} urls the FBX and named clip files (idle, walk, ...)
 * @returns {Promise<{object:THREE.Group, play(name:string, fade?:number):void, update(dt:number, speed?:number):void, has(name:string):boolean, dispose():void}>}
 */
export async function loadArissa(urls, loader = new FBXLoader()) {
  const raw = await loader.loadAsync(urls.model);
  const skinned = [];
  raw.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    if (/weapon/i.test(o.name)) { o.visible = false; return; }   // no swords at the fruit stall
    o.frustumCulled = false;
    skinned.push(o);
  });
  const body = skinned.find((m) => /body/i.test(m.name)) ?? skinned[0];
  if (!body) throw new Error('Arissa: no skinned body in the file');
  // her bind height in raw units: 176.58 in the preflight (centimetres)
  body.geometry.computeBoundingBox();
  const units = body.geometry.boundingBox.max.y - body.geometry.boundingBox.min.y;
  const scale = ARISSA_HEIGHT_M / units;
  const object = new THREE.Group();
  object.name = 'arissa';
  raw.scale.setScalar(scale);
  object.add(raw);

  // One pose: the mixer drives the body's bones, the skirt's and cloak's own skeletons copy them by name
  // (same 73 bones, same order and inverse binds, checked by the preflight).
  const others = skinned.filter((m) => m !== body).map((m) => {
    const byName = new Map(body.skeleton.bones.map((b) => [b.name, b]));
    return m.skeleton.bones.map((b) => [b, byName.get(b.name)]).filter(([b, src]) => src && src !== b);
  });
  // the mixer's root is the body's own hips, so a bone name finds that skeleton and not one of the other three
  const mixer = new THREE.AnimationMixer(body.skeleton.bones.find((b) => canonicalBone(b.name) === HIPS) ?? body.skeleton.bones[0]);
  const actions = new Map();
  for (const [name, url] of Object.entries(urls.clips ?? {})) {
    const f = await loader.loadAsync(url);
    const clip = f.animations?.[0];
    if (!clip) continue;
    actions.set(name, { action: mixer.clipAction(inPlace(clip, scale)), clip });
  }
  for (const [, { action }] of actions) action.enabled = true;
  let current = null;
  const play = (name, fade = 0.3) => {
    const next = actions.get(name)?.action;
    if (!next || next === current) return;
    next.reset().play();
    if (current) current.crossFadeTo(next, fade, false);
    current = next;
  };
  play(actions.has('idle') ? 'idle' : [...actions.keys()][0]);
  return {
    object,
    has: (name) => actions.has(name),
    play,
    /** advance the clip; a walk plays at the speed the simulation moves her, so the feet keep up */
    update(dt, speed = 0) {
      const walk = actions.get('walk');
      if (walk) {
        if (speed > 0.15) { play('walk'); walk.action.timeScale = walk.action.getClip().userData.strideSpeed ? speed / walk.action.getClip().userData.strideSpeed : 1; } else play('idle');
      }
      mixer.update(dt);
      for (const pairs of others) for (const [b, src] of pairs) { b.position.copy(src.position); b.quaternion.copy(src.quaternion); b.scale.copy(src.scale); }
    },
    dispose() {
      mixer.stopAllAction();
      raw.traverse((o) => { o.geometry?.dispose?.(); for (const m of [o.material].flat()) { m?.map?.dispose?.(); m?.dispose?.(); } });
    },
  };
}
