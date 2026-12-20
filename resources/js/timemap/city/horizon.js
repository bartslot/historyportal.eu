import * as THREE from 'three';
import { HILL_NEAR, HILL_FAR, SKY_HORIZON } from './palette.js';

// A hint of distant hills along the horizon of the hero view, as in the look target: two soft washes
// under the pale sky. Not terrain: one strip drawn in clip space at the far end of the depth range, so
// the sky is behind it and every house and every near hill in front. Its outline is a function of the
// compass direction, so the hills stay where they are when the camera turns.
//
// Each frame set uniforms: uHorizon (ndc y of the horizon), uBearing (radians, clockwise from north),
// uTanHalf (tan of half the horizontal and vertical field of view), uShow (0..1).

const VERT = /* glsl */`
attribute float aTop;     // 0 on the horizon, 1 on the outline
attribute float aLayer;   // 0 the far range, 1 the near one
uniform float uHorizon;
uniform float uBearing;
uniform vec2 uTanHalf;
varying float vTop;
varying float vLayer;
varying float vRise;
float outline(float az, float layer) {
  // degrees of elevation: low rolling ground, the far range a little higher and smoother
  float a = az + layer * 1.7;
  float h = 0.5 + 0.34 * sin(a * 5.0 + 0.4) + 0.24 * sin(a * 11.0 + 1.9) + 0.14 * sin(a * 23.0 + 0.7) + 0.06 * sin(a * 53.0);
  return mix(1.9 * (0.55 + 0.6 * h), 1.25 * (0.25 + 0.75 * h), layer);
}
void main() {
  float az = uBearing + atan(position.x * uTanHalf.x);
  float axis = atan(uHorizon * uTanHalf.y);                              // the horizon's angle above the view axis
  float deg = aTop * outline(az, aLayer) - (1.0 - aTop) * 1.2;           // the foot dips under the horizon
  float y = tan(axis + radians(deg)) / uTanHalf.y;
  vTop = aTop;
  vLayer = aLayer;
  vRise = aTop * outline(az, aLayer);
  gl_Position = vec4(position.x, y, 0.99995, 1.0);
}`;

const FRAG = /* glsl */`
uniform vec3 uNear;
uniform vec3 uFar;
uniform vec3 uFoot;
uniform float uShow;
varying float vTop;
varying float vLayer;
varying float vRise;
void main() {
  vec3 top = mix(uFar, uNear, vLayer);
  vec3 col = mix(uFoot, top, smoothstep(0.0, 0.85, vTop));              // the wash thins towards the foot: haze
  gl_FragColor = vec4(mix(uFoot, col, uShow), 1.0);
  #include <colorspace_fragment>
}`;

/** @returns {THREE.Mesh} userData.uniforms to set each frame; one draw call, 2 x 2 x `columns` triangles */
export function createHorizonHills(columns = 96) {
  const pos = [], top = [], layer = [], index = [];
  for (const l of [0, 1]) {
    const start = pos.length / 3;
    for (let i = 0; i <= columns; i++) {
      const x = -1 + (2 * i) / columns;
      pos.push(x, 0, 0, x, 0, 0);
      top.push(0, 1);
      layer.push(l, l);
    }
    for (let i = 0; i < columns; i++) {
      const a = start + i * 2;
      index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aTop', new THREE.Float32BufferAttribute(top, 1));
  g.setAttribute('aLayer', new THREE.Float32BufferAttribute(layer, 1));
  g.setIndex(index);
  const uniforms = {
    uHorizon: { value: 0 },
    uBearing: { value: 0 },
    uTanHalf: { value: new THREE.Vector2(0.59, 1 / 3) },
    uShow: { value: 1 },
    uNear: { value: new THREE.Color(HILL_NEAR) },
    uFar: { value: new THREE.Color(HILL_FAR) },
    uFoot: { value: new THREE.Color(SKY_HORIZON) },
  };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, depthTest: true, depthWrite: false, side: THREE.DoubleSide }));
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  mesh.name = 'horizon-hills';
  mesh.userData.uniforms = uniforms;
  return mesh;
}
