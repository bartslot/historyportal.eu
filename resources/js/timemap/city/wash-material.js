import * as THREE from 'three';
import { PAPER, SHADOW_TINT, sunDir } from './palette.js';

// The watercolour wash for everything generated: houses, roofs, trees. One ShaderMaterial, opaque,
// depth write on, so no sorting and no alpha. Colours come in as vertex colours (linear, as three
// converts hex) and the shader adds, in linear space:
//   - flat normals from screen derivatives of the world position (sign-checked against the stored
//     normal, so it is outward whatever the projection does),
//   - three soft light steps from SUN, the shade side mixed with a cool tint,
//   - painted shadow from the per-vertex `shade` (0..1) attribute, same cool tint,
//   - pooling of pigment at the foot of walls from the `height` attribute (metres above the ground),
//   - the neighbourhood drift of map-landmarks.js, from world x, y, z,
//   - a fade to paper with distance: smoothstep(1.3, 3.0, w / uCenterW),
//   - a screen-hash dither fade-in driven by uFade (0 = nothing, 1 = fully there).
// It ends with colorspace_fragment, so the canvas gets sRGB exactly as the landmarks' Lambert material does.

const WASH = 0.07;     // same constants as map-landmarks.js
const POOL = 0.12;

/** Uniforms shared by wash and ink materials. Set uCenterW, uPx, uResolution, uFade every frame. */
export const createCityUniforms = () => ({
  uCenterW: { value: 1e9 },                          // clip-space w of the map centre on the ground; 1e9 = no fade
  uPx: { value: 1 },                                 // ink width scale in CSS-ish pixels
  uResolution: { value: new THREE.Vector2(1, 1) },   // drawing buffer size in pixels
  uFade: { value: 1 },                               // dither fade-in 0..1
  uSunDir: { value: sunDir() },
  uPaper: { value: new THREE.Color(PAPER) },
  uCool: { value: new THREE.Color(SHADOW_TINT) },
});

const VERT = /* glsl */`
attribute float height;
attribute float shade;
#ifdef VARIANTS
attribute float vid;       // which crown variant a vertex belongs to
attribute float iVariant;  // which variant an instance wears
#endif
varying vec3 vColor;
varying vec3 vWorld;
varying vec3 vHint;
varying float vHeight;
varying float vShade;
varying float vW;
void main() {
  vec3 p = position;
  vec3 n = normal;
  #ifdef USE_INSTANCING
    p = (instanceMatrix * vec4(p, 1.0)).xyz;
    n = mat3(instanceMatrix) * n;
  #endif
  vWorld = p;
  vHint = n;
  vColor = color;
  vHeight = height;
  vShade = shade;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  #ifdef VARIANTS
    if (abs(vid - iVariant) > 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);   // not this instance's crown: off screen
  #endif
  vW = gl_Position.w;
}`;

const FRAG = /* glsl */`
uniform float uCenterW;
uniform float uFade;
uniform vec3 uSunDir;
uniform vec3 uPaper;
uniform vec3 uCool;
varying vec3 vColor;
varying vec3 vWorld;
varying vec3 vHint;
varying float vHeight;
varying float vShade;
varying float vW;

float drift(vec3 q) {
  return sin(q.x * 0.045 + sin(q.z * 0.03) * 2.1) * 0.5
       + sin(q.z * 0.052 + q.y * 0.04 + 1.7) * 0.35
       + sin((q.x + q.z) * 0.11 + 0.6) * 0.15;
}
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}
void main() {
  if (hash(floor(gl_FragCoord.xy)) >= uFade) discard;

  vec3 fn = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  if (dot(fn, vHint) < 0.0) fn = -fn;

  float d = dot(fn, normalize(uSunDir));
  float s1 = smoothstep(-0.05, 0.18, d);
  float s2 = smoothstep(0.38, 0.62, d);
  float light = mix(mix(0.78, 0.9, s1), 1.0, s2);   // the target keeps shaded plaster warm and light

  vec3 col = vColor * (1.0 + ${WASH.toFixed(2)} * drift(vWorld));
  // Tile courses on pitched roofs, close up only: a few fine strokes, as the look target suggests.
  float pitched = step(0.35, fn.y) * step(fn.y, 0.985);
  float near = 1.0 - smoothstep(0.5, 1.1, vW / max(uCenterW, 1e-6));
  float course = 1.0 - smoothstep(0.0, 0.09, fract(vWorld.y / 0.42));
  col *= 1.0 - 0.10 * pitched * near * course;
  col *= 1.0 - ${POOL.toFixed(2)} * (1.0 - min(1.0, vHeight / 4.0));
  col *= light;
  // cool the shade: the unlit side and the painted shadows lean towards violet-grey
  float cool = clamp((1.0 - s1) * 0.45 + (1.0 - s2) * 0.1 + vShade * 0.45, 0.0, 0.6);
  vec3 tint = uCool / max(max(uCool.r, uCool.g), uCool.b);   // hue of the tint, full brightness
  // half the tint's hue only: shade leans cool, it doesn't turn lilac
  col = mix(col, col * mix(vec3(1.0), tint, 0.35) * 0.92, cool);

  float far = smoothstep(1.3, 3.0, vW / max(uCenterW, 1e-6));
  col = mix(col, uPaper, far);

  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

/**
 * @param {ReturnType<typeof createCityUniforms>} [uniforms] share these with the ink material
 * @param {{variants?: boolean}} [opts] variants: vertices carry `vid`, instances `iVariant` (trees.js)
 */
export function createWashMaterial(uniforms = createCityUniforms(), opts = {}) {
  const m = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERT,
    fragmentShader: FRAG,
    vertexColors: true,
    side: THREE.DoubleSide,
    transparent: false,
    depthWrite: true,
    depthTest: true,
  });
  if (opts.variants) m.defines = { VARIANTS: '' };
  return m;
}
