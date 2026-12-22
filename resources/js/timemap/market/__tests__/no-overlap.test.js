// Bart 12-22: no buildings inside each other. The market's own layout (not a copy) against the city's shared rule
// (city/no-overlap.js): every stall stands clear of the plan's houses, halls, landmarks and the Colosseum.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cityIndex, amphitheatreFootprint, assertNoOverlap } from '../../city/no-overlap.js';
import layout from '../market-layout.json';
import catalogue from '../../landmarks.json';

const here = path.dirname(fileURLToPath(import.meta.url));
const plan = JSON.parse(fs.readFileSync(path.join(here, '../../../../../public/map-cities/rome/plan.json'), 'utf8'));

describe('market stalls and the city', () => {
  it('no stall stands in a building', () => {
    const colosseum = (catalogue.landmarks ?? catalogue).find((l) => l.id === 'colosseum');
    const index = cityIndex(plan, { monuments: [{ id: 'colosseum', ring: amphitheatreFootprint(colosseum) }] });
    const stalls = layout.stalls.map((s) => ({ id: s.id, footprint: s.footprint }));
    expect(assertNoOverlap(stalls, index, { origin: layout.origin })).toEqual([]);
  });
});
