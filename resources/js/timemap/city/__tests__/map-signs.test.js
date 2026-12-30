import { describe, expect, it, vi } from 'vitest';
import { endSigns, fadedOut, groundInOne, SIGNS_FROM, SIGNS_TO } from '../map-signs.js';

describe('the chart\'s signs end on the way down into a town', () => {
  it('fade out from what they were', () => {
    expect(fadedOut(0.6)).toEqual(['interpolate', ['linear'], ['zoom'], SIGNS_FROM, 0.6, SIGNS_TO, 0]);
    expect(fadedOut(['interpolate', ['linear'], ['zoom'], 4, 0, 5, 0.8])).toEqual(['interpolate', ['linear'], ['zoom'], 4, 0, 5, 0.8, SIGNS_FROM, 0.8, SIGNS_TO, 0]);
    expect(fadedOut(['get', 'o'])).toBeNull();
  });
  it('once each, and only those that are there', () => {
    const layers = { 'chart-ridges': { minzoom: 4, maxzoom: undefined } };
    const map = {
      getLayer: (id) => layers[id], getPaintProperty: () => 1, setPaintProperty: vi.fn(),
      setLayerZoomRange: vi.fn((id, min, max) => { layers[id].maxzoom = max; }),
    };
    endSigns(map); endSigns(map);
    expect(map.setLayerZoomRange.mock.calls).toEqual([['chart-ridges', 4, SIGNS_TO]]);
    expect(map.setPaintProperty).toHaveBeenCalledTimes(1);
  });
});

describe('the ground is painted in one go while the hills are on', () => {
  const mapOf = (types) => {
    let order = Object.keys(types);
    return {
      types, order: () => order,
      getLayersOrder: () => [...order], getLayer: (id) => (order.includes(id) ? { id, type: types[id] } : undefined),
      moveLayer: vi.fn((id, before) => { order = order.filter((o) => o !== id); order.splice(before ? order.indexOf(before) : order.length, 0, id); }),
      add: (id, type, before) => { types[id] = type; order.splice(order.indexOf(before), 0, id); },
    };
  };
  it('takes what lies between above the last flat layer, and puts it back', () => {
    const map = mapOf({ bg: 'background', tufts: 'symbol', ink: 'custom', coast: 'line', peaks: 'symbol', route: 'line', labels: 'symbol' }), was = map.order();
    const ground = groundInOne(map);
    ground.gather();
    expect(map.order()).toEqual(['bg', 'coast', 'route', 'tufts', 'ink', 'peaks', 'labels']);
    ground.gather();
    expect(map.moveLayer).toHaveBeenCalledTimes(3);
    map.add('town', 'fill', 'labels');          // a town's ground comes in over them
    ground.gather();
    expect(map.order()).toEqual(['bg', 'coast', 'route', 'town', 'tufts', 'ink', 'peaks', 'labels']);
    ground.back();
    expect(map.order().filter((id) => id !== 'town')).toEqual(was);
  });
  it('works where the last layer is flat', () => {
    const map = mapOf({ bg: 'background', tufts: 'symbol', coast: 'line' });
    groundInOne(map).gather();
    expect(map.order()).toEqual(['bg', 'coast', 'tufts']);
  });
});
