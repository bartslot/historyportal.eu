/**
 * On a computer's first visit the picture stopped for about a second at zoom 10: as the hills switch on, MapLibre makes every
 * shader of the visible layers again, for a map with terrain, all in that one frame. So the hills are switched on once while
 * the map stands still before the flight, flat (one tile, sea level all over), and off again: nothing moves, and the shaders are there.
 */
const FLAT = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAEACAIAAADTED8xAAAB+0lEQVR42u3TQQkAAAjAwEU3un8reHAJBmsK3pIAA4ABwABgADAAGAAMAAYAA4ABwABgADAAGAAMAAYAA4ABwABgADAAGAAMAAYAA4ABwABgADAAGAAMAAYAA4ABwABgADAAGAAMAAYAA4ABwABgADAAGAAMAAYAA4ABwAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgAJMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAyAASTAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAGAAOAAcAAYAAwABgADAAGAAOAAcAAYAAwABgADAAGAAOAAcAAYAAwABgADAAGAAOAAcAAYAAwABgADAAGAAOAAcAAYAAwABgADAAGAAOAAcAAYAAwABgADADHAnGpB4FDLHHvAAAAAElFTkSuQmCC';
const SOURCE = 'warm-hills', MOST_MS = 4000;

/**
 * @param {maplibregl.Map} map
 * @param {() => boolean} free whether the map's own hills are off: only then are the flat ones used
 * @param {() => void} [done] called once, when the map has them behind it (or did without)
 * @returns {{off: () => void, soon: () => Promise<void>|null}} soon: do it now, for a flight that is about to leave before the map came
 *   to rest; null when there is nothing to wait for
 */
export function warmHills(map, free, done) {
  let state = 'waiting', timer = null, frames = 0;   // waiting, on, over
  const then = [];
  const off = () => {
    if (state === 'over') return;
    const was = state;
    state = 'over';
    clearTimeout(timer);
    map.off('idle', begin);
    map.off('idle', off);
    map.off('movestart', off);
    map.off('render', drawn);
    try {
      if (was === 'on' && map.getTerrain?.()?.source === SOURCE) map.setTerrain(null);
      if (was === 'on') map.removeSource(SOURCE);
    } catch (_) { /* the map is going */ }
    then.splice(0).forEach((f) => f());
    done?.();
  };
  const drawn = () => { if (++frames > 1) off(); };   // the first frame with them has made the shaders
  const begin = () => {
    if (state !== 'waiting') return;
    if (!free() || map.isMoving()) { off(); return; }
    try {
      map.addSource(SOURCE, { type: 'raster-dem', tiles: [FLAT], encoding: 'terrarium', tileSize: 256, maxzoom: 0 });
      state = 'on';
      map.setTerrain({ source: SOURCE, exaggeration: 1 });
    } catch (_) { off(); return; }
    timer = setTimeout(off, MOST_MS);
    map.on('idle', off);        // drawn with them once
    map.on('movestart', off);
  };
  map.once('idle', begin);
  return {
    off,
    soon() {
      if (state === 'waiting') begin();
      if (state !== 'on') return null;
      map.on('render', drawn);
      map.triggerRepaint();
      return new Promise((f) => then.push(f));
    },
  };
}

/**
 * The town a map is about: the one nearest to its middle, when no other lies within twice that distance.
 * @param {{lng: number, lat: number}} at the map's middle
 * @param {Array<{bbox: number[]}>} towns
 */
export function townInMind(at, towns) {
  const far = (c) => Math.hypot(((c.bbox[0] + c.bbox[2]) / 2 - at.lng) * Math.cos((at.lat * Math.PI) / 180), (c.bbox[1] + c.bbox[3]) / 2 - at.lat);
  const [a, b] = towns.map((c) => ({ c, d: far(c) })).sort((p, q) => p.d - q.d);
  return a && (!b || b.d > 2 * a.d) ? a.c : null;
}
