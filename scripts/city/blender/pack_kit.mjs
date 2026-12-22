// Put the pieces import_piece.py made into one file, and check them.
//   node scripts/city/blender/pack_kit.mjs OUT_DIR kit.glb piece...     (needs @gltf-transform/core, /extensions, /functions 4)
import { Document, NodeIO } from '@gltf-transform/core';
import { dedup, mergeDocuments, prune, unpartition } from '@gltf-transform/functions';
import { readFileSync } from 'node:fs';

const [dir, out, ...pieces] = process.argv.slice(2);
const io = new NodeIO();
const kit = new Document();
const scene = kit.createScene('kit');
for (const piece of pieces) mergeDocuments(kit, await io.read(`${dir}/${piece}.glb`));
for (const s of kit.getRoot().listScenes()) if (s !== scene) { s.listChildren().forEach((n) => scene.addChild(n)); s.dispose(); }
kit.getRoot().setDefaultScene(scene);
await kit.transform(unpartition(), dedup({ propertyTypes: ['Accessor'] }), prune({ keepAttributes: true }));

const names = new Set();
for (const node of scene.listChildren()) {
  const [prim] = node.getMesh().listPrimitives();
  const p = prim.getAttribute('POSITION'), index = prim.getIndices(), name = node.getName();
  node.getMesh().setName(name);
  // volume from signed tetrahedra: negative means the piece is inside out and would vanish with back faces off
  let volume = 0, low = Infinity; const a = [], b = [], c = [];
  for (let i = 0; i < index.getCount(); i += 3) {
    p.getElement(index.getScalar(i), a); p.getElement(index.getScalar(i + 1), b); p.getElement(index.getScalar(i + 2), c);
    volume += (a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6;
    low = Math.min(low, a[1], b[1], c[1]);
  }
  const height = p.getMax([])[1] - low;
  const faults = [volume <= 0 && 'inside out', Math.abs(low) > 0.03 * height && `foot at ${low.toFixed(3)} m`, !prim.getAttribute('COLOR_0') && 'no colour', names.has(name) && 'name twice'].filter(Boolean);
  names.add(name);
  console.log(name.padEnd(14), String(index.getCount() / 3).padStart(5), 'triangles', height.toFixed(2), 'm', faults.join(', ') || 'ok');
  if (faults.length) process.exitCode = 1;
}
if (names.size !== pieces.length * 3) throw new Error(`expected ${pieces.length * 3} meshes, got ${names.size}`);
await io.write(out, kit);
console.log(out, readFileSync(out).length, 'bytes');
