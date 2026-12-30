import { describe, expect, it, vi } from 'vitest';
import { endSigns, fadedOut, SIGNS_FROM, SIGNS_TO } from '../map-signs.js';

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
