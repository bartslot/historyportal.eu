// The flight from the far map down to a town goes through the clouds, and out of it up through them again (Bart 01-02: "transition
// towards clouds and going through the clouds and zoom in to the different places"). The clouds are our own pen and watercolour ones
// (public/stage25d/clouds), on one canvas over the map. Each hangs at a zoom of its own: small and far below while the map is further
// out than that, then rushing at the eye, past it and gone. Everything follows the map's zoom, so it works down and up and at any
// speed, and a flight that stops halfway stops among clouds that then clear. Behind them a white mist, thickest in the middle, where
// the far map's signs make way for the town's ground.
import { CLOUD_WHITE } from './palette.js';

const smoothstep = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Zooms between which the clouds hang, and how far one deck is from the next. */
export const DECKS = { from: 6.65, to: 14.3, step: 0.45 };
const ART = [
  // file, width in the window's larger side when it is right at its zoom, how often
  { src: '/stage25d/clouds/cloud-cumulus-large-01.webp', size: 0.5, share: 0.5 },
  { src: '/stage25d/clouds/cloud-bank-01.webp', size: 0.55, share: 0.3 },
  { src: '/stage25d/clouds/cloud-cumulus-small-01.webp', size: 0.24, share: 0.2 },
];
const CELL = 0.52;        // a deck has one cloud to a square of this (the window's larger side)
const SECONDS = 0.45;     // they come and clear in this

/** How white the mist is at a zoom, 0..1. */
export const mistAt = (zoom) => 0.94 * smoothstep(7.6, 10.4, zoom) * (1 - smoothstep(13.9, 15.5, zoom));
/** The pace of the way up: it gathers speed and loses it again over a quarter of the time each. (The map's own sets off at full speed at
 *  once: among the roofs that was a jerk; Mac, 01-02.) */
export const takeOff = (t) => { const r = 0.25, v = 1 / (1 - r); return t < r ? (v * t * t) / (2 * r) : t > 1 - r ? 1 - (v * (1 - t) ** 2) / (2 * r) : v * (t - r / 2); };
/** How much of a cloud is there when it is drawn at this scale: it comes up small, and thins out once the eye is in it. */
export const shareAt = (scale) => smoothstep(0.15, 0.32, scale) * (1 - smoothstep(2, 3.5, scale));
/** How far its pen and its wash have gone over into plain white: paler the further below, and white by the time the eye is in it
 *  (it goes into white, not through a big thin drawing). */
export const whiteAt = (scale) => Math.max(0.6 * (1 - smoothstep(0.2, 0.95, scale)), smoothstep(1.15, 2.2, scale));

const hash = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };

/**
 * The clouds in the window, the lowest first.
 *
 * @param {{zoom: number, x: number, y: number, bearing: number}} at  x, y: the map's middle in the world, 0..1; bearing in radians
 * @param {number} w  @param {number} h  the window in pixels
 * @returns {{art: number, x: number, y: number, w: number, flip: boolean, alpha: number, white: number}[]}
 */
export function cloudsAt({ zoom, x, y, bearing }, w, h) {
  const out = [], side = Math.max(w, h), cell = CELL * side, c = Math.cos(bearing), s = Math.sin(bearing);
  for (let k = Math.round((DECKS.to - DECKS.from) / DECKS.step); k >= 0; k--) {
    const z = DECKS.from + k * DECKS.step, scale = 2 ** (zoom - z), alpha = shareAt(scale), white = whiteAt(scale);
    if (alpha <= 0.004) continue;
    const world = 512 * 2 ** z / cell;                                // the world in this deck's squares
    const mx = x * world, my = y * world, reach = Math.hypot(w, h) / 2 / (cell * scale) + 1.2;
    for (let j = Math.floor(my - reach); j <= my + reach; j++) for (let i = Math.floor(mx - reach); i <= mx + reach; i++) {
      const r = hash(i, j, k), art = r < ART[0].share ? 0 : r < ART[0].share + ART[1].share ? 1 : 2;
      const dx = (i + 0.15 + 0.7 * hash(i, j, k + 31) - mx) * cell * scale, dy = (j + 0.15 + 0.7 * hash(i, j, k + 57) - my) * cell * scale;
      const px = w / 2 + dx * c + dy * s, py = h / 2 - dx * s + dy * c, wide = ART[art].size * side * scale * (0.8 + 0.45 * hash(i, j, k + 83));
      if (px + wide / 2 < 0 || px - wide / 2 > w || py + wide / 2 < 0 || py - wide / 2 > h) continue;
      out.push({ art, x: px, y: py, w: wide, flip: hash(i, j, k + 7) < 0.5, alpha, white });
    }
  }
  return out;
}

/**
 * @param {object} map  the MapLibre map
 * @param {{calm?: boolean}} o  calm: who asked for less motion gets no clouds rushing by
 * @returns {{fly: (alive: () => boolean) => void, destroy: () => void}}
 */
export function createCloudFlight(map, { calm = false } = {}) {
  let canvas = null, ctx = null, alive = null, amount = 0, last = 0, pictures = null;
  const load = () => pictures ??= ART.map(({ src }) => {
    const p = { img: new Image(), white: null };
    p.img.onload = () => {     // the same cloud in white alone
      const c = p.white = document.createElement('canvas'), x = c.getContext('2d');
      c.width = p.img.naturalWidth; c.height = p.img.naturalHeight;
      x.drawImage(p.img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = CLOUD_WHITE; x.fillRect(0, 0, c.width, c.height);
    };
    p.img.src = src;
    return p;
  });

  const stop = () => { map.off('render', draw); canvas?.remove(); canvas = ctx = alive = null; amount = 0; };
  function draw() {
    const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000), on = alive?.() ?? false;
    last = now;
    amount = Math.max(0, Math.min(1, amount + (on ? dt : -dt) / SECONDS));
    if (!on && amount === 0) { stop(); return; }
    const zoom = map.getZoom(), box = map.getCanvas(), w = box.clientWidth, h = box.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const white = mistAt(zoom) * amount;
    if (white > 0) { ctx.globalAlpha = white; ctx.fillStyle = CLOUD_WHITE; ctx.fillRect(0, 0, w, h); }
    const c = map.getCenter(), lat = (c.lat * Math.PI) / 180;
    const at = { zoom, x: (c.lng + 180) / 360, y: 0.5 - Math.log(Math.tan(Math.PI / 4 + lat / 2)) / (2 * Math.PI), bearing: (map.getBearing() * Math.PI) / 180 };
    for (const p of cloudsAt(at, w, h)) {
      const { img, white: plain } = pictures[p.art];
      if (!plain) continue;
      const tall = (p.w * plain.height) / plain.width, share = p.alpha * amount;
      ctx.save(); ctx.translate(p.x, p.y); if (p.flip) ctx.scale(-1, 1);
      if (p.white < 1) { ctx.globalAlpha = share; ctx.drawImage(img, -p.w / 2, -tall / 2, p.w, tall); }
      if (p.white > 0) { ctx.globalAlpha = share * p.white; ctx.drawImage(plain, -p.w / 2, -tall / 2, p.w, tall); }
      ctx.restore();
    }
    if (!on || amount < 1) map.triggerRepaint();      // the map may have come to rest before they have cleared
  }

  return {
    /** Clouds from now on, for as long as alive() says; then they clear. */
    fly(whileThis) {
      if (calm) return;
      load();
      alive = whileThis; last = performance.now();
      if (canvas) return;
      canvas = document.createElement('canvas');
      canvas.className = 'city-clouds';
      canvas.setAttribute('aria-hidden', 'true');
      canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
      ctx = canvas.getContext('2d');
      map.getCanvasContainer().appendChild(canvas);
      map.on('render', draw);
    },
    destroy: stop,
  };
}
