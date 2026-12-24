/**
 * On a computer's first visit the picture stopped for about a second at zoom 10: as the hills switch on, MapLibre makes every
 * shader of the visible layers again, for a map with terrain, all in that one frame. So the hills are switched on once while
 * the map stands still before the flight, flat (one tile, sea level all over), and off again: nothing moves, and the shaders are there.
 */
const FLAT = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAEACAIAAADTED8xAAAB+0lEQVR42u3TQQkAAAjAwEU3un8reHAJBmsK3pIAA4ABwABgADAAGAAMAAYAA4ABwABgADAAGAAMAAYAA4ABwABgADAAGAAMAAYAA4ABwABgADAAGAAMAAYAA4ABwABgADAAGAAMAAYAA4ABwABgADAAGAAMAAYAA4ABwAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgAJMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAyAASTAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAGAAOAAcAAYAAwABgADAAGAAOAAcAAYAAwABgADAAGAAOAAcAAYAAwABgADAAGAAOAAcAAYAAwABgADAAGAAOAAcAAYAAwABgADAAGAAOAAcAAYAAwABgADADHAnGpB4FDLHHvAAAAAElFTkSuQmCC';
const SOURCE = 'warm-hills', MOST_MS = 4000;

/**
 * @param {maplibregl.Map} map
 * @param {() => boolean} free whether the map's own hills are off (and nothing moves): only then are the flat ones used
 */
export function warmHills(map, free) {
  let on = false, timer = null;
  const off = () => {
    if (!on) return;
    on = false;
    clearTimeout(timer);
    map.off('idle', off);
    map.off('movestart', off);
    try {
      if (map.getTerrain?.()?.source === SOURCE) map.setTerrain(null);
      map.removeSource(SOURCE);
    } catch (_) { /* the map is going */ }
  };
  map.once('idle', () => {
    if (!free() || map.isMoving()) return;
    try {
      map.addSource(SOURCE, { type: 'raster-dem', tiles: [FLAT], encoding: 'terrarium', tileSize: 256, maxzoom: 0 });
      on = true;
      map.setTerrain({ source: SOURCE, exaggeration: 1 });
    } catch (_) { off(); return; }
    timer = setTimeout(off, MOST_MS);
    map.on('idle', off);        // drawn with them once
    map.on('movestart', off);
  });
  return off;
}
