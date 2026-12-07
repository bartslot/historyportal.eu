import { renderLessonMap } from './lesson-map.js';
import { renderGallery } from './gallery-scene.js';
import { stopButtonOn, stopPanelMs } from './scene/stop-button.js';
import { EASE, EASING } from './easing.js';
import { voyageRoutes, smooth, SAMPLES_PER_SEGMENT, arcTable, trailCutAt } from './timemap/voyages.js';
import { midpointAlong, nearestPointOnPolyline, splitByWaypoints } from './timemap/route-edit.js';
import { addVoyageShips } from './timemap/voyage-ships.js';
import { sweepBorder } from './map/border-sweep.js';
import { addVoyageFog } from './timemap/voyage-fog.js';
import { prefetchBox } from './map/map-prefetch.js';
import { renderItineraryPins } from './map-itinerary.js';
import { INTRO_ZOOM, overviewPadding, overviewBounds, legOpeningCamera, voyagePrefetchPlan } from './voyage-opening.js';
import { buffer as turfBuffer, lineString as turfLine, simplify as turfSimplify, destination as turfDestination, booleanPointInPolygon as turfPointInPolygon, polygon as turfPolygon, difference as turfDifference, featureCollection as turfFC } from '@turf/turf';
import { mapTextProjector } from './map-text-projector.js';
import { createPausableClock } from './pausable-clock.js';
import { t } from './i18n.js';
import { defaultSailSeconds, journeySeconds } from './anim/sail-clip.js';
import { loadSeaGrid, seaSafeDef } from './timemap/sea-route.js';
import { autoCardMs, checkpointFraction, checkpointHasContent, checkpointsOf, passedCheckpoints, renderCheckpointCard } from './voyage-checkpoints.js';

// Voyage tour — the whole voyage is ONE persistent map. Legs play via playLeg(): the map, ships,
// fog and route trail are built once, and moving between scenes eases the camera to the next leg
// instead of destroying + rebuilding the map (which caused the flash/re-fit chaos on scene change).
// The fleet sails each leg in real chronology (~1 month/2s), the camera follows, a date chip counts
// through, and arrival pins the thumbnails + a hotspot that opens the gallery modal.
// Content packs live next to the route data: resources/js/timemap/<voyage>-tour.json.

const TOUR_PACKS = import.meta.glob('./timemap/*-tour*.json', { eager: true });
/** The pack in the lesson's language (`<voyage>-tour.<lang>.json`), else the voyage's own (Bart 2026-11-21: "Venetië is in dutch, while the lesson is in english"). */
export const tourPackFor = (voyage, lang, packs = TOUR_PACKS) => {
  const code = String(lang || '').slice(0, 2).toLowerCase();
  const at = (key) => packs[key]?.default || packs[key];
  return (code && at(`./timemap/${voyage}-tour.${code}.json`)) || at(`./timemap/${voyage}-tour.json`) || {};
};
const LEG_EASE_MS = 1400;  // smooth glide from one leg's arrival to the next leg's departure
// The voyage's follow zoom is a GLOBAL slider (ocean_zoom 0–100), NOT an auto-fit of the leg span
// (which zoomed right out to the whole world on ocean crossings). 0% = tight on the ship + a small
// island; 100% = a continental view (never the whole globe).
const SAIL_TIGHT_ZOOM = 5.4;    // ocean_zoom = 0   → ship + a small island
const SAIL_WIDE_ZOOM = 2.9;     // ocean_zoom = 100 → continental
const OCEAN_ZOOM_DEFAULT = 30;
const ARRIVAL_ZOOM_DELTA = 1.1; // extra zoom IN as the ship makes landfall (Dolly on arrival)
const voyageFollowZoom = (pct) => {
  const p = Math.max(0, Math.min(100, Number.isFinite(+pct) ? +pct : OCEAN_ZOOM_DEFAULT)) / 100;
  return SAIL_TIGHT_ZOOM - (SAIL_TIGHT_ZOOM - SAIL_WIDE_ZOOM) * p;
};

// Animation strength is stored as a percentage (0–100) like the other voyage sliders; the renderer
// wants a 0–1 factor. An unset value means "as tuned", not "still".
const MOTION_DEFAULT = 100;
const motionAmount = (pct) => Math.max(0, Math.min(100, Number.isFinite(+pct) ? +pct : MOTION_DEFAULT)) / 100;

// The date chip follows the PAGE's language — it used to be pinned to nl-NL, which printed Dutch
// month names into English, German, French and Italian lessons.
const pageLocale = () => (typeof document !== 'undefined' && document.documentElement.lang) || 'en';
const dateFmt = (opts) => {
  try { return new Intl.DateTimeFormat(pageLocale(), { day: 'numeric', month: 'long', year: 'numeric', ...opts }); } catch (_) {
    return new Intl.DateTimeFormat('en', { day: 'numeric', month: 'long', year: 'numeric', ...opts });
  }
};
/**
 * Format a leg date. BC dates carry their era ("218 BC"); AD dates do not, because tagging every
 * Tasman or Columbus date "AD" is noise. JS uses astronomical years, where 0 is 1 BC — so anything
 * at or below year 0 is BC and must say so, or a Roman lesson reads 218 BC as the year 218.
 */
const formatLegDate = (ms) => {
  const d = new Date(ms);
  return dateFmt(d.getUTCFullYear() <= 0 ? { era: 'short' } : {}).format(d);
};
const smoothstep = (t) => t * t * (3 - 2 * t);

// AUTO fog-of-war: old-world coastlines already charted by 17th-c. European voyagers → never fogged.
// [minLng,minLat,maxLng,maxLat]. Curated by geography (per the teacher's choice); the voyage's home
// port is added at runtime. Only the boxes that overlap the route's bbox actually matter.
const KNOWN_WORLD_BOXES = [
  [-12, 34, 45, 72],   // Europe
  [-18, -36, 52, 38],  // Africa
  [40, 5, 150, 62],    // Asia (mainland)
  [94, -11, 142, 9],   // Maritime SE Asia / Indonesia
];

// Coastline geometry for the landfall draw-on. Fetched once (module-cached) and filtered by proximity
// — more reliable than querySourceFeatures, which returns globally-scattered, antimeridian-clipped bits.
let _coastGeoPromise = null;
const loadCoastGeo = () => {
  if (!_coastGeoPromise) {
    _coastGeoPromise = fetch(`${location.origin}/timemap/coastline.geojson`)
      .then((r) => r.json())
      .catch(() => ({ features: [] }));
  }
  return _coastGeoPromise;
};

// The route trail fades behind the ship: bright at the ship's current position, dimming to a low
// (still visible) floor over the earliest sailed path — so students see where the ship has been.
const TRAIL_FADE_FLOOR = 0.32;   // opacity of the oldest sailed segment (0 = invisible, 1 = full)
const hexToRgba = (hex, a) => {
  const h = String(hex || '#000000').replace('#', '');
  const r = parseInt(h.slice(0, 2), 16) || 0;
  const g = parseInt(h.slice(2, 4), 16) || 0;
  const b = parseInt(h.slice(4, 6), 16) || 0;
  return `rgba(${r},${g},${b},${a})`;
};

/** How long a landed stop shows the map before its gallery opens by itself. */
const STOP_OPEN_DELAY_MS = 1400;
/** How fast the traveller goes on while a checkpoint card is up, as a share of its speed. */
const CHECKPOINT_PACE = 0.3;
/** How far above the stop the photo cards' bottom edges stay, so the stop's name beside its dot stays readable. */
const STOP_PIN_CLEARANCE = 30;

// A stretch shorter than this (in degrees) wobbles less, in proportion.
const WOBBLE_FULL_DEG = 6;
const ROUTE_LINE_DEFAULTS = { enabled: true, color: '#7c2d12', opacity: 0.9, thickness: 3, wobble: 0.3, curve: 'bezier' };

/**
 * A landfall gallery is a reading surface that takes over the screen, so it has to be announced,
 * not just flagged: the player pulls ALL of its own chrome (play glyph, deck, chapter line) while
 * one is open. A pause button hovering over the text you are reading is noise — the overlay's own
 * ✕ is the only control that belongs there. The window flag stays for non-reactive checks.
 */
const setReadingOverlayOpen = (open) => {
  window.__voyageGalleryOpen = open;
  try {
    window.dispatchEvent(new CustomEvent('lesson:reading-overlay', { detail: { open } }));
  } catch (_) { /* no CustomEvent (never in a browser we support) */ }
};

/** The route a voyage scene sails: the lesson's own edited copy when it is this voyage's, else the catalog's. */
// A lesson can hold scenes from more than one voyage (Abel Tasman sailed twice), and an unguarded `def`
// would draw the edited route under every voyage scene — the 1644 legs rendered as the 1642 route.
// Ships go round the land (sea-route.js). The catalog is kept clean by scripts/voyage-routes.py;
// a lesson's own copy of a route may be older than that fix, or bent over an island by hand, so
// that copy is sent round the land before it is drawn. The mask loads with this module, and the
// player and the editor wait for it (voyageSeaGridReady) before they build a tour.
let seaGrid = null;
const seaGridReady = loadSeaGrid().then((g) => { seaGrid = g; return g; });
const seaSafeCache = new WeakMap();
const seaSafe = (def) => {
  if (!seaGrid || !def) return def;
  if (!seaSafeCache.has(def)) seaSafeCache.set(def, seaSafeDef(def, seaGrid));
  return seaSafeCache.get(def);
};

/**
 * The lesson's route sent round the land, or null when it already is. The editor saves it, so the
 * waypoint numbers its handles send match the route the teacher sees.
 */
async function seaSafeVoyageDef(def) {
  await seaGridReady;
  const out = seaSafe(def);
  return out && out !== def ? out : null;
}

const voyageRouteFor = (voyage, def) => seaSafe(def && (!def.id || def.id === voyage) ? def : null) || voyageRoutes().find((v) => v.id === voyage);

/**
 * Fetch every tile this voyage can show, at every zoom it shows it from, into the browser cache.
 *
 * A voyage zooms: the itinerary, the dive from space, the glide down to a leg, the dolly at a
 * landfall, the teacher's timeline cameras (`views`, from the player). The chart's tile sets stop at
 * zoom 4 to 6, so the route's box at all of those zooms is a few hundred small tiles; fetched once,
 * low priority, no zoom in or out waits on the network again.
 *
 * @param {object} map  a maplibregl.Map drawing the lesson chart (its style names the tile sets)
 * @param {object} MO   the voyage's map options (ocean_zoom, cam_dolly_arrival, cities)
 */
function warmRoute(map, route, MO, { views = null, intro = false } = {}) {
  try {
    let overviewZoom = null;
    try { const box = overviewBounds(route); overviewZoom = box ? map.cameraForBounds(box, { padding: overviewPadding(map.getProjection?.()?.type, map.getContainer().clientWidth, map.getContainer().clientHeight) })?.zoom ?? null : null; } catch (_) { /* no size yet */ }
    const plan = voyagePrefetchPlan(route, {
      followZoom: voyageFollowZoom(MO.ocean_zoom),
      dolly: MO.cam_dolly_arrival ? ARRIVAL_ZOOM_DELTA : 0,
      overviewZoom,
      views: [
        ...(Array.isArray(views) ? views : []),
        // The dive from space starts this far out, over the home port.
        ...(intro && Array.isArray(route.waypoints?.[0]) ? [{ center: route.waypoints[0], zoom: INTRO_ZOOM }] : []),
      ],
    });
    // A voyage shows the atlas's modern cities only when the teacher turns them on.
    return plan ? prefetchBox(map, plan.box, { minZoom: plan.minZoom, maxZoom: plan.maxZoom, omit: MO.cities ? [] : ['cities'] }) : Promise.resolve(0);
  } catch (_) { return Promise.resolve(0); }   // prefetching is an optimisation; never let it stop the tour
}

/**
 * Warm a voyage's tiles before its map exists, while the scenes before it play.
 *
 * The voyage map draws the same chart as the lesson's map block, so that map's style names the same
 * tile sets. Without this the whole trip (about 9 MB for Marco Polo) was asked for the moment the
 * first voyage scene started, on top of the map that scene was drawing.
 *
 * @param {object} map  the lesson map block's maplibregl.Map
 * @param {{ voyage: string, def?: object, mapOptions?: object, views?: Array, intro?: boolean }} opts
 * @returns {Promise<number>} how many tiles were asked for
 */
export function warmVoyageTiles(map, { voyage, def = null, mapOptions = null, views = null, intro = false } = {}) {
  const route = voyageRouteFor(voyage, def);
  if (!map || !route?.legs?.length) return Promise.resolve(0);
  return warmRoute(map, route, Object.assign({ cities: false }, mapOptions || {}), { views, intro });
}

export function renderVoyageTour(el, { voyage, def = null, view = 'flat', routeLine = null, onArrived = null, preview = false, editable = false, onGalleryEdit = null, onHotspotMove = null, onEndpointMove = null, onWaypointInsert = null, onWaypointRemove = null, onStopMove = null, onCheckpointAdd = null, onCheckpointMove = null, onCheckpointFocus = null, onStopAutoClosed = null, onStopContinue = null, lang = null, openGalleryOnArrive = false, mapOptions = null, legLabels = null, paintedFog = null, overviewAnim = null, start = null, camera = null, views = null, intro = false } = {}) {
  const route = voyageRouteFor(voyage, def);
  const pack = tourPackFor(voyage, lang || el?.closest?.('[lang]')?.getAttribute('lang'));
  if (!route || !route.legs || !route.legs.length) {
    el.innerHTML = '<div class="flex h-full items-center justify-center text-base-content/60">Reis niet gevonden.</div>';
    return { playLeg() {}, destroy() {} };
  }

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const skipAnim = reducedMotion || preview;   // preview/reduced-motion jumps straight to arrival
  const RL = Object.assign({}, ROUTE_LINE_DEFAULTS, routeLine || {});
  /**
   * Every leg keeps to the RIGHT of its own direction of travel, like a two-way road (Bart 2026-11-21: "13 legs are
   * overlapping", Marco Polo's way home ran over his way out between Hormuz, Tabriz and Trebizond). line-offset is
   * measured from the line's own direction, so a leg sailed the other way lands on the other side by itself, and a
   * leg that shares no road with another simply sits a hair off its stops. A bit more than the line's width, so the
   * two directions read as two lines with a gap between them.
   */
  const trailOffset = () => Math.max(2, Number(RL.thickness) || 3) + 2.5;

  // ── Hosts: map + HUD overlay (built once) ─────────────────────────────
  const mapHost = document.createElement('div');
  mapHost.style.cssText = 'position:absolute;inset:0;';
  // In the player the map stays out of sight until it is whole: tiles loaded, ship, trail and fog
  // built, camera on the scene's first frame. Shown any earlier, the class watched it assemble —
  // bare paper, then the chart, then the ship and the route popping in on top. The editor keeps
  // the map on screen throughout, because a teacher re-mounting it should never see it blink.
  const holdHidden = !editable && !preview;
  let revealed = !holdHidden;
  let revealTimer = null;
  const reveal = () => {
    if (revealed) return;
    revealed = true;
    clearTimeout(revealTimer);
    mapHost.style.opacity = '1';
  };
  if (holdHidden) {
    mapHost.style.opacity = '0';
    mapHost.style.transition = 'opacity 320ms ease-out';
    // A tile server that never answers must not leave the class looking at nothing.
    revealTimer = setTimeout(reveal, 6000);
  }
  const hud = document.createElement('div');
  hud.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:20;';
  el.style.position = 'relative';
  el.appendChild(mapHost);
  el.appendChild(hud);

  const firstYear = new Date(Date.parse(route.legs[0].depart)).getUTCFullYear();

  // Map detail options (lesson-wide): hide anachronistic cities/borders, and pin period place labels
  // resolved from the landfalls (legLabels: [{text, leg}] → the leg's arrival waypoint coordinate).
  // Mutable so a map-setting change applies LIVE (setMapOptions) instead of rebuilding the whole tour.
  // Cities OFF by default. A voyage is a historical scene by definition — Tasman leaves Batavia in
  // 1642 and the atlas answered with Mogadishu, Kampala, Meru and Victoria in white sans across the
  // Indian Ocean. The voyage pins the places it actually visits (`labels`), and those are what the
  // class should be reading. A teacher who wants the modern atlas back still has the toggle; this
  // only changes what a voyage opens as.
  let MO = Object.assign({ cities: false, borders: false, labels: true }, mapOptions || {});   // atlas names + borders off unless asked (Bart 10-26)
  let LL = Array.isArray(legLabels) ? legLabels : [];
  let PAINTED = Array.isArray(paintedFog) ? paintedFog : [];   // teacher-painted "undiscovered" rings
  const resolveLabels = () => {
    if (!MO.labels) return [];
    return LL.map((l) => {
      const leg = route.legs[Number(l.leg)];
      // A waypoint scene names where the leg ENDS — that is its landfall. The opening overview
      // scene names where the whole trip STARTS, so it pins to the leg's departure instead
      // (`at: 'depart'`). Without that distinction both sat on the same coordinate and the start
      // city's name was drawn on top of the first landfall — "Venice" written across Israel.
      const wp = leg && route.waypoints[l.at === 'depart' ? leg.wp[0] : leg.wp[1]];
      return (wp && l.text) ? { text: l.text, lng: wp[0], lat: wp[1] } : null;
    }).filter(Boolean);
  };

  // interactive only in the EDITOR: the teacher needs to pan/zoom to place a leg's destination dot.
  // The player stays non-interactive (a cinematic sail).
  const inst = renderLessonMap(mapHost, {
    qid: null, year: firstYear, interactive: editable,
    // The lesson's Globe switch (game_config.voyage_globe): the same chart, on a sphere.
    projection: view === 'globe' ? 'globe' : 'mercator',
    // Only the water this voyage sails. The camera is on rails behind the ship and the student
    // cannot pan away, so anything outside the route's box is a tile nobody will ever see.
    showCities: MO.cities, showBorders: MO.borders, labels: resolveLabels(),
  });
  const map = inst.map;
  // Project a lng into the SAME world copy the camera is showing (like the ship in voyage-ships.js),
  // NOT a fixed [-180,180] wrap. Antimeridian crossings (Tonga ≈ 184.8°E) leave the camera centred on
  // an unwrapped lng; a plain wrap would land the HUD 360° off-screen. Used for all overlay placement.
  const sameCopyLng = (lng) => {
    let l = lng;
    const c = map.getCenter().lng;
    while (l - c > 180) l -= 360;
    while (l - c < -180) l += 360;
    return l;
  };
  // Pan + zoom, but no rotate/pitch drag — keep the map steady for placing points.
  if (editable) {
    try { map.dragRotate.disable(); } catch (_) { /* noop */ }
    try { map.touchZoomRotate.disableRotation(); } catch (_) { /* noop */ }
    try { map.keyboard.disableRotation && map.keyboard.disableRotation(); } catch (_) { /* noop */ }
  }

  // ── Route handles appear on the route, not on the map ──────────────────────────────────────
  //
  // The editor used to draw every handle permanently: the destination X, a dot on each bend and a
  // ghost dot at every midpoint, all sitting on top of the landfall photographs and the gallery
  // pins. Bart: "route editing and images on map are now mixing together." Two different jobs were
  // competing for the same pixels the whole time, and the one you were not doing always won.
  //
  // So the handles are chrome for an intention: hover the ROUTE LINE and they come out. Held open
  // through a drag, because a handle that vanishes the instant you grab it is worse than one that
  // is always there, and given a short grace period on the way out so crossing a gap between two
  // dots does not flicker them away underneath the cursor.
  let handlesShown = false;
  let handleHold = 0;          // >0 while a drag owns the handles
  let handleLinger = null;
  const HANDLE_HIT_PX = 18;    // how near the line counts as "on" it — a 2px line needs help
  const HANDLE_LINGER_MS = 400;

  const paintHandles = () => {
    const on = handlesShown || handleHold > 0;
    hud.querySelectorAll('[data-voyage-handle],[data-voyage-endpoint]').forEach((el) => {
      el.style.opacity = on ? '1' : '0';
      el.style.pointerEvents = on ? 'auto' : 'none';
      el.style.transition = 'opacity 140ms ease-out';
    });
  };
  // Called by the handle builders too, so a rebuild mid-hover does not flash every dot back on.
  const setHandlesShown = (on) => {
    if (on === handlesShown) return paintHandles();
    handlesShown = on;
    paintHandles();
  };
  // Handles stay put while a drag owns them, whatever the pointer is over.
  const holdHandles = (on) => { handleHold = Math.max(0, handleHold + (on ? 1 : -1)); paintHandles(); };

  if (editable) {
    // Hit-test the line the TEACHER can see, which is the sailed trail. `voyage-edit-line` is the
    // obvious-looking candidate and the wrong one: it sits at visibility 'none' except during a drag
    // preview, and queryRenderedFeatures does not return features from a hidden layer — so a hit test
    // against it can never once succeed, and the handles would simply never appear.
    const ROUTE_LAYERS = ['voyage-trail', 'voyage-edit-line'];
    const overRoute = (point) => {
      const layers = ROUTE_LAYERS.filter((l) => map.getLayer(l));
      if (!layers.length) return false;
      const box = [
        [point.x - HANDLE_HIT_PX, point.y - HANDLE_HIT_PX],
        [point.x + HANDLE_HIT_PX, point.y + HANDLE_HIT_PX],
      ];
      try { return map.queryRenderedFeatures(box, { layers }).length > 0; } catch (_) { return false; }
    };
    map.on('mousemove', (e) => {
      if (overRoute(e.point)) {
        clearTimeout(handleLinger);
        handleLinger = null;
        setHandlesShown(true);

        return;
      }
      if (!handlesShown || handleLinger) return;
      handleLinger = setTimeout(() => { handleLinger = null; setHandlesShown(false); }, HANDLE_LINGER_MS);
    });
    // The handles are DOM buttons laid OVER the canvas, so reaching one is a mouseout as far as the map is concerned.
    // Hiding them on that took the dot away the moment the pointer reached it, which handed the pointer back to the
    // canvas, which showed them again: they flickered, came to rest hidden, and a press on the line panned the map
    // instead of bending it (Bart 2026-11-21: "editing a line on the tour is almost impossible. the handles are also
    // dissapearing"). Moving onto a handle keeps them; only leaving the map and its handles altogether hides them.
    const onHandle = (el) => !!(el && el.closest && hud.contains(el) && el.closest('[data-voyage-handle],[data-voyage-endpoint]'));
    const inMap = (el) => !!(el && map.getContainer().contains(el));
    map.on('mouseout', (e) => {
      if (onHandle(e.originalEvent && e.originalEvent.relatedTarget)) return;
      clearTimeout(handleLinger);
      handleLinger = null;
      setHandlesShown(false);
    });
    hud.addEventListener('pointerover', (e) => {
      if (!onHandle(e.target)) return;
      clearTimeout(handleLinger);
      handleLinger = null;
      setHandlesShown(true);
    });
    hud.addEventListener('pointerout', (e) => {
      if (!onHandle(e.target) || onHandle(e.relatedTarget) || handleHold > 0) return;
      // Back onto the map: its mousemove decides. Off the map entirely: put them away.
      if (!inMap(e.relatedTarget)) { clearTimeout(handleLinger); handleLinger = null; setHandlesShown(false); }
    });
  }

  let ships = null;
  let fog = null;
  // Auto fog-of-war geometry (computed once the route is known): the whole-route bbox that gets masked
  // and the "known world" boxes (old-world coasts + home port) that stay charted. Kept in the route's
  // unwrapped lng frame so Pacific voyages line up with the corridor reveal.
  const routeBbox = () => {
    let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
    for (const w of (route.waypoints || [])) {
      if (!Array.isArray(w)) continue;
      a = Math.min(a, w[0]); c = Math.max(c, w[0]); b = Math.min(b, w[1]); d = Math.max(d, w[1]);
    }
    if (!Number.isFinite(a)) return [-180, -85, 180, 85];
    // Padded far past the route, not snugly around it: this rectangle is the auto mask's own
    // outline, and at the zooms a leg is watched from a 20°/15° margin put its corners and straight
    // sides on screen — a hard box drawn across open sea. Pushed out, the only fog boundary the
    // student ever sees is the sailed corridor's.
    return [a - 60, Math.max(-85, b - 40), c + 60, Math.min(85, d + 40)];
  };
  const fogWorldBox = routeBbox();
  const fogHome = route.waypoints && route.waypoints[0];
  const fogKnownBoxes = [...KNOWN_WORLD_BOXES];
  if (Array.isArray(fogHome)) fogKnownBoxes.push([fogHome[0] - 7, fogHome[1] - 7, fogHome[0] + 7, fogHome[1] + 7]);
  let ready = false;         // map + ships + fog + trail built
  let pendingLeg = null;     // a playLeg() that arrived before the map was ready
  let pendingOverview = null;   // showOverview() arrived before the style finished loading
  let legToken = 0;          // bumped on every leg → cancels the previous leg's sail/timers
  let raf = null;
  let galleryClose = null;
  let placeMarkers = null;   // the current leg's 'move' handler (removed on the next leg)
  let coastDrawOn = null;    // { svg, onMove } — the landfall coastline draw-on (fog-of-war only)
  let arrivalPins = [];      // current landfall polaroid pins (tracked so a live refresh can replace them)
  let arrivalHotspot = null; // current gallery-opener button
  let arrivalHandles = [];   // editor-only handles anchored to a coordinate (destination, bends, ghost)
  // True while the itinerary is on screen. The whole trip has no single landfall to drag, so the
  // leg-editing furniture (the amber Destination X, the bend dots) has nothing to act on — leaving
  // one leg's destination marker sitting on the overview just reads as a stray pin.
  let inOverview = false;

  /**
   * Milliseconds of the overview's animation so far, counted frame by frame and at most a quarter of a second per frame.
   * Wall-clock time skipped ahead whenever the page stalled: the first seconds of a lesson load models, sound and tiles,
   * and the class saw the route already drawn out to Khotan, every stop up to Pamir standing, in the first frame they
   * got (Bart 2026-11-30, "Pamir is already there"). A stall now holds the journey instead of jumping it.
   */
  const frameClock = () => {
    let last = null;
    let el = 0;
    return (now) => {
      if (last !== null) el += Math.min(250, Math.max(0, now - last));
      last = now;
      return el;
    };
  };

  // The journey being played on the overview: called once when it lands (or is stopped), so a Play button can flip back.
  let journeyDone = null;
  let journeyPlaying = false;
  const finishJourney = () => {
    const done = journeyDone;
    journeyDone = null;
    journeyPlaying = false;
    done?.();
  };

  /**
   * The map's own lettered stop names (lesson-labels) stand down on the overview. The itinerary draws every stop
   * itself, numbered and in the same lettering, revealed as the route reaches it; the map layer kept whatever names
   * the class had already landed at, so a stop further along stood there before the line got to it (Bart
   * 2026-11-30: "for some reason Pamir is already there"), and every visited name was written twice.
   */
  const setStopNames = (on) => {
    try { if (map.getLayer('lesson-labels')) map.setLayoutProperty('lesson-labels', 'visibility', on ? 'visible' : 'none'); } catch (_) { /* style not ready */ }
  };

  let layoutInsertHandles = null; // editor-only: re-place the derived midpoint handles after a camera move
  let legHoverMove = null;   // editor-only map 'mousemove' handler that reveals the hover-bend ghost
  let legHoverHide = null;   // editor-only map 'zoom' handler that hides the ghost while zooming
  // The teacher-painted regions as a drawable FeatureCollection (each ring → a polygon).
  const paintFC = () => ({
    type: 'FeatureCollection',
    features: PAINTED.filter((r) => Array.isArray(r) && r.length >= 4)
      .map((ring) => ({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [ring] } })),
  });
  // Editor-only amber wash refresh. Always looks the source up live (never a captured no-op), so a
  // reset/undo/erase repaints it even if it was created on a different code path — this was the bug
  // where the fog cleared but the amber overlay lingered until a full page refresh.
  const updatePaintPreview = () => { try { const s = map.getSource('voyage-paint'); if (s) s.setData(paintFC()); } catch (_) { /* no source yet */ } };

  // Per-leg state, replaced by runLeg().
  let L = { def: null, stop: null, departMs: 0, arriveMs: 0, f0: 0, f1: 1, start: null, end: null, followZoom: 3.8, stopImages: [], gallery: null, holdMs: 0, sailMs: 0, cameraUntilMs: 0, checkpoints: [], cpF: [], cpShown: new Set() };
  let sailing = false;   // true only while a leg's sail animation is running (drives the live zoom)

  // ── Pause ────────────────────────────────────────────────────────────
  // Pausing a sail is two things: park the frame loop, and stop the clock the leg is timed
  // against (createPausableClock) so the ship resumes from where it stopped rather than
  // jumping forward by the length of the pause.
  const sailClock = createPausableClock();
  let sailStep = null;   // the running leg's frame callback, so resume can re-arm it
  let paused = false;    // the student's intent — outlives any one leg, unlike the clock

  // ── Where are we, and when? (persistent) ──────────────────────────────
  // Two ways to say the same thing, and only ever ONE of them on screen:
  //
  //   'bottom' — the design's single line, low and quiet: 📍 Lisbon · 8 july 1497
  //   'top'    — the older centred chips, a date pill with the place beneath it
  //
  // Showing both put the place name on the map twice (and the date twice over), which is what a
  // teacher noticed straight away. The setting picks one; nothing renders the pair.
  const chip = document.createElement('div');
  chip.className = 'absolute left-1/2 top-5 -translate-x-1/2 rounded-full bg-base-100/90 px-5 py-2 text-base font-semibold shadow-lg';
  chip.style.pointerEvents = 'none';
  hud.appendChild(chip);
  const place = document.createElement('div');
  place.className = 'absolute left-1/2 top-16 -translate-x-1/2 rounded-full bg-base-100/75 px-4 py-1 text-sm shadow';
  place.style.pointerEvents = 'none';
  hud.appendChild(place);

  // The bottom-left line (pin, place, dot, date) is NOT drawn here. The player already owns that
  // line for every scene kind, and its copy is the one that hides with the rest of the chrome when
  // the lesson plays or a gallery takes the screen. Two renderers meant two overlapping lines on a
  // voyage, so this one reports the leg's place and date and lets the player draw them once.
  let lastInfo = '';
  const publishInfo = (placeText, dateText) => {
    const atTop = (MO.info_position || 'bottom') === 'top';
    const key = `${placeText}|${dateText}|${atTop}`;
    if (key === lastInfo) return;   // setChip runs every frame of a sail; the text rarely changes
    lastInfo = key;
    try {
      window.dispatchEvent(new CustomEvent('lesson:chapter-info', {
        detail: { place: placeText, date: dateText, atTop },
      }));
    } catch (_) { /* no CustomEvent (never in a browser we support) */ }
  };

  /** Whichever presentation the lesson chose; the other is hidden, never merely stacked. */
  const applyInfoPosition = () => {
    const atTop = (MO.info_position || 'bottom') === 'top';
    chip.style.display = atTop ? 'block' : 'none';
    place.style.display = atTop && place.textContent ? 'block' : 'none';
  };

  const setChip = (ms, placeText) => {
    const dateText = formatLegDate(ms);
    chip.textContent = dateText;
    place.textContent = placeText || '';
    applyInfoPosition();
    publishInfo(placeText || '', dateText);
  };

  /**
   * The itinerary's caption: the voyage's own span, not a leg's date.
   *
   * The overview stops nowhere, so there is no single date to print — and printing nothing left the
   * scene with a blank where every other scene names where and when it is.
   */
  const setVoyageSpanChip = () => {
    const legs = route.legs || [];
    if (!legs.length) return;
    const from = Date.parse(legs[0].depart);
    const to = Date.parse(legs[legs.length - 1].arrive);
    const years = [from, to].filter(Number.isFinite).map((ms) => new Date(ms).getUTCFullYear());
    const span = years.length === 2 && years[0] !== years[1] ? `${years[0]}–${years[1]}` : String(years[0] ?? '');
    chip.textContent = span;
    place.textContent = pack.title || '';
    applyInfoPosition();
    publishInfo(pack.title || '', span);
  };

  // ── Route trail ───────────────────────────────────────────────────────────
  // The WHOLE path is built once and then revealed as the ship advances, rather than regrown each
  // frame. Regrowing is what made the line visibly crawl: the wobble is keyed to a sample's index
  // along the path, so every time the path got longer each sample landed somewhere new and the
  // whole line wriggled — most obvious at higher wobble settings. Fixed geometry + a moving
  // gradient stop gives a line that sits still and simply appears under the ship.
  /**
   * The coordinates last handed to the trail layer — the line the teacher actually sees, wobble and
   * all. The route editor hit-tests against THIS, never against the raw waypoints, so a handle can
   * never sit beside the line it is supposed to bend.
   */
  let drawnCoords = [];

  const trailFeature = (fEnd = 1) => {
    let pts = [];
    if (RL.curve === 'straight') {
      const startWp = route.legs[0].wp[0];
      for (let w = startWp; w <= L.def.wp[1]; w++) {
        const fw = ships.fractionAtWaypoint(voyage, w);
        if (fw <= fEnd + 1e-6) { const q = ships.pointAt(voyage, fw); pts.push([q.lng, q.lat]); } else break;
      }
      const c = ships.pointAt(voyage, fEnd);
      pts.push([c.lng, c.lat]);
    } else {
      // The SAME spline the ship sails, at its own sampling: waypoint w is sample w * SAMPLES_PER_SEGMENT.
      // Sampling by even fractions instead (as this used to) put no vertex on any waypoint, so the
      // wobble envelope below — which is keyed to that stride — never returned to zero at a waypoint
      // and dragged the drawn line sideways off the very points its handles sit on.
      pts = smooth(route.waypoints.map((p) => p.slice()));
    }
    const w = Number(RL.wobble) || 0;
    if (w > 0 && pts.length > 2) {
      const amp = w * 0.25;
      const out = pts.map((p) => p.slice());
      for (let i = 1; i < pts.length - 1; i++) {
        let dx = pts[i + 1][0] - pts[i - 1][0];
        let dy = pts[i + 1][1] - pts[i - 1][1];
        const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
        // Envelope must return to zero AT every waypoint, not just at the two ends of the whole
        // path. It used to span the entire route, so each intermediate waypoint was pushed up to
        // ~8km sideways while its drag handle stayed on the true waypoint — the handle ended up
        // visibly off the line it was supposed to bend.
        const seg = SAMPLES_PER_SEGMENT;
        // A short stretch gets a smaller wobble: the full swing (about 8 km) on a stretch between two
        // bends a hundred km apart drew a zigzag, and the routes that go round the land have many.
        const k = Math.floor(i / seg);
        const a0 = route.waypoints[k], a1 = route.waypoints[k + 1];
        const reach = RL.curve !== 'straight' && a0 && a1 ? Math.min(1, Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) / WOBBLE_FULL_DEG) : 1;
        const off = Math.sin(i * 0.7) * amp * reach * Math.sin(((i % seg) / seg) * Math.PI);
        out[i][0] += -dy * off;
        out[i][1] += dx * off;
      }
      drawnCoords = out;
      buildTrailArcTable();
      return { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: out } };
    }
    drawnCoords = pts;
    buildTrailArcTable();
    return { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: pts } };
  };

  /** Where waypoint `w` sits in drawnCoords. The spline emits SAMPLES_PER_SEGMENT points per pair. */
  const vertexIndexOfWaypoint = (w) => (RL.curve === 'straight'
    ? Math.max(0, w - (route.legs[0].wp[0] || 0))
    : w * SAMPLES_PER_SEGMENT);
  /**
   * Reveal the trail up to `f`: sailed path fades in behind the ship, nothing drawn ahead of it.
   *
   * This is the half that used to be done by regrowing the geometry. Doing it in the gradient
   * instead means the drawn line never moves — only where it stops being transparent does.
   * Stops must strictly ascend, so everything is clamped away from 0 and 1.
   */
  const CLEAR_RGBA = 'rgba(0,0,0,0)';
  const trailGradient = (f = 1) => {
    const cut = Math.min(0.998, Math.max(0.004, Number(f) || 0));
    const mid = cut * 0.7;
    return ['interpolate', ['linear'], ['line-progress'],
      0, hexToRgba(RL.color, TRAIL_FADE_FLOOR),
      mid, hexToRgba(RL.color, TRAIL_FADE_FLOOR + (1 - TRAIL_FADE_FLOOR) * 0.5),
      cut, hexToRgba(RL.color, 1),
      Math.min(0.999, cut + 0.001), CLEAR_RGBA,
      1, CLEAR_RGBA];
  };
  // ── Where the drawn line has to stop: at the traveller, not near it ────
  //
  // The reveal used the traveller's fraction of its own TRACK as the line-progress cut. Those are two
  // different rulers: the drawn line is a wobbled spline sampled per waypoint pair, the track is the
  // ship's own resampling, and line-progress normalises by the drawn line's length. The two drift
  // apart mid-leg, which is why the line ended a visible distance behind the traveller — obvious on a
  // camel or horse, which are far smaller than the ship the gap was first judged against.
  //
  // The cut is measured from the traveller's POSITION instead (cutAtPoint, in voyages.js with the
  // rest of the route geometry). The arc table is rebuilt whenever the line is re-laid.
  let trailArc = null;
  const buildTrailArcTable = () => { trailArc = arcTable(drawnCoords); };

  let lastTrailF = 0;   // remembered so setRouteLine() can restyle the trail live
  /**
   * The traveller's marker length on the map right now. Read from the renderer rather than assumed:
   * the size is a teacher setting (ship_scale), it grows with zoom, and a camel is not a tall ship.
   */
  const markerMetres = (t) => {
    if (!ships || !ships.markerMetres) return 0;
    try { return ships.markerMetres(voyage, t) || 0; } catch (_) { return 0; }
  };
  /**
   * Reveal the trail up to the traveller. `f` is its progress along the track; `pos` is where it
   * actually is — when given, the line is cut there exactly, so its end sits under the ship's hull
   * or the camel's feet rather than trailing behind them.
   */
  const updateTrail = (f, pos = null) => {
    lastTrailF = f;
    if (!RL.enabled) return;
    const cut = pos ? trailCutAt(drawnCoords, trailArc, pos, f, markerMetres(f)) : f;
    // Geometry is static; only the reveal point moves.
    try { map.setPaintProperty('voyage-trail', 'line-gradient', trailGradient(cut)); } catch (_) { /* layer not up yet */ }
  };
  // The setback is half a marker measured ON SCREEN, so it changes as the camera zooms — including
  // during the arrival dolly, which would otherwise leave the line short (or poking out) until the
  // next reveal. Re-cut when the zoom settles; harmless before the fleet exists.
  map.on('zoomend', () => { if (ships) updateTrail(lastTrailF, ships.pointAt(voyage, lastTrailF)); });
  /** Lay down (or re-lay) the full path. Only needed when the ROUTE or its wobble/curve changes. */
  const redrawTrailGeometry = () => {
    const src = map.getSource('voyage-trail');
    if (src) src.setData(trailFeature(1));
  };

  // ── The stop bubble's tail ──────────────────────────────────────────────
  // Two SVGs in HUD pixel space: the hard ink shadow behind the bubble, and the cream tail with its inked
  // sides in front of it, so the tail opens out of the bubble with no outline across its root. The sides
  // are masked off inside the bubble; only the part outside it is inked.
  const SVGNS = 'http://www.w3.org/2000/svg';
  let tailSeq = 0;
  const stopBubbleTail = () => {
    const mk = (tag, attrs = {}) => { const n = document.createElementNS(SVGNS, tag); Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v)); return n; };
    const layer = () => mk('svg', { width: '1', height: '1', 'data-stop-tail': '', style: 'position:absolute;left:0;top:0;overflow:visible;pointer-events:none;' });
    const back = layer(); const front = layer();
    const shadow = mk('polygon', { fill: 'var(--stop-ink, #1b1712)' });
    back.appendChild(shadow);
    const maskId = `stop-tail-mask-${++tailSeq}`;
    const mask = mk('mask', { id: maskId, maskUnits: 'userSpaceOnUse', x: '-10000', y: '-10000', width: '20000', height: '20000' });
    const hole = mk('rect', { fill: 'black' });
    mask.append(mk('rect', { x: '-10000', y: '-10000', width: '20000', height: '20000', fill: 'white' }), hole);
    const defs = mk('defs'); defs.appendChild(mask);
    const fill = mk('polygon', { fill: 'var(--stop-paper, #fbf2d9)' });
    const sides = mk('polyline', { fill: 'none', stroke: 'var(--stop-ink, #1b1712)', 'stroke-width': '3', 'stroke-linejoin': 'round', 'stroke-linecap': 'round', mask: `url(#${maskId})` });
    front.append(defs, fill, sides);
    const draw = (bubble, p) => {
      const x = parseFloat(bubble.style.left) || 0; const y = parseFloat(bubble.style.top) || 0;
      const w = bubble.offsetWidth; const h = bubble.offsetHeight;
      if (!w || !h) return;
      // The root sits on the bubble's straight edge nearest the stop, the tip just short of the dot.
      const r = Math.min(16, h / 2);
      const bx = Math.max(x + r, Math.min(x + w - r, p.x)); const by = Math.max(y + r, Math.min(y + h - r, p.y));
      let dx = p.x - bx; let dy = p.y - by; const d = Math.hypot(dx, dy) || 1;
      dx /= d; dy /= d;
      const inside = p.x > x && p.x < x + w && p.y > y && p.y < y + h;
      const show = !inside && d > r + 10;
      [back, front].forEach((n) => { n.style.display = show ? '' : 'none'; });
      if (!show) return;
      const tip = { x: p.x - dx * 11, y: p.y - dy * 11 };
      const root = { x: bx + dx * (r - 6), y: by + dy * (r - 6) };   // just inside the edge, under the outline
      const half = Math.min(11, w / 4);
      const a = { x: root.x - dy * half, y: root.y + dx * half }; const b = { x: root.x + dy * half, y: root.y - dx * half };
      const pts = (q) => q.map((v) => `${v.x.toFixed(1)},${v.y.toFixed(1)}`).join(' ');
      fill.setAttribute('points', pts([a, tip, b]));
      sides.setAttribute('points', pts([a, tip, b]));
      shadow.setAttribute('points', pts([a, tip, b].map((v) => ({ x: v.x + 4, y: v.y + 4 }))));
      Object.entries({ x: x + 3, y: y + 3, width: Math.max(0, w - 6), height: Math.max(0, h - 6), rx: Math.max(0, r - 3) }).forEach(([k, v]) => hole.setAttribute(k, String(v)));
    };
    return { back, front, draw };
  };

  // ── Checkpoints along the leg (voyage-checkpoints.js) ──────────────────
  // A teacher clicks the route line to drop one; the class sees its card bottom-left as the traveller passes,
  // by itself, or from a bubble on the map when the teacher switched that on.
  let cpCard = null;          // the open card
  let cpCardTimer = null;     // closes a card that opened by itself
  let cpBubbles = [];         // { f, btn, tail } — checkpoint bubbles on the map (button mode)
  let cpBubbleMove = null;    // their map 'move' handler
  const closeCheckpointCard = () => {
    clearTimeout(cpCardTimer);
    const c = cpCard;
    cpCard = null;
    cpCardLeft = 0;
    if (c) { try { c.close(); } catch (_) { /* gone */ } }
    releaseSail();
    hud.querySelectorAll('.lp-checkpoint-mark.is-active').forEach((m) => m.classList.remove('is-active'));
  };
  // The traveller waits at a checkpoint while its card is up (Bart 2026-11-26: on a short leg a checkpoint near the
  // end only flashed before the landfall took over). The sail clock stops, so the ship stands still, and starts again
  // when the card closes, by itself, from its button, or because the leg moved on.
  let cpHold = false;
  let slowSince = 0;        // sail-clock ms when the current checkpoint slowdown began
  let slowLost = 0;         // sail-clock ms the leg's slowdowns have taken off so far
  const sailElapsed = () => sailClock.elapsed() - slowLost - (cpHold ? (sailClock.elapsed() - slowSince) * (1 - CHECKPOINT_PACE) : 0);
  // A card that opened by itself counts down only while the lesson plays: paused, the class keeps reading it.
  let cpCardLeft = 0;       // ms the auto card still has
  let cpCardSince = 0;
  const armCardTimer = () => {
    clearTimeout(cpCardTimer);
    if (!cpCard || cpCardLeft <= 0 || paused) return;
    const card = cpCard;
    cpCardSince = performance.now();
    cpCardTimer = setTimeout(() => { if (cpCard === card) closeCheckpointCard(); }, cpCardLeft);
  };
  const parkCardTimer = () => {
    if (!cpCard || cpCardLeft <= 0) return;
    clearTimeout(cpCardTimer);
    cpCardLeft = Math.max(0, cpCardLeft - (performance.now() - cpCardSince));
  };
  // Not a full stop (Bart 2026-11-30: "checkpoints should continue the horse/camel voyage but slower"): while the card is
  // up the traveller goes on at CHECKPOINT_PACE of its speed. The sail clock keeps running (the class's pause still
  // stops it); sailElapsed() takes off the time the slowdown has saved.
  const holdSail = () => { if (cpHold) return; cpHold = true; slowSince = sailClock.elapsed(); };
  const releaseSail = () => {
    if (!cpHold) return;
    cpHold = false;
    slowLost += (sailClock.elapsed() - slowSince) * (1 - CHECKPOINT_PACE);
    slowSince = 0;
  };
  const showCheckpointCard = (cp, { auto = false } = {}) => {
    closeCheckpointCard();
    if (!checkpointHasContent(cp)) return;
    const card = renderCheckpointCard(hud, cp, { onClose: () => { if (cpCard === card) { cpCard = null; cpCardLeft = 0; clearTimeout(cpCardTimer); } releaseSail(); } });
    cpCard = card;
    hud.querySelectorAll('[data-checkpoint-mark]').forEach((m) => m.classList.toggle('is-active', m.dataset.checkpointMark === cp.id));
    if (auto) {
      if (sailing) holdSail();
      cpCardLeft = autoCardMs(cp);
      armCardTimer();
    }
  };
  /** Where each checkpoint sits along the CURRENT track (fractions between L.f0 and L.f1). */
  const checkpointFs = () => (ships ? L.checkpoints.map((cp) => checkpointFraction(cp, (f) => ships.pointAt(voyage, f), L.f0, L.f1)) : []);
  const checkpointPx = (f) => {
    const q = ships && ships.pointAt(voyage, f);
    return q ? map.project([sameCopyLng(q.lng), q.lat]) : null;
  };
  const placeCheckpointBubbles = () => cpBubbles.forEach((b) => {
    const p = checkpointPx(b.f);
    if (!p) return;
    b.btn.style.left = `${p.x + 30}px`;
    b.btn.style.top = `${p.y - 56}px`;
    b.tail.draw(b.btn, p);
  });
  const clearCheckpointBubbles = () => {
    if (cpBubbleMove) { map.off('move', cpBubbleMove); cpBubbleMove = null; }
    cpBubbles.forEach((b) => { [b.btn, b.tail.back, b.tail.front].forEach((n) => { try { n.remove(); } catch (_) { /* gone */ } }); });
    cpBubbles = [];
  };
  /** Button mode: a comic bubble beside the checkpoint, its tail on the route; a press opens the card. */
  const addCheckpointBubble = (cp, f) => {
    const tail = stopBubbleTail();
    // Not a STOP's tail: buildArrivalHud clears those by query on arrival, and this bubble stays for the leg.
    [tail.back, tail.front].forEach((n) => { n.removeAttribute('data-stop-tail'); n.setAttribute('data-checkpoint-tail', ''); });
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lp-stop-bubble';
    btn.dataset.checkpointBubble = cp.id;
    btn.style.cssText += 'pointer-events:auto;cursor:pointer;';
    btn.textContent = (typeof cp.title === 'string' && cp.title.trim()) || t('Have a look');
    btn.addEventListener('click', () => showCheckpointCard(cp));
    hud.append(tail.back, btn, tail.front);
    cpBubbles.push({ f, btn, tail });
    if (!cpBubbleMove) { cpBubbleMove = placeCheckpointBubbles; map.on('move', cpBubbleMove); }
    placeCheckpointBubbles();
    try {
      btn.animate([
        { transform: 'scale(0.6)', opacity: 0 },
        { transform: 'scale(1.06)', opacity: 1, offset: 0.7 },
        { transform: 'scale(1)', opacity: 1 },
      ], { duration: 380, easing: EASE.pop, fill: 'backwards' });
    } catch (_) { /* WAAPI unavailable */ }
  };
  /** The traveller is at `f`: open whatever it has passed since the leg began, once each. */
  const passCheckpoints = (f) => {
    if (!L.checkpoints.length) return;
    passedCheckpoints(L.cpF, L.f0, f, L.cpShown).forEach((i) => {
      L.cpShown.add(i);
      const cp = L.checkpoints[i];
      if (!checkpointHasContent(cp)) return;
      if (cp.button) addCheckpointBubble(cp, L.cpF[i]);
      else showCheckpointCard(cp, { auto: true });
    });
  };

  // ── Gallery modal (opened by the landfall hotspot / a thumbnail) ───────
  const galleryData = () => {
    if (L.gallery && (L.gallery.story || (L.gallery.images && L.gallery.images.length) || L.gallery.title)) return L.gallery;
    if (!L.stop) return null;
    return {
      title: L.stop.title || L.stop.place,
      date_label: L.stop.date_label || '',
      story: L.stop.story || '',
      images: (L.stopImages || []).map((u) => ({ url: u })),
    };
  };
  // A stop's panel that opened by itself closes by itself too, and the lesson moves straight on (Bart 2026-11-30).
  // Its countdown stops while the lesson is paused. One the class opened from the bubble stays until they close it.
  let panelTimer = null;
  let panelLeft = 0;
  let panelSince = 0;
  const armPanelTimer = () => {
    clearTimeout(panelTimer);
    if (!galleryClose || panelLeft <= 0 || paused) return;
    const close = galleryClose;
    panelSince = performance.now();
    panelTimer = setTimeout(() => {
      if (galleryClose !== close) return;
      galleryClose();
      if (onStopAutoClosed) { try { onStopAutoClosed(); } catch (_) { /* the host decides */ } }
    }, panelLeft);
  };
  const parkPanelTimer = () => {
    if (!galleryClose || panelLeft <= 0) return;
    clearTimeout(panelTimer);
    panelLeft = Math.max(0, panelLeft - (performance.now() - panelSince));
  };
  const openGallery = (gal, startUrl = null, { autoMs = 0 } = {}) => {
    if (!gal || galleryClose) return;
    closeCheckpointCard();   // the landfall takes the screen; a checkpoint card left under it would outlive it
    let g = gal;
    let startIndex = 0;
    if (startUrl) {
      const list = (gal.images || []).slice();
      const idx = list.findIndex((im) => (im && im.url ? im.url : im) === startUrl);
      if (idx >= 0) { startIndex = idx; } else { list.unshift({ url: startUrl }); g = Object.assign({}, gal, { images: list }); }
    }
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:absolute;inset:0;z-index:40;background:rgba(3,8,20,0.9);pointer-events:auto;';
    const box = document.createElement('div');
    box.style.cssText = 'position:absolute;inset:4%;border-radius:1rem;overflow:hidden;box-shadow:0 24px 70px rgba(0,0,0,.65);';
    overlay.appendChild(box);
    // Continue closes the panel and moves the lesson on now (Bart 2026-11-30: it used to wait out the voice, so a
    // press looked like nothing happened). Without a host that moves on, a panel that opened by itself still hands
    // over the way its countdown would.
    const onContinue = () => {
      const auto = panelLeft > 0;
      if (galleryClose) galleryClose();
      try {
        if (onStopContinue) onStopContinue();
        else if (auto && onStopAutoClosed) onStopAutoClosed();
      } catch (_) { /* the host decides */ }
    };
    const gInst = renderGallery(box, g, { startIndex, editable, onEdit: onGalleryEdit, onContinue, continueLabel: t('Continue') });
    const close = document.createElement('button');
    close.type = 'button';
    close.setAttribute('aria-label', t('Close'));
    close.textContent = '✕';
    close.style.cssText = 'position:absolute;top:calc(4% + 10px);right:calc(4% + 14px);z-index:50;width:36px;height:36px;border-radius:9999px;border:none;background:rgba(15,23,42,.92);color:#e2e8f0;font-size:var(--text-lg);line-height:1;cursor:pointer;';
    overlay.appendChild(close);
    setReadingOverlayOpen(true);
    // Esc closes the modal (matches DaisyUI's native <dialog>); backdrop click closes it too.
    const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); galleryClose && galleryClose(); } };
    galleryClose = () => { clearTimeout(panelTimer); panelLeft = 0; try { gInst.destroy(); } catch (_) { /* gone */ } overlay.remove(); document.removeEventListener('keydown', onKey); galleryClose = null; setReadingOverlayOpen(false); };
    close.onclick = galleryClose;
    overlay.addEventListener('click', (e) => { if (e.target === overlay) galleryClose(); });
    document.addEventListener('keydown', onKey);
    el.appendChild(overlay);
    panelLeft = autoMs;
    armPanelTimer();
  };

  // Remove the previous leg's transient HUD (pins/hotspot/gallery), keep the persistent chip.
  const clearCoastDrawOn = () => {
    if (!coastDrawOn) return;
    try { coastDrawOn.cancel && coastDrawOn.cancel(); } catch (_) { /* noop */ }
    try { if (map.getLayer(coastDrawOn.srcId)) map.removeLayer(coastDrawOn.srcId); if (map.getSource(coastDrawOn.srcId)) map.removeSource(coastDrawOn.srcId); } catch (_) { /* map gone */ }
    coastDrawOn = null;
  };

  const clearLegHud = () => {
    if (galleryClose) { try { galleryClose(); } catch (_) { /* noop */ } }
    closeCheckpointCard();
    clearCheckpointBubbles();
    clearCoastDrawOn();
    if (placeMarkers) { map.off('move', placeMarkers); placeMarkers = null; }
    if (legHoverMove) { map.off('mousemove', legHoverMove); legHoverMove = null; }
    if (legHoverHide) { map.off('zoom', legHoverHide); map.off('movestart', legHoverHide); legHoverHide = null; }
    // chip and place are the only permanent HUD children; everything else belongs to the leg
    // being torn down. (The bottom-left info line used to live here too — it is now published to
    // the player via publishInfo, and the stale reference to its element threw on every leg
    // change, which stopped a voyage scene dead.)
    Array.from(hud.children).forEach((c) => { if (c !== chip && c !== place) c.remove(); });
    arrivalPins = []; arrivalHotspot = null; arrivalHandles = []; layoutInsertHandles = null;
  };

  // (Re)build the landfall pins + hotspot for the CURRENT leg at the CURRENT camera. No camera move,
  // and any OPEN gallery modal is left untouched — so editing the gallery (adding an image, changing
  // text) updates the map's pins LIVE without rebuilding the whole tour.
  const buildArrivalHud = () => {
    if (placeMarkers) { map.off('move', placeMarkers); placeMarkers = null; }
    if (legHoverMove) { map.off('mousemove', legHoverMove); legHoverMove = null; }
    if (legHoverHide) { map.off('zoom', legHoverHide); map.off('movestart', legHoverHide); legHoverHide = null; }
    arrivalPins.forEach((p) => { try { p.remove(); } catch (_) { /* gone */ } });
    if (arrivalHotspot) { try { arrivalHotspot.remove(); } catch (_) { /* gone */ } arrivalHotspot = null; }
    arrivalHandles.forEach((h) => { try { h.remove(); } catch (_) { /* gone */ } }); arrivalHandles = [];
    // Clear editor handles by QUERY, not from the arrays that happen to track them.
    //
    // arrivalHandles holds the destination X and the bend dots; the midpoint dots and the hover
    // ghost were only ever in a local array inside the editor block, so nothing removed them here.
    // This function runs on EVERY live route edit (setVoyageDef), and each run replaced
    // layoutInsertHandles with the new build's closure — so the previous generation of dots stayed
    // in the HUD with nothing left to re-project them on 'move'. They froze in screen space while
    // the map panned underneath, and the route slowly filled up with handles that ignored it.
    //
    // A query also survives a build that throws half way through, which an array cannot.
    hud.querySelectorAll('[data-voyage-handle],[data-voyage-endpoint],[data-stop-tail],[data-checkpoint-mark]').forEach((el) => { try { el.remove(); } catch (_) { /* gone */ } });
    layoutInsertHandles = null;
    // Cleared above, then nothing rebuilt: the itinerary edits no leg.
    if (inOverview) return;

    const galAll = galleryData();
    // Whether the class can open this stop at all (the stop inspector's switch; unset, only a stop with
    // a story or a picture opens). Off, the pins stay as pictures and no button is drawn.
    const gal = galAll && stopButtonOn(L.gallery, L.stopImages) ? galAll : null;
    // Map pins ARE the gallery's own images (first few) — so an image added to the gallery shows on
    // the map immediately. Falls back to the legacy stop_images only when the gallery has none.
    const galImgs = ((galAll && galAll.images) || []).map((im) => (typeof im === 'string' ? im : (im && im.url))).filter(Boolean);
    const imgs = (galImgs.length ? galImgs : (L.stopImages || [])).slice(0, 3);
    const pins = [];
    imgs.forEach((src, i) => {
      const pin = document.createElement('img');
      pin.src = src;
      pin.alt = L.stop ? L.stop.place : '';
      pin.className = 'absolute rounded shadow-lg';
      const rot = (i - 1) * 6 + (Math.random() * 16 - 8);
      pin._rot = rot;
      // Fanned out ABOVE the stop, never over its name: the name sits beside the dot at the stop's height,
      // so each card's BOTTOM edge stays clear of that line (Bart 2026-11-26: the cards covered "Maurit…").
      // _dy is where the bottom edge goes; placeMarkers subtracts the card's own height, which a portrait
      // picture makes taller, so it re-places the cards once each has loaded.
      pin._dx = 18 + i * 64 + (Math.random() * 14 - 7);
      pin._dy = -STOP_PIN_CLEARANCE - (i % 2) * 12 - Math.random() * 8;
      pin.addEventListener('load', () => { if (placeMarkers) placeMarkers(); });
      pin.style.cssText += `width:96px;border:4px solid #fff;transform:rotate(${rot}deg);`
        + `transition:transform .18s ease, box-shadow .18s ease;pointer-events:${gal ? 'auto' : 'none'};will-change:transform;`
        + (gal ? 'cursor:pointer;' : '');
      pin.onerror = () => { pin.style.display = 'none'; };
      pin.addEventListener('mouseenter', () => { pin.style.transform = 'rotate(0deg) scale(1.14)'; pin.style.zIndex = '30'; pin.style.boxShadow = '0 14px 30px rgba(0,0,0,.45)'; });
      pin.addEventListener('mouseleave', () => { pin.style.transform = `rotate(${pin._rot}deg)`; pin.style.zIndex = ''; pin.style.boxShadow = ''; });
      if (gal) pin.onclick = () => openGallery(gal, src);
      hud.appendChild(pin);
      pins.push(pin);
      // Pop each pin in (scale + fade with a little overshoot), staggered — so an added image
      // visibly lands on the map. fill:'backwards' hides it during its stagger delay.
      try {
        pin.animate([
          { transform: `rotate(${rot}deg) scale(0.3)`, opacity: 0 },
          { transform: `rotate(${rot}deg) scale(1.14)`, opacity: 1, offset: 0.65 },
          { transform: `rotate(${rot}deg) scale(1)`, opacity: 1 },
        ], { duration: 460, delay: i * 90, easing: EASE.pop, fill: 'backwards' });
      } catch (_) { /* WAAPI unavailable — pin just appears */ }
    });
    arrivalPins = pins;
    let hotspot = null;
    // A custom hotspot position (geo, so it survives zoom/pan) — set by the teacher dragging it.
    let hotspotPos = (L.hotspot && Number.isFinite(Number(L.hotspot.lng)) && Number.isFinite(Number(L.hotspot.lat)))
      ? { lng: Number(L.hotspot.lng), lat: Number(L.hotspot.lat) } : null;
    let tail = null;
    if (gal) {
      // A comic speech bubble (Bart 2026-11-23: "how do we make these buttons more comic style?"): cream
      // paper, a thick hand-inked outline, a hard ink shadow and a tail that points at the stop's dot. The
      // look is app.css .lp-stop-bubble; the tail is drawn in placeMarkers, because it follows the camera.
      tail = stopBubbleTail();
      hud.appendChild(tail.back);
      hotspot = document.createElement('button');
      hotspot.type = 'button';
      hotspot.className = 'lp-stop-bubble';
      hotspot.style.cssText += 'pointer-events:auto;cursor:pointer;touch-action:none;';
      // The button is labelled with the GALLERY title the teacher typed — it is that gallery this
      // opens. With no title it used to fall back to the landfall NAME, which put the place on the
      // map a second time right next to the line that already says it. A neutral word instead:
      // duplication reads as a mistake, and an unnamed gallery should look unnamed.
      // Text nodes only, so a teacher-typed title can never inject markup.
      const hotspotLabel = (gal && typeof gal.title === 'string' && gal.title.trim()) || 'Beelden';
      const lblSpan = document.createElement('span');
      lblSpan.textContent = hotspotLabel;
      const arrowSpan = document.createElement('span');
      arrowSpan.style.opacity = '.6';
      arrowSpan.textContent = ' ▸';
      hotspot.append(lblSpan, arrowSpan);
      hud.appendChild(hotspot);
      hud.appendChild(tail.front);
      arrivalHotspot = hotspot;
      // Pop the hotspot in just after the pins.
      try {
        hotspot.animate([
          { transform: 'scale(0.6)', opacity: 0 },
          { transform: 'scale(1.06)', opacity: 1, offset: 0.7 },
          { transform: 'scale(1)', opacity: 1 },
        ], { duration: 380, delay: 140, easing: EASE.pop, fill: 'backwards' });
      } catch (_) { /* WAAPI unavailable */ }

      // Click opens the gallery. When onHotspotMove is provided (the editor) the teacher can also DRAG
      // the button onto any part of the map; a small move threshold distinguishes a drag from a click.
      let down = null; let dragged = false;
      hotspot.addEventListener('pointerdown', (e) => {
        const r = hotspot.getBoundingClientRect();
        down = { x: e.clientX, y: e.clientY, gx: e.clientX - r.left, gy: e.clientY - r.top };
        dragged = false;
        if (onHotspotMove) { try { hotspot.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); }
      });
      hotspot.addEventListener('pointermove', (e) => {
        if (!down || !onHotspotMove) return;
        if (!dragged && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 4) { dragged = true; hotspot.style.cursor = 'grabbing'; }
        if (!dragged) return;
        const cr = map.getContainer().getBoundingClientRect();
        const c = map.unproject([e.clientX - down.gx - cr.left, e.clientY - down.gy - cr.top]);
        hotspotPos = { lng: c.lng, lat: c.lat };
        placeMarkers();
      });
      const endDrag = () => {
        if (!down) return;
        const wasDrag = dragged; down = null; dragged = false; hotspot.style.cursor = 'pointer';
        if (wasDrag && onHotspotMove && hotspotPos) { try { onHotspotMove(hotspotPos.lng, hotspotPos.lat); } catch (_) {} }
        else { openGallery(gal); }   // a plain click (no drag) opens the gallery
      };
      hotspot.addEventListener('pointerup', endDrag);
      hotspot.addEventListener('pointercancel', () => { down = null; dragged = false; hotspot.style.cursor = 'pointer'; });
    }

    // Editor: every checkpoint of this leg as a small inked diamond on the route. Click shows its card (and opens it
    // in the inspector); drag slides it along the route. Placed from its fraction, so it always sits on the line.
    const cpMarks = [];
    if (editable && ships) {
      L.cpF = checkpointFs();
      L.checkpoints.forEach((cp, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'lp-checkpoint-mark';
        b.dataset.checkpointMark = cp.id;
        b.setAttribute('aria-label', (typeof cp.title === 'string' && cp.title.trim()) || t('Checkpoint'));
        b.setAttribute('data-tooltip', onCheckpointMove ? t('Checkpoint: click to show, drag to move') : t('Checkpoint'));
        if (cpCard && cpCard.id === cp.id) b.classList.add('is-active');
        b._f = L.cpF[i];
        let down = null; let moved = false; let samples = null;
        b.addEventListener('pointerdown', (e) => {
          if (e.button) return;
          down = { x: e.clientX, y: e.clientY }; moved = false; samples = null;
          try { b.setPointerCapture(e.pointerId); } catch (_) { /* older Safari */ }
          e.preventDefault(); e.stopPropagation();
        });
        b.addEventListener('pointermove', (e) => {
          if (!down || !onCheckpointMove) return;
          if (!moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) <= 3) return;
          moved = true;
          // Slide along the leg: the nearest of a few hundred track points to the cursor, in screen pixels.
          if (!samples) {
            samples = [];
            for (let k = 0; k <= 300; k++) { const f = L.f0 + (L.f1 - L.f0) * (k / 300); const q = ships.pointAt(voyage, f); if (q) samples.push({ f, q }); }
          }
          const cr = map.getContainer().getBoundingClientRect();
          const x = e.clientX - cr.left; const y = e.clientY - cr.top;
          let best = null; let bestD = Infinity;
          samples.forEach((s) => { const p = map.project([sameCopyLng(s.q.lng), s.q.lat]); const d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < bestD) { bestD = d; best = s; } });
          if (best) { b._f = best.f; b._geo = best.q; placeMarkers(); }
        });
        const up = (persist) => {
          if (!down) return;
          const wasMoved = moved; down = null; moved = false;
          if (!persist) return;
          if (wasMoved) {
            if (b._geo) { try { onCheckpointMove(cp.id, b._geo.lng, b._geo.lat); } catch (_) { /* the host decides */ } }
            return;
          }
          showCheckpointCard(cp);
          if (onCheckpointFocus) { try { onCheckpointFocus(cp.id); } catch (_) { /* the host decides */ } }
        };
        b.addEventListener('pointerup', () => up(true));
        b.addEventListener('pointercancel', () => up(false));
        hud.appendChild(b);
        cpMarks.push(b);
      });
    }

    // Put every handle back on the line: the coordinate-anchored ones by projecting their point, the
    // derived midpoints by re-splitting the drawn line. Runs after a camera move and after each drag.
    const layoutHandles = () => {
      arrivalHandles.forEach((h) => {
        if (!h._geo) return;
        const q = map.project([sameCopyLng(h._geo.lng), h._geo.lat]);
        h.style.left = `${q.x}px`; h.style.top = `${q.y}px`;
        h._px = { x: q.x, y: q.y };
      });
      if (layoutInsertHandles) layoutInsertHandles();
    };

    // Editor: reshape THIS leg's route by hand. The DESTINATION (amber X) is always shown — drag it to
    // set where the leg ends. To route the ship AROUND land (e.g. through Gibraltar) the teacher hovers
    // the route line: a rounded "bend" handle appears under the cursor, and dragging it bends the line
    // in real time and drops a waypoint there — or, if the cursor grabbed an existing bend, moves it.
    // A leg always sails FROM the previous landfall, so its start point isn't editable here.
    if (onEndpointMove && L.def && Array.isArray(L.def.wp) && Array.isArray(route.waypoints)) {
      const startIdx = Number(L.def.wp[0]) || 0;
      const endIdx = Number(L.def.wp[1]) || 0;

      // ── Shared live-preview line: while a point is dragged, hide the fixed trail and draw the leg
      //    (re-smoothed from its raw waypoints, with the drag applied) so the route bends live. ──
      const editSrc = () => map.getSource('voyage-edit-line');
      const f0 = ships.fractionAtWaypoint(voyage, startIdx);
      const f1 = ships.fractionAtWaypoint(voyage, endIdx);
      const legRaw = () => route.waypoints.slice(startIdx, endIdx + 1).map((p) => p.slice());
      const prefixCoords = () => {   // voyage start → this leg's start, from the fixed track
        const out = []; const M = 40;
        for (let k = 0; k <= M; k++) { const g = ships.pointAt(voyage, f0 * (k / M)); if (g) out.push([g.lng, g.lat]); }
        return out;
      };
      let previewing = false;
      const beginPreview = () => {
        previewing = true;
        try { map.setLayoutProperty('voyage-trail', 'visibility', 'none'); } catch (_) {}
        try { map.setLayoutProperty('voyage-edit-line', 'visibility', 'visible'); } catch (_) {}
      };
      const updatePreview = (desc, geo) => {
        const raw = legRaw();
        if (desc.mode === 'move') raw[desc.wpIndex - startIdx] = [geo.lng, geo.lat];
        else raw.splice(desc.afterWpIndex - startIdx + 1, 0, [geo.lng, geo.lat]);
        const coords = prefixCoords().concat(smooth(raw));
        const src = editSrc();
        if (src) src.setData({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: coords } });
      };
      const endPreview = () => {
        previewing = false;
        try { map.setLayoutProperty('voyage-edit-line', 'visibility', 'none'); } catch (_) {}
        try { const s = editSrc(); if (s) s.setData({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [] } }); } catch (_) {}
        try { if (RL.enabled) map.setLayoutProperty('voyage-trail', 'visibility', 'visible'); } catch (_) {}
      };

      // ── One drag implementation, shared by every handle ────────────────────────────────────
      // Handles differ only in what they describe (move THIS waypoint / insert after THAT one) and
      // what they persist. The rest — the few pixels that separate a click from a drag, the live
      // preview, pointer capture so the drag survives leaving the dot, Esc to abandon — is the same
      // for all of them, and used to exist as two drifting copies.
      const DRAG_PX = 3;
      // Two taps this close together are a double-click. Detected from the POINTER stream, because
      // the real dblclick event can never reach a handle: pointerdown below must call
      // preventDefault() (otherwise the map pans while you drag a dot), and cancelling pointerdown
      // suppresses the compatibility mouse events — no mousedown, so no click, so no dblclick. The
      // bend handles advertised "double-click to remove" in their tooltip and did nothing at all.
      const DOUBLE_TAP_MS = 350;
      const makeDraggable = (el, { describe, commit, onDoubleTap = null, onTap = null }) => {
        let down = null; let moved = false; let desc = null; let geo = null; let lastTap = 0;

        const onKey = (e) => {
          if (e.key !== 'Escape' || !down) return;
          e.preventDefault(); e.stopPropagation();
          finish(false);
        };
        // beginPreview() HIDES the real trail and draws a temporary line in its place, so a drag
        // that never reaches finish() leaves the map with no route on it. Pointer capture usually
        // keeps the events coming to the handle, but it can fail (older Safari) or be lost when the
        // pointer leaves the window — so while a drag is live, window has the last word. Bound on
        // pointerdown and released in finish(), so nothing accumulates across the many rebuilds
        // this editor performs.
        const onWindowUp = () => finish(true);
        const onWindowCancel = () => finish(false);

        function finish(persist) {
          if (!down) return;
          const wasMoved = moved; const d = desc; const g = geo;
          down = null; moved = false; desc = null; geo = null;
          el.style.cursor = 'grab';
          holdHandles(false);
          document.removeEventListener('keydown', onKey, true);
          window.removeEventListener('pointerup', onWindowUp);
          window.removeEventListener('pointercancel', onWindowCancel);
          if (!wasMoved) {
            // A tap on the line itself (ghost or midpoint dot) drops a checkpoint there; a drag still bends.
            if (persist && onTap) { try { onTap(); } catch (_) { /* the host decides */ } return; }
            // A tap that never became a drag: the second one within DOUBLE_TAP_MS deletes.
            if (persist && onDoubleTap) {
              const now = performance.now();
              if (now - lastTap <= DOUBLE_TAP_MS) { lastTap = 0; try { onDoubleTap(); } catch (_) { /* the host decides */ } return; }
              lastTap = now;
            }

            return;
          }
          endPreview();
          layoutHandles();            // Esc (or a committed drag) snaps the dot back onto the line
          if (persist && d && g) { try { commit(d, g); } catch (_) { /* the host decides */ } }
        }

        el.addEventListener('pointerdown', (e) => {
          if (e.button) return;       // left button only; right-click belongs to the map
          desc = describe();
          if (!desc) return;
          down = { x: e.clientX, y: e.clientY }; moved = false; geo = null;
          holdHandles(true);          // released in finish(), so the set cannot fade mid-drag
          try { el.setPointerCapture(e.pointerId); } catch (_) { /* older Safari */ }
          document.addEventListener('keydown', onKey, true);
          window.addEventListener('pointerup', onWindowUp);
          window.addEventListener('pointercancel', onWindowCancel);
          e.preventDefault(); e.stopPropagation();
        });
        el.addEventListener('pointermove', (e) => {
          if (!down) return;
          if (!moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > DRAG_PX) {
            moved = true; el.style.cursor = 'grabbing'; beginPreview();
          }
          if (!moved) return;
          const cr = map.getContainer().getBoundingClientRect();
          const x = e.clientX - cr.left; const y = e.clientY - cr.top;
          const c = map.unproject([x, y]);
          geo = { lng: c.lng, lat: c.lat };
          el.style.left = `${x}px`; el.style.top = `${y}px`;
          updatePreview(desc, geo);
        });
        el.addEventListener('pointerup', () => finish(true));
        el.addEventListener('pointercancel', () => finish(false));
      };

      // ── Handle chrome: a small dot inside a much larger invisible hit box ───────────────────
      // The visible dot stays small so it doesn't hide the coastline underneath, while the button
      // around it is a comfortable target for a mouse and a finger alike.
      const HIT_PX = 28;
      const makeDot = (kind) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.voyageEndpoint = kind;   // 'bend' = an existing point · 'insert' = adds a new one
        b.style.cssText = `position:absolute;width:${HIT_PX}px;height:${HIT_PX}px;transform:translate(-50%,-50%);`
          + 'display:flex;align-items:center;justify-content:center;background:none;border:none;padding:0;'
          + 'cursor:grab;pointer-events:auto;touch-action:none;z-index:22;';
        const solid = kind === 'bend';
        const dot = document.createElement('span');
        dot.style.cssText = `width:${solid ? 13 : 11}px;height:${solid ? 13 : 11}px;border-radius:9999px;pointer-events:none;`
          + `border:${solid ? 3 : 2}px solid #fff;background:${solid ? '#3b82f6' : 'rgba(59,130,246,.55)'};`
          + 'box-shadow:0 1px 5px rgba(0,0,0,.5);transition:transform 120ms ease-out;';
        b.appendChild(dot);
        // Grow on hover so it is obvious which dot the cursor has, the way every vector editor does.
        b.addEventListener('pointerenter', () => { dot.style.transform = 'scale(1.35)'; });
        b.addEventListener('pointerleave', () => { dot.style.transform = 'scale(1)'; });
        return b;
      };

      // ── The always-on amber Destination X (the leg's landfall) ─────────────────────────────
      const destWp = route.waypoints[endIdx];
      if (Array.isArray(destWp)) {
        const h = document.createElement('button');
        h.type = 'button';
        h.dataset.voyageEndpoint = 'to';
        h.dataset.wpIndex = String(endIdx);
        h.setAttribute('data-tooltip', t("Drag to set this leg's destination"));
        h.style.cssText = 'position:absolute;transform:translate(-50%,-50%);background:none;border:none;padding:0;cursor:grab;pointer-events:auto;touch-action:none;z-index:23;line-height:0;';
        h.innerHTML = '<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" style="display:block;filter:drop-shadow(0 1px 2px rgba(0,0,0,.65))">'
          + '<path d="M5 5 19 19M19 5 5 19" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/>'
          + '<path d="M5 5 19 19M19 5 5 19" fill="none" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/></svg>'
          + '<span style="position:absolute;top:100%;left:50%;transform:translateX(-50%);margin-top:3px;background:rgba(15,23,42,.92);'
          + 'color:var(--color-primary);font-size:var(--text-2xs);font-weight:600;letter-spacing:.02em;padding:1px 7px;border-radius:9999px;white-space:nowrap;'
          + 'box-shadow:0 1px 4px rgba(0,0,0,.5);line-height:1.5;">Destination</span>';
        h._geo = { lng: destWp[0], lat: destWp[1] };
        makeDraggable(h, {
          describe: () => ({ mode: 'move', wpIndex: endIdx }),
          commit: (d, g) => onEndpointMove(d.wpIndex, g.lng, g.lat),
        });
        hud.appendChild(h);
        arrivalHandles.push(h);
      }

      // ── A permanent dot on every bend this leg already has ─────────────────────────────────
      // These used to appear only while the cursor was within 12px of the line, so a teacher had no
      // way to know the route was editable — and the hit test ran against the un-wobbled track, so
      // hovering the line they could see often revealed nothing at all.
      for (let w = startIdx + 1; w < endIdx; w++) {
        const wp = route.waypoints[w];
        if (!Array.isArray(wp)) continue;
        const h = makeDot('bend');
        h.dataset.voyageHandle = 'vertex';
        h.dataset.wpIndex = String(w);
        h.setAttribute('data-tooltip', onWaypointRemove ? t('Drag to move · double-click to delete') : t('Drag to move this bend'));
        h._geo = { lng: wp[0], lat: wp[1] };
        makeDraggable(h, {
          describe: () => ({ mode: 'move', wpIndex: w }),
          commit: (d, g) => onEndpointMove(d.wpIndex, g.lng, g.lat),
        });
        if (onWaypointRemove) {
          h.addEventListener('dblclick', (e) => {
            e.preventDefault(); e.stopPropagation();
            try { onWaypointRemove(w); } catch (_) { /* the host decides */ }
          });
        }
        hud.appendChild(h);
        arrivalHandles.push(h);
      }

      // ── A faded dot half way along every segment: drag it to add a bend there ───────────────
      const MIN_RUN_PX = 36;   // below this a midpoint dot would just crowd its neighbours
      const insertHandles = [];
      // The leg as it is DRAWN (wobble and all), in screen pixels — the single source of truth for
      // where a handle belongs and for what the cursor is pointing at.
      const legScreenPts = () => {
        const a = Math.max(0, vertexIndexOfWaypoint(startIdx));
        const b = Math.min(drawnCoords.length - 1, vertexIndexOfWaypoint(endIdx));
        if (!(b > a)) return [];
        return drawnCoords.slice(a, b + 1).map(([lng, lat]) => map.project([sameCopyLng(lng), lat]));
      };
      const legWaypointPts = () => {
        const out = [];
        for (let w = startIdx; w <= endIdx; w++) {
          const p = route.waypoints[w];
          if (Array.isArray(p)) out.push(map.project([sameCopyLng(p[0]), p[1]]));
        }
        return out;
      };
      // Click the line: a checkpoint lands there. Drag it: the route bends. One dot, two gestures.
      const lineTip = onCheckpointAdd ? t('Click to add a checkpoint, drag to bend the route') : t('Drag to bend the route around land');
      const tapAt = (dot) => (onCheckpointAdd ? () => {
        if (!dot._px) return;
        const c = map.unproject([dot._px.x, dot._px.y]);
        onCheckpointAdd(c.lng, c.lat);
      } : null);
      for (let w = startIdx; w < endIdx; w++) {
        const h = makeDot('insert');
        h.dataset.voyageHandle = 'midpoint';
        h.dataset.afterWpIndex = String(w);
        h.setAttribute('data-tooltip', lineTip);
        makeDraggable(h, {
          describe: () => ({ mode: 'insert', afterWpIndex: w }),
          commit: (d, g) => onWaypointInsert && onWaypointInsert(d.afterWpIndex, g.lng, g.lat),
          onTap: tapAt(h),
        });
        hud.appendChild(h);
        insertHandles.push(h);
      }

      // ── Grab the line anywhere: a ghost dot rides the route under the cursor ────────────────
      const GRAB_PX = 18;   // how close the cursor must be to the drawn line
      const ghost = makeDot('insert');
      ghost.dataset.voyageHandle = 'ghost';
      ghost.setAttribute('data-tooltip', lineTip);
      ghost.style.display = 'none';
      let ghostDesc = null;
      makeDraggable(ghost, {
        describe: () => ghostDesc,
        commit: (d, g) => onWaypointInsert && onWaypointInsert(d.afterWpIndex, g.lng, g.lat),
        onTap: tapAt(ghost),
      });
      hud.appendChild(ghost);

      /** Which waypoint precedes vertex `i` of the leg's drawn polyline. */
      const waypointBefore = (i) => {
        const per = RL.curve === 'straight' ? 1 : SAMPLES_PER_SEGMENT;
        return Math.max(startIdx, Math.min(endIdx - 1, startIdx + Math.floor(i / per)));
      };
      /** True when (px, py) is already inside a real handle's hit box — that handle wins. */
      const overHandle = (px, py) => arrivalHandles.concat(insertHandles, cpMarks).some((h) => {
        if (!h._px || h.style.display === 'none') return false;
        return Math.abs(h._px.x - px) <= HIT_PX / 2 && Math.abs(h._px.y - py) <= HIT_PX / 2;
      });
      const hideGhost = () => { ghost.style.display = 'none'; ghostDesc = null; };

      legHoverMove = (e) => {
        if (previewing) return;
        // Never pop the ghost while a button is held — the teacher is panning the map or dragging
        // another handle, and a dot appearing under the cursor would hijack it.
        if ((e.originalEvent && e.originalEvent.buttons) || overHandle(e.point.x, e.point.y)) { hideGhost(); return; }
        const hit = nearestPointOnPolyline(e.point.x, e.point.y, legScreenPts());
        if (!hit || hit.d > GRAB_PX) { hideGhost(); return; }
        ghost.style.left = `${hit.x}px`; ghost.style.top = `${hit.y}px`; ghost.style.display = 'flex';   // not '': that drops the inline flex and squashes the dot into a bar
        ghost._px = { x: hit.x, y: hit.y };
        ghostDesc = { mode: 'insert', afterWpIndex: waypointBefore(hit.index) };
      };
      legHoverHide = () => { if (!previewing) hideGhost(); };
      map.on('mousemove', legHoverMove);
      map.on('zoom', legHoverHide);
      map.on('movestart', legHoverHide);

      // Midpoints are derived from the projected line, so they are re-placed after every camera move.
      layoutInsertHandles = () => {
        const runs = splitByWaypoints(legScreenPts(), legWaypointPts());
        insertHandles.forEach((h, i) => {
          const run = runs[i];
          const mid = run ? midpointAlong(run.pts) : null;
          if (!mid || mid.length < MIN_RUN_PX) { h.style.display = 'none'; h._px = null; return; }
          h.style.display = 'flex'; h.style.left = `${mid.x}px`; h.style.top = `${mid.y}px`;
          h._px = { x: mid.x, y: mid.y };
        });
      };

      // Every handle now exists, so give the freshly built set the CURRENT hover state. This editor
      // rebuilds on every live route edit, and without this a rebuild while the cursor is resting on
      // the route would flash all of them back on over the landfall photographs.
      paintHandles();
    }

    placeMarkers = () => {
      const p = map.project([sameCopyLng(L.end.lng), L.end.lat]);
      pins.forEach((pin) => { pin.style.left = `${p.x + pin._dx}px`; pin.style.top = `${p.y + pin._dy - (pin.offsetHeight || 72)}px`; });
      if (hotspot) {
        if (hotspotPos) {
          const hp = map.project([sameCopyLng(hotspotPos.lng), hotspotPos.lat]);
          hotspot.style.left = `${hp.x}px`; hotspot.style.top = `${hp.y}px`;
        } else {
          hotspot.style.left = `${p.x + 46}px`; hotspot.style.top = `${p.y + 12}px`;
        }
        if (tail) tail.draw(hotspot, p);
      }
      cpMarks.forEach((b) => {
        const q = checkpointPx(b._f);
        if (!q) return;
        b.style.left = `${q.x}px`; b.style.top = `${q.y}px`;
        b._px = { x: q.x, y: q.y };
      });
      layoutHandles();
    };
    placeMarkers();
    map.on('move', placeMarkers);
  };

  // Landfall: build the HUD, then the arrival extras — the date chip, the faded-in place name, and
  // (only on a deep-link) the reopened gallery modal.
  // Landfall coastline draw-on (AUTO fog-of-war only): the reached region's coast was blank sea until
  // now, so sweep it on with an SVG stroke-dashoffset (offset-path) + fade, ≤4s scaled to its length.
  const buildCoastDrawOn = (endLng, endLat) => {
    clearCoastDrawOn();
    if (!MO.fog_auto) return;
    const token = legToken;   // a leg switch mid-fetch cancels this draw-on
    loadCoastGeo().then((geo) => {
      if (token !== legToken || !MO.fog_auto || !geo || !geo.features) return;
      drawCoastFrom(geo.features, endLng, endLat);
    }).catch(() => { /* coastline unavailable */ });
  };

  // Stitch unordered coastline segments into ordered polylines by shared endpoints (Natural-Earth
  // splits the coast at feature/tile edges, but the endpoints match exactly). → the island's ring.
  const stitchCoast = (segments) => {
    const K = (p) => `${Math.round(p[0] * 1000)}_${Math.round(p[1] * 1000)}`;
    const byEnd = new Map();
    const add = (k, seg) => { const a = byEnd.get(k); if (a) a.push(seg); else byEnd.set(k, [seg]); };
    segments.forEach((seg) => { if (seg.length >= 2) { add(K(seg[0]), seg); add(K(seg[seg.length - 1]), seg); } });
    const used = new Set();
    const out = [];
    segments.forEach((seed) => {
      if (used.has(seed) || seed.length < 2) return;
      used.add(seed);
      let chain = seed.slice();
      // grow forward from the tail, then backward from the head, following matching endpoints
      for (const dir of [1, -1]) {
        let grow = true;
        while (grow) {
          grow = false;
          const anchor = dir === 1 ? chain[chain.length - 1] : chain[0];
          for (const seg of (byEnd.get(K(anchor)) || [])) {
            if (used.has(seg)) continue;
            const atStart = K(seg[0]) === K(anchor);
            const piece = atStart ? seg.slice(1) : seg.slice(0, -1).reverse();
            chain = dir === 1 ? chain.concat(piece) : piece.concat(chain);
            used.add(seg); grow = true; break;
          }
        }
      }
      out.push(chain);
    });
    return out;
  };

  const drawCoastFrom = (feats, endLng, endLat) => {
    if (!feats.length) return;
    // Collect coast segments within ~5° of the landfall. Antimeridian-safe: distances compared in the
    // wrapped [-180,180] frame (Tonga ≈ 184.8°E lives at -175.2 in the coastline data).
    const wrap = (l) => ((l + 180) % 360 + 360) % 360 - 180;
    const cLng = wrap(endLng), R = 5;
    const near = (lng, lat) => { let dl = Math.abs(wrap(lng) - cLng); if (dl > 180) dl = 360 - dl; return dl <= R && Math.abs(lat - endLat) <= R; };
    const segs = [];
    for (const f of feats) {
      const g = f.geometry; if (!g) continue;
      const lines = g.type === 'MultiLineString' ? g.coordinates : (g.type === 'LineString' ? [g.coordinates] : []);
      for (const line of lines) if (Array.isArray(line) && line.some((c) => near(c[0], c[1]))) segs.push(line);
      if (segs.length > 500) break;
    }
    if (!segs.length) return;

    // Stitch → ordered rings, then find the vertex nearest the landing point (where the ship arrived).
    const rings = stitchCoast(segs);
    let best = null;
    for (const ring of rings) {
      for (let i = 0; i < ring.length; i++) {
        let dl = Math.abs(wrap(ring[i][0]) - cLng); if (dl > 180) dl = 360 - dl;
        const d = dl * dl + (ring[i][1] - endLat) ** 2;
        if (!best || d < best.d) best = { ring, i, d };
      }
    }
    if (!best) return;
    const ring = best.ring; const s = best.i;
    const closed = ring.length > 3 && Math.abs(ring[0][0] - ring[ring.length - 1][0]) < 1e-6 && Math.abs(ring[0][1] - ring[ring.length - 1][1]) < 1e-6;
    // If the reached land is an ISLAND (a closed loop, or endpoints nearly meeting), un-fog its whole
    // interior so the land fill shows under the drawn coast — not just the 450 km sailed corridor.
    const nearlyClosed = closed || (ring.length > 8 && Math.hypot(ring[0][0] - ring[ring.length - 1][0], ring[0][1] - ring[ring.length - 1][1]) < 1.5);
    if (nearlyClosed && fog && typeof fog.revealRegion === 'function') { try { fog.revealRegion(ring); } catch (_) { /* fog not ready */ } }
    const N = ring.length;
    const segLen = (a, b) => { let dl = Math.abs(wrap(a[0]) - wrap(b[0])); if (dl > 180) dl = 360 - dl; return Math.hypot(dl, b[1] - a[1]); };

    // Two arcs sweeping OUTWARD from the landing point — one each way around the coast. Capped so a
    // continental landfall draws only a local stretch (an island draws its whole ring).
    const MAX_DEG = 16;
    const buildArc = (dir) => {
      const pts = [ring[s]]; let acc = 0; let i = s;
      for (let step = 0; step < N; step++) {
        let ni = i + dir;
        if (closed) ni = ((ni % N) + N) % N;
        else if (ni < 0 || ni >= N) break;
        if (ni === s) break;                       // came all the way round
        acc += segLen(ring[i], ring[ni]);
        pts.push(ring[ni]);
        if (acc > MAX_DEG) break;
        i = ni;
      }
      return pts;
    };
    const arcsPts = [buildArc(1), buildArc(-1)].filter((p) => p.length >= 2);
    if (!arcsPts.length) return;

    // Render the reveal as a MAP line layer (geo coordinates) at the SHORE level — below the trail,
    // ship, labels and the whole DOM HUD — so it composites with the map exactly like the real coast
    // and can never overlay the pins / hotspot / place names. An amber front sweeps out from the
    // landing point along each arc, leaving the dark coast behind; ease-IN (slow build → speeds up),
    // and the tinier the island the longer the amber lingers.
    // The sweep itself lives in map/border-sweep.js — the Time-Map runs the same light around a
    // territory's border when you click it, and one gesture should have one implementation. What
    // differs is only what is left behind: here the drawn coastline, there nothing.
    const DARK = (() => { try { return map.getPaintProperty('coast-bold', 'line-color'); } catch (_) { return '#211809'; } })() || '#211809';
    const SRC = 'voyage-coast-draw';
    coastDrawOn = {
      srcId: SRC,
      ...sweepBorder(map, {
        id: SRC,
        lines: arcsPts,
        trail: DARK,
        beforeId: ['voyage-trail', 'voyage-ships', 'lesson-labels'].find((l) => map.getLayer(l)),
      }),
    };
  };

  const showArrival = (token) => {
    if (token !== legToken) return;
    setChip(L.arriveMs, L.stop ? L.stop.place : '');
    buildArrivalHud();
    // Fade the landfall's place name in now that the ship has arrived here (nearest label to the
    // leg's endpoint). Cumulative — earlier landfalls stay revealed as the voyage continues.
    try { inst.revealLabelNear(L.end.lng, L.end.lat); } catch (_) { /* labels not ready */ }
    // Keep the waypoint titles on top every time a landfall reveals one (the leg-play flow can re-lift
    // the historical-city layers above them).
    try { if (map.getLayer('lesson-labels')) map.moveLayer('lesson-labels'); } catch (_) { /* noop */ }
    // Auto fog-of-war: draw the just-reached coastline on (offset-path sweep + fade).
    try { buildCoastDrawOn(L.end.lng, L.end.lat); } catch (_) { /* coastline not ready */ }
    // A stop with something in it opens by itself on arrival in the player (Bart 2026-11-26: "why not automatically open
    // it, students don't expect to click when they are checking it out, and teachers don't expect either").
    // A beat first, so the class sees where they landed and the pictures land on the map; the bubble stays
    // to open it again. A stop switched off, or with nothing in it, opens nothing. Only on ARRIVAL: a live
    // edit in the editor (refreshArrivalContent) rebuilds the pins without reopening anything.
    // Not in the editor (Bart 2026-11-26): there arriving is the teacher SELECTING a stop to work on, and a
    // gallery over the map is in the way. The bubble on the map previews it there, and an "Edit scene"
    // deep-link that left it open (openGalleryOnArrive) still reopens it.
    const gal = stopButtonOn(L.gallery, L.stopImages) && (!editable || openGalleryOnArrive) ? galleryData() : null;
    if (gal) {
      const wait = openGalleryOnArrive ? 0 : STOP_OPEN_DELAY_MS;
      openGalleryOnArrive = false;
      setTimeout(() => {
        if (token !== legToken || galleryClose || inOverview) return;   // moved on, or already open
        // The player's panel closes itself; the editor's deep-link reopen stays until the teacher closes it.
        try { openGallery(gal, null, { autoMs: editable ? 0 : stopPanelMs(gal) }); } catch (_) { /* gallery not ready */ }
      }, wait);
    }
    if (onArrived) onArrived();
  };

  const sail = (token) => {
    // The crossing's length is the scene timeline's sail clip when the teacher set one (anim/sail-clip.js).
    const durationMs = L.sailMs > 0 ? L.sailMs : defaultSailSeconds(L.def.depart, L.def.arrive) * 1000;
    sailClock.reset();
    slowLost = 0; slowSince = 0; cpHold = false;
    if (paused) sailClock.pause();   // a leg that starts while paused waits at its departure point
    sailing = true;
    const step = () => {
      if (token !== legToken) { sailing = false; sailStep = null; return; }
      const p = Math.min(1, sailElapsed() / durationMs);
      const eased = smoothstep(p);
      const f = L.f0 + eased * (L.f1 - L.f0);
      ships.setTourProgress(voyage, f);
      const pos = ships.pointAt(voyage, f);
      updateTrail(f, pos);   // line ends AT the traveller, not somewhere behind it
      passCheckpoints(f);
      if (fog) fog.revealTo(f);
      // Follow the ship at the slider-controlled zoom (L.followZoom). "Dolly in on arrival" adds a
      // little extra zoom over the last 40% of the crossing as the ship makes landfall.
      const arrivalIn = MO.cam_dolly_arrival ? ARRIVAL_ZOOM_DELTA * smoothstep(Math.max(0, (eased - 0.6) / 0.4)) : 0;
      // While the scene's own camera keys are still playing, they frame the shot; the follow camera waits.
      if (L.holdMs + sailClock.elapsed() >= L.cameraUntilMs) map.jumpTo({ center: [pos.lng, pos.lat], zoom: L.followZoom + arrivalIn, pitch: 0 });
      setChip(L.departMs + eased * (L.arriveMs - L.departMs), null);
      if (p < 1) { raf = requestAnimationFrame(step); } else { sailing = false; sailStep = null; showArrival(token); }
    };
    sailStep = step;
    // Paused before this leg even got going (the student hit pause during the camera glide):
    // hold the ship at the departure point until resume re-arms the loop.
    if (paused) return;
    raf = requestAnimationFrame(step);
  };

  const begin = (token) => {
    if (token !== legToken) return;
    ships.setTourProgress(voyage, L.f0);
    setChip(L.departMs, 'Vertrek');
    if (skipAnim) {
      ships.setTourProgress(voyage, L.f1);
      updateTrail(L.f1, ships.pointAt(voyage, L.f1));
      // Reveal the fog corridor for the WHOLE sailed leg too — otherwise the route trail past the
      // leg's start stays buried under intact fog (the editor preview jumps to arrival without
      // sailing, so nothing else advances the reveal). Matches what the animated sail() does.
      if (fog) fog.revealTo(L.f1, { force: true });
      map.jumpTo({ center: [L.end.lng, L.end.lat], zoom: L.followZoom, pitch: 0 });
      // Nothing sails past the checkpoints here (reduced motion jumps to the landfall), so the class gets each
      // one as a bubble on the route to open instead. The editor draws its own markers.
      if (!editable && !preview) {
        L.checkpoints.forEach((cp, i) => {
          if (L.cpShown.has(i) || !checkpointHasContent(cp)) return;
          L.cpShown.add(i);
          addCheckpointBubble(cp, L.cpF[i]);
        });
      }
      showArrival(token);
      return;
    }
    sail(token);
  };

  // Play one leg on the EXISTING map — no rebuild, just ease the camera over and sail.
  const runLeg = (leg, { intro = false, holdMs = 0, sailMs = 0, cameraUntilMs = 0, stopImages = [], gallery = null, hotspot = null, checkpoints = [] } = {}) => {
    inOverview = false;   // back on a single leg: its landfall is draggable again
    clearOverview();      // a journey still sailing on the overview must not drive this leg's ship
    finishJourney();
    setStopNames(true);   // the overview stood the map's lettered stop names down
    const token = ++legToken;      // cancels any in-flight sail/timer from the previous leg
    if (raf) { cancelAnimationFrame(raf); raf = null; }
    sailStep = null;               // the previous leg's frame callback must never be resumed
    clearLegHud();

    const legDef = route.legs[leg];
    if (!legDef) return;
    ships.setYear(new Date(Date.parse(legDef.depart)).getUTCFullYear());
    const f0 = ships.fractionAtWaypoint(voyage, legDef.wp[0]);
    const f1 = ships.fractionAtWaypoint(voyage, legDef.wp[1]);
    const start = ships.pointAt(voyage, f0);
    const end = ships.pointAt(voyage, f1);
    // The stop's landfall name: the teacher-editable voyage_def leg title wins over the catalog pack,
    // so the date chip / label reflect what they typed. (Gallery title stays separate.)
    const packStop = pack.legs?.[leg]?.stop || null;
    const legTitle = (route.legs?.[leg] && typeof route.legs[leg].title === 'string') ? route.legs[leg].title.trim() : '';
    const legStop = legTitle ? Object.assign({}, packStop, { place: legTitle, title: legTitle }) : packStop;
    L = {
      def: legDef, stop: legStop,
      departMs: Date.parse(legDef.depart), arriveMs: Date.parse(legDef.arrive),
      f0, f1, start, end, stopImages: stopImages || [], gallery: gallery || null, hotspot: hotspot || null,
      followZoom: voyageFollowZoom(MO.ocean_zoom),   // GLOBAL slider, not an auto-fit of the leg span
      holdMs: Math.max(0, Number(holdMs) || 0), sailMs: Math.max(0, Number(sailMs) || 0), cameraUntilMs: Math.max(0, Number(cameraUntilMs) || 0),
      checkpoints: checkpointsOf(checkpoints), cpF: [], cpShown: new Set(),
    };
    L.cpF = checkpointFs();

    ships.setTourProgress(voyage, f0);
    if (fog) {
      fog.setVisible?.(true);                     // back on after an itinerary scene turned it off
      fog.revealTo(f0, { force: true });          // cumulative: reveals everything sailed up to here
    }
    updateTrail(f0, ships.pointAt(voyage, f0));

    if (holdMs > 0 && !skipAnim) {
      // The scene's own camera keys are playing the opening (timeline): leave the camera to them and
      // set sail when they are done.
      setChip(L.departMs, pack.title || '');
      setTimeout(() => { if (token === legToken) begin(token); }, holdMs);
    } else if (intro && !skipAnim) {
      // Only the very first leg gets the "from space" dive-in.
      map.jumpTo({ center: [start.lng, start.lat], zoom: INTRO_ZOOM, pitch: 0 });
      setChip(L.departMs, pack.title || '');
      setTimeout(() => {
        if (token !== legToken) return;
        map.easeTo({ center: [start.lng, start.lat], zoom: L.followZoom, pitch: 0, duration: 3200, essential: true });
        map.once('moveend', () => { if (token === legToken) begin(token); });
      }, 900);
    } else if (skipAnim) {
      begin(token);
    } else if (!revealed) {
      // Nobody has seen the map yet, so there is nothing to glide FROM: be at the departure.
      map.jumpTo({ center: [start.lng, start.lat], zoom: L.followZoom, pitch: 0 });
      begin(token);
    } else {
      // Smooth glide to the new leg's departure, THEN sail — no jump/re-fit between scenes.
      map.easeTo({ center: [start.lng, start.lat], zoom: L.followZoom, pitch: 0, duration: LEG_EASE_MS, essential: true });
      map.once('moveend', () => { if (token === legToken) begin(token); });
    }
  };

  let lastPlayed = null;   // so hideOverview() can return the camera to the leg it left
  const playLeg = (leg, opts = {}) => {
    const n = Number(leg) || 0;
    lastPlayed = { leg: n, opts };
    inOverview = false;   // the other half of the same race: a leg is a leg from the moment it is asked for
    if (!ready) { pendingLeg = { leg: n, opts }; return; }
    runLeg(n, opts);
  };

  const whenReady = (fn) => {
    if (map.isStyleLoaded() || map.loaded()) { fn(); return; }
    map.once('load', fn);
  };
  whenReady(() => {
    ships = addVoyageShips(map, { beforeId: undefined, only: voyage, ambient: false, flagshipOnly: true, def: route, shipScale: Number(MO.ship_scale) || 1, shipAnchored: MO.ship_anchored !== false, motion: motionAmount(MO.motion) });
    window.__voyageShips = ships;   // dev tooling + Playwright, same hook the Time-Map exposes
    // The ship is a 3D custom layer added last, so it would otherwise sit ON TOP of the place names.
    // Lift every text label above it so a landfall name (e.g. "La Gomera") reads over the ship.
    ['lesson-labels', 'city-labels', 'hcity-label'].forEach((id) => { if (map.getLayer(id)) { try { map.moveLayer(id); } catch (_) { /* noop */ } } });
    // Fog colour: the style decides. Usually that is the sea (undiscovered world is blank paper on a
    // drawn atlas), but Satellite asks for black — see MAP_STYLES.fog in lesson-map.js. Falls back
    // to the map's own background if an older instance has no fogColor().
    const readWater = () => {
      try { return (inst.fogColor && inst.fogColor()) || map.getPaintProperty('bg', 'background-color'); } catch (_) { return null; }
    };
    // Fog is driven ENTIRELY by the lesson's editable painted regions (game_config.voyage_fog).
    // The catalog's `unknown` is only a SEED — copied into voyage_fog at lesson-build time — so a
    // teacher can reshape or delete every masked area instead of fighting a baked-in polygon.
    fog = addVoyageFog(map, {
      unknown: [...PAINTED], beforeId: 'voyage-ships', samplePoint: (t) => ships.pointAt(voyage, t), waterColor: readWater(),
      auto: !!MO.fog_auto, knownBoxes: fogKnownBoxes, worldBox: fogWorldBox,
    });
    // Warm every tile this voyage can show (warmRoute). The player has usually done it already,
    // during the scenes before (warmVoyageTiles); then every URL is known and this asks for nothing.
    warmRoute(map, route, MO, { views, intro });

    // Repaint the map to the chosen palette IN PLACE (never a re-mount), then follow it with the
    // fog: undiscovered sea is painted in the style's water colour, so it has to be read after.
    // Route trail line — sits just above the land/coast but BELOW every text label, so place names
    // (and city names) read cleanly on top of the sailed route instead of being struck through.
    // Anchor before the first label layer that exists; fall back to below the fleet.
    // Always build the trail layer (visibility follows RL.enabled) so the route line can be toggled
    // and restyled LIVE via setRouteLine() — no re-mount when the teacher tweaks colour/width/style.
    if (!map.getSource('voyage-trail')) {
      // Anchor the trail BELOW the 3D ship so the sailed line runs under the hull (not over the deck).
      // The label layers are moved to the very top earlier, so anchoring before them would place the
      // trail ABOVE the ship — anchor before voyage-ships explicitly, falling back to the labels.
      const trailBefore = map.getLayer('voyage-ships')
        ? 'voyage-ships'
        : ['city-labels', 'lesson-labels', 'hcity-label'].find((l) => map.getLayer(l));
      // lineMetrics:true so the trail can fade along its length (line-gradient / line-progress).
      map.addSource('voyage-trail', { type: 'geojson', lineMetrics: true, data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [] } } });
      map.addLayer({
        id: 'voyage-trail', type: 'line', source: 'voyage-trail',
        layout: { 'line-cap': 'round', 'line-join': 'round', visibility: RL.enabled ? 'visible' : 'none' },
        // line-gradient fades the sailed path from a low floor (oldest) to full at the ship (newest).
        // line-color is ignored while a gradient is set; line-opacity still scales the whole line.
        paint: { 'line-gradient': trailGradient(0), 'line-opacity': Number(RL.opacity), 'line-width': Number(RL.thickness), 'line-offset': trailOffset() },
      }, trailBefore);
      redrawTrailGeometry();   // draw the whole route once; updateTrail() only reveals it
    }
    // Editor-only: a transient preview of the CURRENT leg while the teacher drags a bend on it. The
    // real trail is fixed until the drop persists + re-mounts, so during the drag we hide it and draw
    // this line following the cursor — the route visibly bends in real time. Empty (hidden) at rest.
    if (editable && !map.getSource('voyage-edit-line')) {
      const editBefore = map.getLayer('voyage-ships')
        ? 'voyage-ships'
        : ['city-labels', 'lesson-labels', 'hcity-label'].find((l) => map.getLayer(l));
      map.addSource('voyage-edit-line', { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [] } } });
      map.addLayer({
        id: 'voyage-edit-line', type: 'line', source: 'voyage-edit-line',
        layout: { 'line-cap': 'round', 'line-join': 'round', visibility: 'none' },
        paint: { 'line-color': RL.color, 'line-opacity': 1, 'line-width': Number(RL.thickness), 'line-offset': trailOffset() },
      }, editBefore);
    }
    // Editor-only: a visible amber wash + dashed outline over the teacher-painted regions. The real
    // fog is water-coloured (invisible over sea), so without this the teacher gets no feedback on
    // what they masked — and nothing to aim the eraser at. Rendered ABOVE the fog/ships.
    if (editable && !map.getSource('voyage-paint')) {
      map.addSource('voyage-paint', { type: 'geojson', data: paintFC() });
      map.addLayer({
        id: 'voyage-paint-fill', type: 'fill', source: 'voyage-paint',
        paint: { 'fill-color': '#f59e0b', 'fill-opacity': 0.22 },
      });
      map.addLayer({
        id: 'voyage-paint-line', type: 'line', source: 'voyage-paint',
        layout: { 'line-join': 'round' },
        paint: { 'line-color': '#f59e0b', 'line-opacity': 0.85, 'line-width': 1.5, 'line-dasharray': [2, 2] },
      });
    }
    // Apply the lesson's per-element label/city/border style overrides once the base layers exist.
    try { inst.setDetailStyle(MO); } catch (_) { /* map style not ready */ }
    // Waypoint titles (landfall place names) sit ABOVE everything — fog, ship, trail, city names,
    // graticule, paint wash and the historical-city dots/labels. Re-lift lesson-labels to the very top
    // as the LAST step (after setDetailStyle, which itself re-lifts the hcity layers). Never covered.
    try { if (map.getLayer('lesson-labels')) map.moveLayer('lesson-labels'); } catch (_) { /* noop */ }
    ready = true;
    if (pendingLeg) { runLeg(pendingLeg.leg, pendingLeg.opts); pendingLeg = null; }
    if (pendingOverview) { renderOverview(pendingOverview); pendingOverview = null; }
    // Two frames: one for MapLibre to draw what was just added, one for it to reach the screen.
    if (!revealed) requestAnimationFrame(() => requestAnimationFrame(reveal));
  });

  // ── Overview: the whole voyage on one screen ──────────────────────────────
  // Everything here is DERIVED from the route, never authored, so adding a leg or dragging a
  // waypoint updates the itinerary automatically.
  // The numbered stops are drawn by the shared itinerary module — the same one a plain map block
  // uses (resources/js/map-itinerary.js). A voyage adds the route line between them; the pins,
  // their placement and their reveal are identical, so they live in one place.
  let overviewItinerary = null;
  let overviewRaf = null;   // the route-drawing animation, so leaving the scene stops it

  /**
   * The number a stop wears on the itinerary.
   *
   * Stop 1 is the first place the voyage ARRIVES at, so the port it leaves from carries no number:
   * it is where stop 1 sails from, and it is not a scene in the lesson either. The itinerary in the
   * inspector counts the same way (Step3SceneConfigurator::voyageStops) — a class counting stops on
   * the map and a teacher reading the list must get the same answer.
   *
   * A voyage that comes home does not arrive at a NEW place: Tasman's last leg ends where his first
   * began, so that pin reuses the departure port's spot rather than adding a place to the count.
   */
  const stopNumbers = (stops) => stops.map((s, i) => (s.leg === undefined ? null : i));

  /** Every stop in sailing order: the departure point, then each leg's arrival waypoint. */
  const overviewStops = () => {
    const nameFor = (legIdx) => {
      const hit = LL.find((x) => Number(x.leg) === legIdx);
      return (hit && hit.text) ? String(hit.text) : '';
    };
    const stops = [];
    const first = route.waypoints[route.legs[0].wp[0]];
    if (first) stops.push({ lng: first[0], lat: first[1], name: nameFor(-1), date: route.legs[0].depart, index: 0 });
    route.legs.forEach((leg, i) => {
      const wp = route.waypoints[leg.wp[1]];
      if (wp) stops.push({ lng: wp[0], lat: wp[1], name: nameFor(i), date: leg.arrive, leg: i, index: stops.length });
    });
    return stops;
  };

  const clearOverview = () => {
    if (overviewRaf) { cancelAnimationFrame(overviewRaf); overviewRaf = null; }
    try { overviewItinerary?.destroy(); } catch (_) { /* already gone */ }
    overviewItinerary = null;
  };

  /**
   * The whole-voyage preset (Bart 2026-11-21: "make a preset so we can show the whole route animated"): the traveller
   * sails every leg in order on the fitted map, the line drawn behind it, a short pause at each landfall as its number
   * appears. A long leg gets more of the time than a short one, but not in proportion (the square root of its share),
   * so a ten-day ride to Jerusalem is still something you can watch. Returns the first rAF step.
   */
  /**
   * When each leg of the whole voyage sails, in ms from the traveller setting off. A long leg gets more of the time than
   * a short one, but not in proportion (the square root of its share), so a ten-day ride to Jerusalem is still something
   * you can watch; a short hold at each landfall as its number appears.
   */
  const journeySchedule = (totalMs) => {
    const legs = (route.legs || []).map((leg, i) => {
      const a = ships.fractionAtWaypoint(voyage, Number(leg.wp?.[0]) || 0);
      const b = ships.fractionAtWaypoint(voyage, Number(leg.wp?.[1]) || 0);
      return { i, a, b, w: Math.sqrt(Math.max(1e-4, b - a)) };
    }).filter((l) => l.b > l.a);
    const holdMs = legs.length ? Math.min(600, totalMs * 0.25 / legs.length) : 0;
    const moveMs = Math.max(200, totalMs - holdMs * legs.length);
    const wsum = legs.reduce((n, l) => n + l.w, 0);
    let t0 = 0;
    for (const l of legs) { l.start = t0; l.ms = moveMs * l.w / wsum; t0 += l.ms + holdMs; }
    return { legs, endMs: t0 };
  };

  /** Where the journey is `el` ms after setting off: the traveller's track fraction and the legs it has landed from. */
  const journeyAt = ({ legs }, el) => {
    if (!legs.length) return { f: 1, landed: [] };
    const landed = [];
    let f = legs[legs.length - 1].b;
    for (const l of legs) {
      if (el < l.start) { f = l.a; break; }
      if (el < l.start + l.ms) { f = l.a + smoothstep((el - l.start) / l.ms) * (l.b - l.a); break; }
      landed.push(l.i);
    }
    return { f, landed };
  };

  /** Put the traveller, the line behind it and the stops it has reached where the journey is at `el` ms. */
  const showJourneyAt = (sched, el, stops, numberStops) => {
    const { f, landed } = journeyAt(sched, el);
    try { ships.setTourProgress(voyage, f); } catch (_) { /* fleet gone */ }
    updateTrail(f, ships.pointAt(voyage, f));
    // The home port is there from the start: the voyage begins at it.
    if (numberStops) stops.forEach((s, k) => { if (s.leg === undefined || landed.includes(s.leg)) overviewItinerary?.reveal(k); });
  };

  /**
   * The whole-voyage preset (Bart 2026-11-21: "make a preset so we can show the whole route animated"), which is also the
   * itinerary's journey clip on the timeline (anim/sail-clip.js): the traveller waits at home `delayMs`, then sails every
   * leg in order on the fitted map in `totalMs`, the line drawn behind it, each landfall numbering as it lands. Returns
   * the first rAF step.
   */
  const sailWholeVoyage = (totalMs, stops, numberStops, delayMs = 0) => {
    const sched = journeySchedule(totalMs);
    if (!sched.legs.length) return () => { updateTrail(1); finishJourney(); };
    const clock = frameClock();
    const step = (now) => {
      const el = clock(now) - delayMs;
      showJourneyAt(sched, Math.max(0, el), stops, numberStops);
      overviewRaf = el < sched.endMs ? requestAnimationFrame(step) : null;
      if (!overviewRaf) finishJourney();
    };
    return step;
  };

  const renderOverview = ({ animate = true, play = false, anim: sceneAnim = null, seconds = 0 } = {}) => {
    clearOverview();
    if (!play) finishJourney();   // redrawn without the sail (a route edit, the scene again): the journey is over
    inOverview = true;
    setStopNames(false);
    try { buildArrivalHud(); } catch (_) { /* nothing to clear yet */ }   // drop the parked leg's handles
    const stops = overviewStops();
    if (!stops.length) return;

    // No fog over the itinerary: it exists to show every leg and every numbered stop at once, and a
    // mask sized to what the crew had discovered by leg 1 would swallow most of them. runLeg puts
    // it back.
    try { fog?.setVisible?.(false); } catch (_) { /* fog not ready */ }
    setVoyageSpanChip();

    // The route draws itself from the home port outwards, so the class sees the ORDER the voyage
    // was sailed in rather than a finished tangle of lines. `animate: false` (the editor parking on
    // this scene) and the teacher's own "show it all at once" both land on the whole route at once.
    // The EDITOR shows the finished route — a teacher needs to see and drag the whole thing, not
    // wait for it. The player draws it on. (`animate` is the camera's fly-in, a separate question.)
    // The itinerary sails its journey unless the teacher picked another reveal (anim/sail-clip.js journeyLeg). The
    // scene asking for the overview can bring its own (`anim`: the player's one map serves every voyage scene).
    const anim = Object.assign({ route: 'sail', stops: true }, sceneAnim || overviewAnim || {});
    if (!(Number(anim.duration) > 0)) anim.duration = anim.route === 'sail' ? journeySeconds(anim, (route.legs || []).length) : 3;
    // "Play the journey" (the editor's button, or anyone calling playJourney): the whole voyage sailed, whatever the
    // scene's own reveal is, for as long as its clip on the timeline (`seconds`), else the preset's time.
    if (play) {
      anim.duration = Number(seconds) > 0 ? Number(seconds) : journeySeconds(anim.route === 'sail' ? anim : null, (route.legs || []).length);
      anim.route = 'sail';
      anim.stops = true;
      anim.delay = 0;
    }
    const sailing = anim.route === 'sail';
    const drawing = (play || !editable) && (anim.route === 'draw' || sailing) && Number(anim.duration) > 0;
    updateTrail(drawing ? 0 : 1);
    // "Sail the whole voyage": the traveller is on the line from the home port. Elsewhere it stays where the last leg left it.
    // The fleet draws only inside its voyage's years; an editor that opens straight on the overview has not played a
    // leg yet to set one, and the traveller would sail invisibly.
    if (drawing && sailing && ships) { try { ships.setYear(firstYear); ships.setTourProgress(voyage, 0); } catch (_) { /* fleet not ready */ } }

    // While the route draws, a stop waits until the line reaches it — the itinerary should read
    // like a story, not arrive as a finished tangle. `hidden` starts them invisible; the rAF loop
    // below reveals each as the ink passes it.
    const numbers = stopNumbers(stops);
    overviewItinerary = renderItineraryPins(
      map,
      hud,
      stops.map((s, i) => ({ lng: s.lng, lat: s.lat, name: s.name, number: numbers[i] })),
      {
        hidden: drawing && anim.stops,
        // The editor: drag a stop's number to move that landfall (or the home port).
        onDrop: editable && onStopMove ? (i, lng, lat) => {
          const s = stops[i];
          const wpIndex = s.leg === undefined ? Number(route.legs[0]?.wp?.[0]) : Number(route.legs[s.leg]?.wp?.[1]);
          if (Number.isInteger(wpIndex)) onStopMove(wpIndex, lng, lat);
        } : null,
      },
    );

    if (drawing && sailing) {
      overviewRaf = requestAnimationFrame(sailWholeVoyage(Math.max(1000, Number(anim.duration) * 1000), stops, anim.stops, Math.max(0, Number(anim.delay) || 0) * 1000));
    } else if (drawing) {
      // Where each stop sits along the DRAWN line, so a pin lands exactly as the ink passes it.
      const marks = stops.map((s, i) => (trailArc
        ? trailCutAt(drawnCoords, trailArc, { lng: s.lng, lat: s.lat }, i / Math.max(1, stops.length - 1))
        : i / Math.max(1, stops.length - 1)));
      const ms = Math.max(200, Number(anim.duration) * 1000);
      const clock = frameClock();
      const step = (now) => {
        const p = Math.min(1, clock(now) / ms);
        // Draw-on eases IN — a pen starts slow and gathers speed. EASE.drawOn is the CSS twin of
        // this curve; a rAF loop needs the numeric one.
        const f = EASING.easeInCubic(p);
        updateTrail(f);
        // reveal() is idempotent, so re-calling it for an already-shown stop costs nothing and the
        // loop needs no bookkeeping of its own.
        if (anim.stops) {
          marks.forEach((mark, i) => { if (f + 1e-6 >= mark) overviewItinerary?.reveal(i); });
        }
        overviewRaf = p < 1 ? requestAnimationFrame(step) : null;
      };
      overviewRaf = requestAnimationFrame(step);
    }

    // Fit the CAMERA to the whole trip: flat on, no pitch — this is an itinerary, not a sail.
    const lngs = stops.map((s) => s.lng);
    const lats = stops.map((s) => s.lat);
    const bounds = [[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]];
    try {
      map.fitBounds(bounds, {
        padding: overviewPadding(inst.getProjection(), map.getContainer().clientWidth, map.getContainer().clientHeight),
        pitch: 0,
        duration: animate && !skipAnim ? 1200 : 0,
        essential: true,
      });
    } catch (_) { /* degenerate bounds (single stop) */ }
  };

  // ── Open where the first scene starts ─────────────────────────────────
  // Applied before MapLibre draws its first frame, so the only tiles it loads are the ones the
  // class will see, and nothing has to move once they are in. `camera` (a timeline's opening key)
  // wins; otherwise the itinerary's fit, or the leg's departure.
  try {
    let cam = camera && Array.isArray(camera.center) ? camera : null;
    if (!cam && start && start.overview) {
      const box = overviewBounds(route);
      cam = box ? map.cameraForBounds(box, { padding: overviewPadding(inst.getProjection(), map.getContainer().clientWidth, map.getContainer().clientHeight) }) : null;
    } else if (!cam && start) {
      cam = legOpeningCamera(route, start, voyageFollowZoom(MO.ocean_zoom));
    }
    if (cam) map.jumpTo({ ...cam, pitch: 0 });
  } catch (_) { /* a container with no size yet: the scene's own camera move still lands it */ }

  return {
    playLeg,
    map,
    /**
     * The editor's timeline scrubbing the crossing: the ship and its trail at `p` (0..1) of the leg, with the same
     * easing the class sees. `follow` keeps the map on the ship (off while the scene's own camera keys frame it).
     * `null` puts the leg back as the editor shows it, arrived.
     */
    previewSail (p, { follow = true } = {}) {
      if (!ready || !ships || !L.def || inOverview) return;
      if (raf) { cancelAnimationFrame(raf); raf = null; }
      const done = p == null;
      const eased = done ? 1 : smoothstep(Math.min(1, Math.max(0, Number(p) || 0)));
      const f = L.f0 + eased * (L.f1 - L.f0);
      ships.setTourProgress(voyage, f);
      const pos = ships.pointAt(voyage, f);
      updateTrail(f, pos);
      if (fog) fog.revealTo(f, { force: true });
      if (follow) map.jumpTo({ center: [pos.lng, pos.lat], zoom: L.followZoom, pitch: 0 });
      setChip(done || eased >= 1 ? L.arriveMs : L.departMs + eased * (L.arriveMs - L.departMs), done || eased >= 1 ? (L.stop ? L.stop.place : '') : null);
    },   // the live MapLibre instance (used by the text projector; handy for debugging)
    /**
     * Freeze / unfreeze the sailing ship. A voyage leg is playback just like narration is, so the
     * player's play/pause has to reach it — without this the only "pause" a student had on a
     * sailing leg was to look away.
     */
    setPaused (v) {
      const next = !!v;
      if (next === paused) return;
      paused = next;
      if (paused) {
        sailClock.pause();
        parkCardTimer();
        parkPanelTimer();
        if (raf) { cancelAnimationFrame(raf); raf = null; }
      } else {
        armCardTimer();
        armPanelTimer();
        sailClock.resume();
        if (sailStep) raf = requestAnimationFrame(sailStep);
      }
    },
    /** True while a leg is actually under way (not arrived, not paused). */
    isSailing () { return sailing && !paused; },
    /**
     * Frame the WHOLE voyage: full route drawn, every landfall named, camera fitted to the lot.
     *
     * Derived entirely from the route, never authored, so adding or dragging a leg updates the
     * itinerary with it. Used for the opening overview scene and for the zoom-out toggle a teacher
     * can hit from any leg mid-lesson.
     *
     * @param {{ animate?: boolean }} opts
     */
    showOverview(opts = {}) {
      // The editor asks for the overview again on every refresh of the scene (its status poll included). A journey
      // under way is already the overview: let it sail on.
      if (journeyPlaying && inOverview) return;
      // Set BEFORE the ready check. A tour that is still loading flushes its pending leg first
      // (see `ready = true` above), and that leg would otherwise build its landfall handles after
      // the overview asked for them to go — leaving a stray Destination X on the whole-trip view.
      inOverview = true;
      if (!ready) { pendingOverview = opts; return; }
      renderOverview(opts);
    },
    /**
     * Play the journey: the whole voyage sailed on the overview, the line drawn behind the traveller and each stop
     * numbering as it lands (the "Sail the whole voyage" preset, on demand). Opens the overview first when a leg is
     * on screen. `onDone` runs once, when the traveller reaches the end or stopJourney() is called.
     */
    playJourney({ onDone = null, seconds = 0 } = {}) {
      finishJourney();   // one still sailing hands its button back first
      journeyDone = typeof onDone === 'function' ? onDone : null;
      journeyPlaying = true;
      inOverview = true;
      if (!ready) { pendingOverview = { animate: false, play: true, seconds }; return; }
      renderOverview({ animate: false, play: true, seconds });
    },
    /**
     * The editor's timeline scrubbing the itinerary's journey clip: the traveller, its line and the stops it has reached
     * at `p` (0..1) of the journey, as the class will see them. `null` puts the finished itinerary back. `seconds` is the
     * clip's length: the landfall holds are capped, so the schedule must be the one the class's playback builds.
     */
    previewJourney(p, seconds = 0) {
      if (!ready || !ships || journeyPlaying) return;
      if (!inOverview || !overviewItinerary) renderOverview({ animate: false });
      if (overviewRaf) { cancelAnimationFrame(overviewRaf); overviewRaf = null; }
      const stops = overviewStops();
      if (p == null) {
        try { ships.setTourProgress(voyage, 1); } catch (_) { /* fleet gone */ }
        updateTrail(1);
        overviewItinerary?.revealAll();
        return;
      }
      try { ships.setYear(firstYear); } catch (_) { /* fleet gone */ }
      const sched = journeySchedule(Math.max(1000, (Number(seconds) || journeySeconds(null, (route.legs || []).length)) * 1000));
      const { f, landed } = journeyAt(sched, Math.min(1, Math.max(0, Number(p) || 0)) * sched.endMs);
      try { ships.setTourProgress(voyage, f); } catch (_) { /* fleet gone */ }
      updateTrail(f, ships.pointAt(voyage, f));
      overviewItinerary?.showOnly(new Set(stops.flatMap((s, k) => (s.leg === undefined || landed.includes(s.leg) ? [k] : []))));
    },
    /** Stop a journey mid-way: the whole route and every stop at once, the traveller at the end. */
    stopJourney() {
      if (!inOverview) return;
      if (overviewRaf) { cancelAnimationFrame(overviewRaf); overviewRaf = null; }
      try { ships && ships.setTourProgress(voyage, 1); } catch (_) { /* fleet gone */ }
      updateTrail(1);
      try { overviewItinerary?.revealAll(); } catch (_) { /* gone */ }
      finishJourney();
    },
    /** Drop the overview furniture and hand the map back to the leg it came from. */
    hideOverview() {
      clearOverview();
      finishJourney();
      setStopNames(true);
      // Replaying the leg restores its camera, pins and the partly-revealed trail in one step.
      if (lastPlayed) runLeg(lastPlayed.leg, lastPlayed.opts);
    },
    /** How many legs the voyage sails: an untouched journey takes two seconds a leg (anim/sail-clip.js journeySeconds). */
    legCount() {
      return (route.legs || []).length;
    },
    /** Names + coordinates of every stop, in sailing order — for an itinerary list beside the map. */
    itinerary() {
      return overviewStops();
    },
    /**
     * Projector for map-pinned text labels — the same contract the standalone map scene exposes.
     *
     * Without this a voyage scene had a map on screen but no way to turn a screen position into a
     * place, so "pin to map" was silently unavailable on exactly the scenes most likely to want it
     * (labelling Venice on a route). The editor wires whichever renderer is on stage.
     */
    textProjector: (hostEl) => mapTextProjector(map, hostEl),
    /**
     * Apply map-detail settings LIVE — hide/show cities/borders + refresh place labels — without
     * rebuilding the tour. Lets the editor toggle a map setting while staying on the map (no flash,
     * no re-opened gallery).
     */
    setMapOptions(newMapOptions, newLegLabels) {
      const prevZoomPct = MO.ocean_zoom;
      if (newMapOptions) MO = Object.assign(MO, newMapOptions);
      if (Array.isArray(newLegLabels)) LL = newLegLabels;
      // The follow zoom is a global slider. When it changes, re-zoom the parked landfall live so the
      // teacher sees the new level (during a sail the frame loop already drives the zoom, so skip then).
      if (MO.ocean_zoom !== prevZoomPct) {
        L.followZoom = voyageFollowZoom(MO.ocean_zoom);
        if (!sailing) { try { map.easeTo({ center: map.getCenter(), zoom: L.followZoom, duration: 400, essential: true }); } catch (_) {} }
      }
      applyInfoPosition();   // date + place move between the corner line and the centred chips live
      try { inst.setLayerToggles({ cities: MO.cities, borders: MO.borders }); } catch (_) { /* map not ready */ }
      try { inst.setLabels(resolveLabels()); } catch (_) { /* idem */ }
      try { inst.setDetailStyle(MO); } catch (_) { /* idem — MO carries the *_color/_size/_width keys */ }
      try { if (map.getLayer('lesson-labels')) map.moveLayer('lesson-labels'); } catch (_) { /* keep waypoint titles on top */ }
      try { ships && ships.setShipScale(Number(MO.ship_scale) || 1, !!MO.ship_anchored); } catch (_) { /* ships not ready */ }
      try { ships && ships.setMotion(motionAmount(MO.motion)); } catch (_) { /* idem */ }
      try { fog && fog.setAuto(!!MO.fog_auto, fogKnownBoxes, fogWorldBox); } catch (_) { /* fog not ready */ }
    },
    /**
     * Reshape the voyage's ROUTE geometry LIVE from an edited voyage_def (a dragged/inserted/moved
     * waypoint) — WITHOUT re-mounting the tour. The ship track, route trail, fog corridor and the
     * current leg's landfall HUD all update in place at the SAME camera (no jump, no flash, no
     * re-opened gallery). This is the fix for "the map refreshes every time I edit the route".
     * `leg` is the leg the editor is parked on; its endpoint/handles are recomputed from the new track.
     */
    setVoyageDef(newDef, leg) {
      if (!newDef || !Array.isArray(newDef.waypoints) || newDef.waypoints.length < 2) return;
      newDef = seaSafe(newDef);   // a bend dragged over an island: drawn round it (the editor saves that)
      route.waypoints = newDef.waypoints;
      if (Array.isArray(newDef.legs)) route.legs = newDef.legs;
      if (newDef.id) route.id = newDef.id;
      try { ships.setDef(voyage, newDef); } catch (_) { /* ships not ready */ }
      const n = Number.isFinite(Number(leg)) ? Number(leg) : 0;
      const legDef = route.legs[n];
      if (!legDef) return;
      // Recompute the parked leg from the NEW track — no camera move (unlike runLeg → begin's jumpTo).
      const f0 = ships.fractionAtWaypoint(voyage, legDef.wp[0]);
      const f1 = ships.fractionAtWaypoint(voyage, legDef.wp[1]);
      // Refresh the stop's landfall name too (the editable leg title wins), so the date chip updates.
      const packStop = pack.legs?.[n]?.stop || null;
      const legTitle = (legDef && typeof legDef.title === 'string') ? legDef.title.trim() : '';
      const legStop = legTitle ? Object.assign({}, packStop, { place: legTitle, title: legTitle }) : (L.stop || packStop);
      L = Object.assign({}, L, { def: legDef, stop: legStop, f0, f1, start: ships.pointAt(voyage, f0), end: ships.pointAt(voyage, f1) });
      try { ships.setTourProgress(voyage, f1); } catch (_) {}
      // Re-lay the PATH, not just the reveal point. updateTrail() only moves the line-gradient stop
      // ("geometry is static"), so on its own it left the old line on screen after a waypoint moved:
      // the dot went where you dropped it, the ship sailed the new course, and the route the teacher
      // was trying to bend never changed shape. setRouteLine() already knew to redraw first.
      redrawTrailGeometry();
      updateTrail(f1, ships.pointAt(voyage, f1));
      if (fog) { try { fog.revealTo(f1, { force: true }); } catch (_) {} }
      try { setChip(L.arriveMs, L.stop ? L.stop.place : ''); } catch (_) { /* chip not ready */ }
      try { buildArrivalHud(); } catch (_) { /* HUD not ready */ }
    },
    /** Replace the teacher-painted "undiscovered" regions and repaint the fog + editor wash live. */
    setPaintedFog(rings) {
      PAINTED = Array.isArray(rings) ? rings : [];
      try { fog?.setRegions([...PAINTED]); } catch (_) { /* fog not ready */ }
      updatePaintPreview();
    },
    /**
     * Restyle the route line LIVE — colour / opacity / width via paint props, enabled via layer
     * visibility, and curve / wobble by recomputing the trail geometry at the current fraction. No
     * re-mount, so editing the route line never glitches the whole world.
     */
    setRouteLine(newRl) {
      if (!newRl || typeof newRl !== 'object') return;
      Object.assign(RL, newRl);
      try {
        if (map.getLayer('voyage-trail')) {
          map.setLayoutProperty('voyage-trail', 'visibility', RL.enabled ? 'visible' : 'none');
          map.setPaintProperty('voyage-trail', 'line-opacity', Number(RL.opacity));
          map.setPaintProperty('voyage-trail', 'line-width', Number(RL.thickness));
          map.setPaintProperty('voyage-trail', 'line-offset', trailOffset());
        }
        // Curve/wobble change the drawn path itself, so re-lay the geometry, then re-reveal it to
        // wherever the ship currently is (this also re-applies the new colour).
        redrawTrailGeometry();
        updateTrail(lastTrailF, ships.pointAt(voyage, lastTrailF));
      } catch (_) { /* map not ready */ }
    },
    /** The editor's Globe switch: flat chart or globe, flipped in place (the camera and the ship stay put). */
    setView(v) { inst.setProjection(v === 'globe' ? 'globe' : 'mercator'); },
    /** The current painted regions — the single source the paint overlay reads (never its own copy). */
    getPaintedFog() { return PAINTED.slice(); },
    /**
     * Erase brush: subtract the brush footprint (a ring) from every painted region via turf.difference,
     * so the eraser reveals a brush-sized bite of fog (symmetric with the paint brush) instead of
     * deleting a whole blob. Returns the new ring list; holes (erasing a blob's middle) fall back to
     * leaving the outer ring — edge-erasing to reveal coastline is the common case.
     */
    eraseFog(ring) {
      if (!Array.isArray(ring) || ring.length < 3) return PAINTED.slice();
      const closed = (r) => { const c = r.map((p) => [p[0], p[1]]); const a = c[0], b = c[c.length - 1]; if (a[0] !== b[0] || a[1] !== b[1]) c.push([a[0], a[1]]); return c; };
      let brush; try { brush = turfPolygon([closed(ring)]); } catch (_) { return PAINTED.slice(); }
      const out = [];
      for (const r of PAINTED) {
        if (!Array.isArray(r) || r.length < 3) continue;
        let region; try { region = turfPolygon([closed(r)]); } catch (_) { out.push(r); continue; }
        let diff; try { diff = turfDifference(turfFC([region, brush])); } catch (_) { diff = region; }
        if (!diff || !diff.geometry) continue;   // fully erased
        const g = diff.geometry;
        const polys = g.type === 'MultiPolygon' ? g.coordinates : (g.type === 'Polygon' ? [g.coordinates] : []);
        for (const poly of polys) { const outer = poly[0]; if (outer && outer.length >= 4) out.push(outer.map((c) => [c[0], c[1]])); }
      }
      PAINTED = out;
      try { fog?.setRegions([...PAINTED]); } catch (_) { /* fog not ready */ }
      updatePaintPreview();
      return out.slice();
    },
    /**
     * Update the CURRENT leg's gallery/thumbnails/hotspot and rebuild the map pins LIVE — no tour
     * rebuild, no camera move, and an open gallery modal is left alone. Lets an image added to the
     * gallery pin on the map immediately.
     */
    refreshArrivalContent(opts) {
      if (opts && typeof opts === 'object') {
        if ('gallery' in opts) L.gallery = opts.gallery || null;
        if ('stopImages' in opts) L.stopImages = opts.stopImages || [];
        if ('hotspot' in opts) L.hotspot = opts.hotspot || null;
        if ('checkpoints' in opts) {
          L.checkpoints = checkpointsOf(opts.checkpoints);
          // An open card follows its checkpoint's edits, and goes with it when it is deleted or emptied.
          if (cpCard) {
            const cp = L.checkpoints.find((c) => c.id === cpCard.id);
            if (cp && checkpointHasContent(cp)) showCheckpointCard(cp); else closeCheckpointCard();
          }
        }
      }
      try { buildArrivalHud(); } catch (_) { /* HUD not ready (e.g. still sailing) */ }
    },
    /** Show one checkpoint's card (the editor's inspector asks for it when the teacher opens a checkpoint). */
    showCheckpoint(id) {
      const cp = L.checkpoints.find((c) => c.id === id);
      if (cp) showCheckpointCard(cp); else closeCheckpointCard();
    },
    /**
     * Index of the top-most painted region under a screen point (for the eraser), or -1. Searches
     * back-to-front so the most recently painted blob wins when regions overlap.
     */
    paintedRegionAt(pt) {
      try {
        const c = map.unproject([pt.x, pt.y]);
        for (let i = PAINTED.length - 1; i >= 0; i--) {
          const ring = PAINTED[i];
          if (Array.isArray(ring) && ring.length >= 4 && turfPointInPolygon([c.lng, c.lat], turfPolygon([ring]))) return i;
        }
      } catch (_) { /* map/geometry not ready */ }
      return -1;
    },
    /**
     * Turn a freehand brush stroke (screen pixels, relative to the map container) into a geo ring:
     * unproject each point, then buffer the path by the brush radius so a drag paints a band of
     * "undiscovered" land. Returns a [[lng,lat],…] ring, or null if the stroke is too short.
     */
    /** Screen-pixel radius of a brushKm circle at a given screen point (for the live brush cursor). */
    brushRadiusPx(pt, brushKm = 250) {
      try {
        const c = map.unproject([pt.x, pt.y]);
        const dest = turfDestination([c.lng, c.lat], Math.max(30, brushKm), 90, { units: 'kilometers' });
        const a = map.project([c.lng, c.lat]);
        const b = map.project(dest.geometry.coordinates);
        return Math.hypot(b.x - a.x, b.y - a.y);
      } catch (_) { return 20; }
    },
    strokeToRing(points, brushKm = 250) {
      if (!Array.isArray(points) || points.length < 2) return null;
      try {
        const lngLat = points.map((p) => { const c = map.unproject([p.x, p.y]); return [c.lng, c.lat]; });
        const line = turfLine(lngLat);
        const buffered = turfBuffer(line, Math.max(30, brushKm), { units: 'kilometers' });
        if (!buffered) return null;
        const simple = turfSimplify(buffered, { tolerance: 0.15, highQuality: false });
        const geom = simple.geometry;
        const ring = geom.type === 'MultiPolygon' ? geom.coordinates[0][0] : geom.coordinates[0];
        return ring && ring.length >= 4 ? ring : null;
      } catch (_) { return null; }
    },
    destroy() {
      clearTimeout(revealTimer);
      closeCheckpointCard();
      clearCheckpointBubbles();
      // Close any open landfall gallery first, so its "a modal is open" flag can never outlive the
      // tour that owned it (that leak froze the next scene's auto-advance).
      try { galleryClose && galleryClose(); } catch (_) { /* already gone */ }
      clearOverview();
      legToken++;   // invalidate any in-flight leg
      if (raf) cancelAnimationFrame(raf);
      try { galleryClose && galleryClose(); } catch (_) { /* clears the gallery interval */ }
      try { if (map.getLayer('voyage-trail')) map.removeLayer('voyage-trail'); if (map.getSource('voyage-trail')) map.removeSource('voyage-trail'); } catch (_) { /* map gone */ }
      try { if (map.getLayer('voyage-edit-line')) map.removeLayer('voyage-edit-line'); if (map.getSource('voyage-edit-line')) map.removeSource('voyage-edit-line'); } catch (_) { /* map gone */ }
      try {
        if (map.getLayer('voyage-paint-line')) map.removeLayer('voyage-paint-line');
        if (map.getLayer('voyage-paint-fill')) map.removeLayer('voyage-paint-fill');
        if (map.getSource('voyage-paint')) map.removeSource('voyage-paint');
      } catch (_) { /* map gone */ }
      try { fog?.destroy(); } catch (_) { /* idem */ }
      try { ships?.destroy(); } catch (_) { /* idem */ }
      try { inst.destroy(); } catch (_) { /* idem */ }
      el.innerHTML = '';
    },
  };
}

window.renderVoyageTour = renderVoyageTour;
window.voyageSeaGridReady = seaGridReady;
window.seaSafeVoyageDef = seaSafeVoyageDef;
