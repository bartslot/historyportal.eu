// Turned back halfway a flight, a town is laid while the other one is still there. Its washes come later, when the other's hillshade is gone (Mac check 45).
import { describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { addStreetGround } from '../ground-style.js';

const plan = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public/map-cities/hormuz/plan.json'), 'utf8'));

describe('the ground of a town flown back to', () => {
  it('gets its washes when the shade it lay under has gone', async () => {
    vi.stubGlobal('document', globalThis.document ?? {});
    const layers = [{ id: 'sky' }, { id: 'city-dem-other-shade', type: 'hillshade' }], sources = new Set(), images = new Set();
    const map = {
      getStyle: () => ({ layers: [...layers] }), getLayer: (id) => layers.find((l) => l.id === id),
      addLayer: (l, before) => {
        const i = before ? layers.findIndex((q) => q.id === before) : layers.length;
        if (i < 0) throw new Error(`Cannot add layer "${l.id}" before non-existing layer "${before}"`);
        layers.splice(i, 0, l);
      },
      removeLayer: (id) => layers.splice(layers.findIndex((l) => l.id === id), 1), getSource: (id) => sources.has(id), addSource: (id) => sources.add(id), removeSource: (id) => sources.delete(id),
      hasImage: (id) => images.has(id), addImage: (id) => images.add(id), on() {}, off() {},
      getCenter: () => ({ lng: 0, lat: 0 }), getZoom: () => 16, getPitch: () => 0, getCanvas: () => ({ clientWidth: 1600, clientHeight: 900 }),
    };
    let painted;
    const work = (what) => (what === 'washes' ? new Promise((r) => { painted = r; }) : new Promise(() => {}));
    const remove = addStreetGround(map, plan, undefined, { city: 'hormuz', work });
    expect(painted).toBeTypeOf('function');
    map.removeLayer('city-dem-other-shade');
    const wash = { url: 'data:,', corners: [[0, 1], [1, 1], [1, 0], [0, 0]] };
    painted([wash, wash]);
    for (let i = 0; i < 50 && !map.getLayer('m0-hormuz-roofwash-fill'); i++) await new Promise((r) => setTimeout(r, 10));
    expect(map.getLayer('m0-hormuz-paper-fill')).toBeTruthy();
    expect(map.getLayer('m0-hormuz-roofwash-fill')).toBeTruthy();
    remove();
    vi.unstubAllGlobals();
  });
});
