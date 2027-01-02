import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { TREE_CROWN, TREE_CROWN_LIGHT, TREE_CROWN_DARK, TREE_TRUNK } from './palette.js';

// The Roman kit (public/timemap/assets/kit/kit-roman.glb): free models made low poly in Blender, one file,
// meshes named <piece>_LOD0 | _LOD1 | _LOD2, in metres, standing on the origin, carrying their own colours.
// Here each becomes a geometry the wash material can draw as an instanced piece. Makers and licences are
// in credits.json beside the file; creditLine() turns them into the line the map's (i) shows.

/**
 * A kit mesh as a wash geometry: positions in metres, colours as three floats, normals, and the
 * attributes the wash reads (height, mat, ruv).
 * @param {THREE.Mesh} mesh
 */
export function washGeometry(mesh) {
  const src = mesh.geometry;
  const g = new THREE.BufferGeometry();
  const pos = src.attributes.position.clone();
  mesh.updateMatrixWorld(true);
  pos.applyMatrix4(mesh.matrixWorld);
  g.setAttribute('position', pos);
  if (src.index) g.setIndex(src.index.clone());
  const n = pos.count, c = src.attributes.color;
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    col[i * 3] = c ? c.getX(i) : 1; col[i * 3 + 1] = c ? c.getY(i) : 1; col[i * 3 + 2] = c ? c.getZ(i) : 1;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  g.setAttribute('height', new THREE.BufferAttribute(new Float32Array(n).fill(10), 1));   // no pooling on a piece
  g.setAttribute('mat', new THREE.BufferAttribute(new Float32Array(n), 1));
  g.setAttribute('ruv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  g.computeBoundingBox();
  g.userData.triangles = (src.index ? src.index.count : n) / 3;
  g.userData.height = g.boundingBox.max.y;
  return g;
}

/**
 * The kit's trees carry the darker greens of an older palette. Repaint them in the look's own: the crown
 * from deep olive underneath to light olive on top, the trunk in warm bark. Which vertex is leaf and which
 * is wood is read from the colour it came with (green over red).
 * @param {THREE.BufferGeometry} g a wash geometry of a tree
 */
export function repaintTree(g) {
  const pos = g.attributes.position, col = g.attributes.color;
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < pos.count; i++) if (col.getY(i) > col.getX(i)) { lo = Math.min(lo, pos.getY(i)); hi = Math.max(hi, pos.getY(i)); }
  const dark = new THREE.Color(TREE_CROWN_DARK), mid = new THREE.Color(TREE_CROWN[0]), light = new THREE.Color(TREE_CROWN_LIGHT), trunk = new THREE.Color(TREE_TRUNK);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    if (col.getY(i) > col.getX(i)) {
      const t = (pos.getY(i) - lo) / Math.max(1e-6, hi - lo);
      if (t < 0.5) c.copy(dark).lerp(mid, t * 2); else c.copy(mid).lerp(light, (t - 0.5) * 2);
    } else c.copy(trunk);
    col.setXYZ(i, c.r, c.g, c.b);
  }
  col.needsUpdate = true;
  return g;
}

/**
 * Fetch the kit. The holder is handed to the scene at once; `ready` turns true when the file is in.
 * @param {string} url
 * @param {() => void} [onReady]
 * @returns {{ready: boolean, failed: boolean, get(name: string, lod?: number): THREE.BufferGeometry|null}}
 */
export function loadKit(url, onReady) {
  const pieces = new Map();
  const kit = {
    ready: false,
    failed: false,
    /** The geometry of a piece at a level of detail (0 near, 2 far), or the nearest level there is. */
    get(name, lod = 1) {
      for (const l of [lod, 1, 2, 0]) if (pieces.has(`${name}_LOD${l}`)) return pieces.get(`${name}_LOD${l}`);
      return null;
    },
  };
  new GLTFLoader().load(url, (gltf) => {
    gltf.scene.traverse((o) => {
      if (!o.isMesh) return;
      const g = washGeometry(o);
      pieces.set(o.name, /^(pine|cypress)_/.test(o.name) ? repaintTree(g) : g);
    });
    kit.ready = true;
    onReady?.();
  }, undefined, () => { kit.failed = true; console.warn('[city kit] failed to load', url); });
  return kit;
}

/**
 * The attribution line for the pieces in use, from the kit's credits.json.
 * @param {object} credits the parsed file @param {string[]} used piece names
 */
export function creditLine(credits, used) {
  const parts = [];
  for (const file of Object.values(credits ?? {})) {
    for (const name of used) {
      const c = file?.[name];
      if (c?.author) parts.push(`${name}: ${c.author} (${String(c.license || '').replace(/-(\d)/, ' $1').replace('CC-BY', 'CC BY')})`);
    }
  }
  return parts.length ? `Kit models, made low poly: ${parts.join(', ')}` : '';
}
