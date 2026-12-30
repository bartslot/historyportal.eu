import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { hillTile } from '../../../map-detail-coast.js';

const asked = [];
const from = (data) => ({ tilev4: async (params) => { asked.push(params.url); return { data }; } });
const url = 'hills://http://x/map-cities/cordoba/terrain.pmtiles/14/7972/6326';

describe('the slopes beyond a town (check 58: missing in one visit out of four)', () => {
  it('says "not found" for a tile that is not in the file, so that MapLibre looks for the coarser one', async () => {
    await expect(hillTile(from(null))({ url, type: 'image' }, new AbortController())).rejects.toMatchObject({ status: 404 });
    expect(asked.pop()).toBe(url.replace('hills:', 'pmtiles:'));
  });

  it('hands on a tile that is there', async () => {
    const data = new Uint8Array([1, 2]);
    expect((await hillTile(from(data))({ url, type: 'image' }, new AbortController())).data).toBe(data);
  });

  it('finds coarse tiles from zoom 6 in the file of every town', () => {
    for (const town of readdirSync('public/map-cities')) {
      const file = `public/map-cities/${town}/terrain.pmtiles`;
      if (existsSync(file)) expect([town, readFileSync(file)[100]]).toEqual([town, 6]);
    }
  });
});
