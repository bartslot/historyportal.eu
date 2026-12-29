// What stands in the town is drawn in more or less detail by how near the eye is, and some of it not at all from afar. Switched at
// once, that is seen: whole rows of trees jumped into the picture (Bart 12-29: "i can easily see jumps in the objects, like conifers.
// they all of a sudden appear"). So nothing switches at once any more: the old goes and the new comes pixel by pixel in FADE_S, each pixel
// one or the other, never both and never neither. It costs no shader of its own (uniforms and a spare number only).
//
// A SHARE is how much of a thing is drawn, signed: 0..1 while it comes (and 1 there), -1..0 while it goes, so that the two fit together.
// A CODE is the same for an instance, whose place holds it for good: 1 there, 2 + t coming since t, -(2 + t) going since t (seconds).

/** Seconds a switch takes. */
export const FADE_S = 0.8;

const T0 = typeof performance === 'undefined' ? 0 : performance.now();
/** Seconds since the page came up, and ten: a switch may have begun before now. */
export const clock = () => 10 + ((typeof performance === 'undefined' ? 0 : performance.now()) - T0) / 1000;

/** The uniform with the time in it. fade: seconds a switch takes, 0 at once (checks, tests). until: when the last one now under way ends. */
export const nowUniform = () => ({ value: 10, fade: 0, until: 0 });

export const LOD_VERT_DECL = /* glsl */`
uniform float uNow;
uniform float uShare;
varying float vShare;
float shareOf(float code) {
  float k = clamp((uNow + 2.0 - abs(code)) / ${FADE_S.toFixed(2)}, 0.0, 1.0);
  return code == 1.0 ? 1.0 : code > 0.0 ? k : k - 1.0;
}`;
/** Is this pixel the other one's? h: its own number, 0..1 */
export const LOD_FRAG_DECL = /* glsl */`
varying float vShare;
bool notMine(float h) { return vShare < 0.9999 && (vShare < 0.0 ? h < 1.0 + vShare : h >= vShare); }`;

/**
 * One switch: on or off, and since when. Turned round half way it goes back from where it is.
 */
export class Switch {
  constructor(on = false) { this.on = on; this.t = -1e6; }

  /** How far the thing is there, 0..1. */
  at(now) { const k = Math.max(0, Math.min(1, (now - this.t) / FADE_S)); return this.on ? k : 1 - k; }

  /** @param {{value: number, fade: number, until: number}} time nowUniform  @param {number} wait seconds it starts later  @returns {boolean} whether it turned */
  turn(on, time, wait = 0, atOnce = false) {
    if (on === this.on) return false;
    const was = this.at(time.value);
    this.on = on;
    if (atOnce || !time.fade) this.t = -1e6;
    else {
      const gone = on ? was : 1 - was;     // how much of the way back is behind it
      this.t = time.value - gone * FADE_S + (gone ? 0 : wait);
      time.until = Math.max(time.until, this.t + FADE_S);
    }
    return true;
  }

  share(now) { const a = this.at(now); return this.on ? a : -a; }

  get code() { return this.t < 0 ? (this.on ? 1 : -2) : this.on ? 2 + this.t : -(2 + this.t); }
}

/**
 * The timber frames of far houses (0.17 m) pale out between FINE_BAND metres before FINE_M and there, as they get thinner than a pixel; an eye
 * more than 30 m up sees them FINE_UP metres further for each metre. Cut off at once, they jumped onto the houses across the Seine.
 */
export const FINE_M = 215, FINE_BAND = 40, FINE_UP = 2;
export const frameEnd = (eyeY) => FINE_M + FINE_UP * Math.max(0, (eyeY < 1e5 ? eyeY : 0) - 30);
