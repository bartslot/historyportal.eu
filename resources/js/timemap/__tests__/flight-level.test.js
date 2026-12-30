import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// map-landmarks.js holdLevel sets the height of the ground a flight goes to before MapLibre lifts the camera out of the hills.
// With the wrong height the view tipped down at an empty road for a second (Mac, check 63). It leans on a private method.
describe('the height a flight is held at', () => {
  it('MapLibre still lifts the camera with the method holdLevel wraps', () => {
    const src = readFileSync(resolve(process.cwd(), 'node_modules/maplibre-gl/src/ui/camera.ts'), 'utf8');
    expect(src).toMatch(/_raiseCameraByPitchAndZoom\(tr: ITransform\): ITransform \{/);
    expect(src).toMatch(/_keepCameraAboveTerrain\(tr: ITransform\)[\s\S]{0,400}return this\._raiseCameraByPitchAndZoom\(tr\)/);
  });
});

// MapLibre 6 took map.transform away. map-landmarks.js asked it for the eye's distance and silently got that of a 36.87 degree lens:
// with the wide lens of most start views the detailed houses stood round a spot behind the camera.
it('the eye of the near ring comes from the camera MapLibre 6 has', () => {
  const src = readFileSync(resolve(process.cwd(), 'resources/js/timemap/map-landmarks.js'), 'utf8').replace(/\/\/.*$/gm, '');
  expect(src).not.toMatch(/\bmap\??\.transform\b/);
  expect(src).toMatch(/mapTransform\(map\)\?\.cameraToCenterDistance/);
});
