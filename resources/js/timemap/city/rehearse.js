import * as THREE from 'three';

// A Mac makes a big shader ready only when something is first drawn with it, whatever the browser says about it being linked: the
// town's first picture stopped the flight for up to half a second. So what has joined the scene is drawn once while the map stands
// still, before the flight, into a single pixel in the corner: the graphics chip makes everything ready, and nobody sees it.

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
      if (o.geometry && o.material && o.count !== 0 && !known.has(o)) fresh.push(o);
      o.children.forEach(look);
    };
    roots.forEach(look);
    if (!fresh.length) return 0;
    fresh.splice(most);
    const drawn = new Set();
    for (const o of fresh) for (let p = o; p && p !== scene; p = p.parent) drawn.add(p);
    const show = (o) => {
      put.push([o, o.visible, o.frustumCulled]);
      o.visible = drawn.has(o);
      o.frustumCulled = false;
      if (o.visible) o.children.forEach(show);
    };
    scene.children.forEach(show);
    // a mesh that hides under a parent already drawn stays out of it
    const once = new Set(fresh);
    scene.traverseVisible((o) => { if (o.geometry && !once.has(o)) o.layers.disable(0); });
    renderer.getViewport(was);
    renderer.setViewport(0, 0, 1, 1);
    try { renderer.render(scene, camera); } finally {
      renderer.setViewport(was);
      scene.traverse((o) => { if (o.geometry && !once.has(o)) o.layers.enable(0); });
      for (const [o, visible, culled] of put) { o.visible = visible; o.frustumCulled = culled; }
    }
    fresh.forEach((o) => known.add(o));
    return fresh.length;
  };
}
