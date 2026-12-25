import * as THREE from 'three';

// A Mac makes a big shader ready only when something is first drawn with it, whatever the browser says about it being linked: the
// town's first picture stopped the flight for up to half a second. So what has joined the scene is drawn once while the map stands
// still, before the flight, into a single pixel in the corner: the graphics chip makes everything ready, and nobody sees it.

/**
 * One thing at a time, the next only when the graphics chip has done the last: one a frame piles up there into one long stop.
 * @param {WebGL2RenderingContext} gl
 * @returns {{free: () => boolean, set: () => void}} free: the last is done
 */
export function chipGate(gl) {
  let sync = null;
  return {
    free() {
      if (!sync) return true;
      const s = gl.clientWaitSync(sync, 0, 0);
      if (s === gl.TIMEOUT_EXPIRED) return false;
      gl.deleteSync(sync); sync = null;
      return true;
    },
    set() { if (gl.fenceSync) { sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); } },
  };
}

/**
 * @param {THREE.WebGLRenderer} renderer @param {THREE.Scene} scene
 * @returns {(roots: THREE.Object3D[], most?: number) => number} draws what of these was not drawn before, at the most so many
 *   at once (all 45 things of a town in one go held the map for a second); how many things that were
 */
export function rehearsal(renderer, scene) {
  const known = new WeakSet(), camera = new THREE.Camera(), was = new THREE.Vector4();
  return (roots, most = Infinity) => {
    const fresh = [], put = [];
    const waits = (o) => o.userData.linked === false;   // its shaders are not linked yet: drawn now, that link would stop the map
    const look = (o) => {
      if (waits(o)) return;
      if (o.geometry && o.material && !known.has(o)) fresh.push(o);
      o.children.forEach(look);
    };
    roots.forEach(look);
    if (!fresh.length) return 0;
    fresh.splice(most);
    // one of what has none yet (a crowd before anyone is in sight): nothing to see, but its shader is made
    const none = fresh.filter((o) => o.count === 0), nobody = fresh.filter((o) => o.geometry.isInstancedBufferGeometry && o.geometry.instanceCount === 0);
    const drawn = new Set();
    for (const o of fresh) for (let p = o; p && p !== scene; p = p.parent) drawn.add(p);
    const show = (o) => {
      put.push([o, o.visible, o.frustumCulled]);
      if (o.isLight) return;            // three makes another program for a scene with another number of lights: they stay as they are
      o.visible = drawn.has(o);
      o.frustumCulled = false;
      if (o.visible) o.children.forEach(show);
    };
    scene.children.forEach(show);
    // a mesh that hides under a parent already drawn stays out of it
    const once = new Set(fresh);
    scene.traverseVisible((o) => { if (o.geometry && !once.has(o)) o.layers.disable(0); });
    for (const o of none) o.count = 1;
    for (const o of nobody) o.geometry.instanceCount = 1;
    renderer.getViewport(was);
    renderer.setViewport(0, 0, 1, 1);
    try { renderer.render(scene, camera); } finally {
      renderer.setViewport(was);
      for (const o of none) o.count = 0;
      for (const o of nobody) o.geometry.instanceCount = 0;
      scene.traverse((o) => { if (o.geometry && !once.has(o)) o.layers.enable(0); });
      for (const [o, visible, culled] of put) { o.visible = visible; o.frustumCulled = culled; }
    }
    fresh.forEach((o) => known.add(o));
    return fresh.length;
  };
}

/**
 * What in the scene still waits for its shaders. Once it was told by the number of things in the scene: the primer's own turn then
 * counted a town that had joined in the same frame as seen to, and the town was never shown (Mac, check 23: 10 of 25 flights to
 * Babylon after a click 2.5 s after opening). Now each thing is remembered by itself.
 * @param {THREE.Scene} scene
 * @returns {{due: (only?: THREE.Object3D) => THREE.Object3D[]|null}} due: the things that wait (userData.linked false) and were not
 *   given out before, or an empty list when something else joined or left; null when nothing changed. With `only`, for that one alone.
 */
export function linkList(scene) {
  const asked = new WeakSet();
  let count = -1;
  return {
    due(only) {
      const fresh = (only ? [only] : scene.children).filter((n) => n.userData.linked === false && !asked.has(n));
      const other = !only && count !== scene.children.length;
      if (!fresh.length && !other) return null;
      if (!only) count = scene.children.length;
      fresh.forEach((n) => asked.add(n));
      return fresh;
    },
  };
}
