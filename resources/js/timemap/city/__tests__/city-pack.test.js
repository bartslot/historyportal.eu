import { describe, expect, it, vi } from 'vitest';

vi.stubGlobal('location', { origin: 'http://test', search: '' });
const { addCityPack, addShipCredit, ARRIVE_ZOOM, citiesToKeep, cityIsNear, cityIds, removeCityPack, tintRound, turnWaves } = await import('../city-pack.js');
const { CITIES } = await import('../../map-landmarks.js');

const city = (id) => CITIES.find((c) => c.id === id);
const over = (id, zoom) => ({ lng: (city(id).bbox[0] + city(id).bbox[2]) / 2, lat: (city(id).bbox[1] + city(id).bbox[3]) / 2, zoom, px: 1280 });
const always = () => true;

/** A map that only keeps the books: removing a source a layer still reads is an error, as in MapLibre. */
const fakeMap = () => {
  const layers = new Map(), sources = new Map(), images = new Set(['city-paved', 'city-waves', 'city-waves-up']);
  return {
    layers, sources,
    getLayer: (id) => layers.get(id), addLayer: (l) => { if (!sources.has(l.source)) throw new Error(`no source ${l.source}`); layers.set(l.id, l); }, removeLayer: (id) => layers.delete(id),
    getSource: (id) => sources.get(id), addSource: (id, s) => { sources.set(id, s); },
    removeSource: (id) => { for (const l of layers.values()) if (l.source === id) throw new Error(`${id} in use by ${l.id}`); sources.delete(id); },
    hasImage: (id) => images.has(id), addImage: (id) => images.add(id),
  };
};

describe('only the town the class is near has its ground on the map', () => {
  it('in a street of one town no other town is there', () => {
    for (const c of CITIES) for (const zoom of [11, 14, 18]) expect(citiesToKeep(CITIES, CITIES.map((x) => x.id), over(c.id, zoom), always)).toEqual([c.id]);
  });
  it('comes on before its first layer shows, and not from far out', () => {
    expect(ARRIVE_ZOOM).toBeLessThan(9);
    expect(cityIsNear(city('rome'), over('rome', ARRIVE_ZOOM))).toBe(true);
    expect(citiesToKeep(CITIES, [], over('rome', 6), always)).toEqual([]);
  });
  it('stays when the class zooms out, and goes for the next town', () => {
    expect(citiesToKeep(CITIES, ['rome'], over('rome', 4), always)).toEqual(['rome']);
    expect(citiesToKeep(CITIES, ['rome'], over('venice', 12), always)).toEqual(['venice']);
  });
  it('is there before a flight sets off, and goes when its years are over', () => {
    expect(citiesToKeep(CITIES, [], over('rome', 4), always, 'venice')).toEqual(['venice']);
    expect(citiesToKeep(CITIES, ['venice'], over('venice', 14), (c) => c.id !== 'venice')).toEqual([]);
  });
  it('leaves nothing behind', () => {
    for (const c of CITIES) {
      const map = fakeMap();
      addCityPack(map, c);
      if (c.ships?.length) addShipCredit(map, c, 'Ship by someone');
      expect(map.layers.size).toBeGreaterThan(3);
      removeCityPack(map, c);
      expect([...map.layers.keys(), ...map.sources.keys()]).toEqual([]);
    }
  });
});

it("the open sea's waves lie level again after a turn, and do not waver at the diagonal", () => {
  vi.useFakeTimers();
  let fresh = 0;
  const map = fakeMap(), c = city('constantinople'), { water } = cityIds(c), set = [];
  map.setPaintProperty = (id, k, v) => { set.push(id); map.layers.get(id).paint = { ...map.layers.get(id).paint, [k]: v }; };
  map.terrain = { tileManager: { releaseAllRTT: () => { fresh++; } } };
  addCityPack(map, c);
  const shown = () => ['waves', 'waves-up'].filter((k) => map.layers.get(`${water}-${k}`).paint['fill-opacity'].at(-1) === 1);
  expect(shown()).toEqual(['waves-up']);      // first seen looking east
  turnWaves(map, c, 180);
  expect(shown()).toEqual([]);                // half way
  vi.runAllTimers();
  expect(shown()).toEqual(['waves']);
  expect(fresh).toBe(4);                      // the ground's pictures made anew at each step
  set.length = 0;
  turnWaves(map, c, 134); turnWaves(map, c, 138);
  expect(set).toEqual([]);
  turnWaves(map, c, 100);
  vi.runAllTimers();
  expect(shown()).toEqual(['waves-up']);
  vi.useRealTimers();
});

it("the map's own sea takes the colour of the town in view, whatever town leaves, and gets its own back", () => {
  const map = fakeMap(), sea = { id: 'detail-sea', source: 'w', paint: { 'fill-color': '#6babbc' } };
  map.sources.set('w', {}); map.addLayer(sea);
  map.getPaintProperty = (id, k) => map.layers.get(id).paint[k];
  map.setPaintProperty = (id, k, v) => { map.layers.get(id).paint = { ...map.layers.get(id).paint, [k]: v }; };
  const colour = () => map.layers.get('detail-sea').paint['fill-color'];
  addCityPack(map, city('venice')); addCityPack(map, city('florence'));
  tintRound(map, city('florence')); tintRound(map, city('venice'));
  removeCityPack(map, city('florence'));
  expect(colour().at(-1)).toBe('#8cc0b8');
  expect(colour()[4]).toBe('#6babbc');       // its own further out, not Florence's
  tintRound(map, null);
  expect(colour()).toBe('#6babbc');
});
