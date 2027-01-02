// The Via Appia's named tombs are drawn in what they were faced in by AD 210 (plan.json `face`, `frieze`;
// scripts/city/rome_lanciani_trace.py): Caecilia Metella's drum in travertine under a marble frieze, never in brick.
import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import fs from 'node:fs';
import { buildTombs } from '../tombs.js';
import { STONE, BRICK } from '../palette.js';

const plan = JSON.parse(fs.readFileSync('public/map-cities/rome/plan.json', 'utf8'));
const colours = (tomb) => {
  const g = buildTombs([tomb], plan.origin, () => 50, 50);
  g.userData.buildAll();
  const out = new Set();
  g.traverse((o) => {
    const c = o.isMesh && o.geometry.getAttribute('color');
    if (c) for (let i = 0; i < c.count; i++) out.add(new THREE.Color(c.getX(i), c.getY(i), c.getZ(i)).getHexString());
  });
  return out;
};
const near = (set, hex, tol = 0.02) => {
  const want = new THREE.Color(hex);
  return [...set].some((h) => { const c = new THREE.Color(`#${h}`); return Math.abs(c.r - want.r) + Math.abs(c.g - want.g) + Math.abs(c.b - want.b) < tol; });
};

describe('the named tombs in their own facing', () => {
  const byName = (n) => plan.tombs.find((t) => t.name === n);
  it('Caecilia Metella: travertine, no brick', () => {
    const t = byName('Tomb of Caecilia Metella');
    expect(t.face).toBe('travertine');
    expect(t.frieze).toBe('marble');
    const c = colours(t);
    expect(near(c, STONE)).toBe(true);
    expect(near(c, BRICK, 0.12)).toBe(false);
  });
  it('the brick tombs of the fifth mile stay brick', () => {
    expect(near(colours(byName('Brick tomb I')), BRICK, 0.12)).toBe(true);
  });
  it('every named facing is one tombs.js knows', () => {
    for (const t of plan.tombs) for (const k of ['face', 'frieze']) if (t[k]) expect(['travertine', 'marble', 'brick', 'peperino', 'tufa', 'plaster']).toContain(t[k]);
  });
});
