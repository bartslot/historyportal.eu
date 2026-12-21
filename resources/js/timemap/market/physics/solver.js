// The swappable solver (plan 6, 7). Something proposes displacements; the shared geometric pass in
// geometry.js applies collisions and pins and commits the accepted state as history. Two proposers:
//   xpbd   - the physical baseline (xpbd.js), always available
//   neural - a NeDO-style model behind `backend`. This pass ships no model, no WebGPU code and no
//            network fetch: without a backend (or without navigator.gpu) it reports Physics · XPBD and why.
//
// A backend, when it exists, implements:
//   backend.propose(state, wind, dt, t) -> { dx: Float64Array(3n), readyAtMs?: number } | null (late or missed)
// A null result is a miss: this step falls back to XPBD, the miss reason is kept, and the age of the last
// complete neural result keeps counting (readbackAgeMs).

import { xpbdPropose } from './xpbd.js';

export const SOLVER_MODES = Object.freeze(['xpbd', 'neural']);

/**
 * @param {object} o
 * @param {'xpbd'|'neural'} [o.mode='xpbd'] what was asked for
 * @param {object} o.cloth from createCloth
 * @param {object|null} [o.backend=null] neural proposer (see above); none ships yet
 * @param {object|null} [o.gpu] WebGPU handle; defaults to navigator.gpu when present
 * @param {() => number} [o.now] ms clock for readback age
 */
export function createSolver({ mode = 'xpbd', cloth, backend = null, gpu = globalThis.navigator?.gpu ?? null, now = () => performance.now() } = {}) {
  if (!SOLVER_MODES.includes(mode)) throw new Error(`solver mode is ${SOLVER_MODES.join(', ')}`);
  if (!cloth?.advance) throw new Error('solver needs a cloth');

  const missing = [];
  if (mode === 'neural') {
    if (!gpu) missing.push('no WebGPU');
    if (!backend) missing.push('no model');
  }
  const neural = mode === 'neural' && missing.length === 0;

  const telemetry = {
    requested: mode,
    mode: neural ? 'neural' : 'xpbd',
    label: neural ? 'NeDO live' : 'Physics · XPBD',
    model: neural ? (backend.modelId ?? 'unknown model') : null,
    inferenceCount: 0,
    misses: 0,
    fallbackSteps: 0,
    readbackAgeMs: null,
    lastFallbackReason: missing.length ? missing.join(' / ') : null,
  };
  let lastNeuralAt = null;

  const neuralPropose = (state, wind, dt, t) => {
    let out = null;
    try { out = backend.propose(state, wind, dt, t); } catch (e) { telemetry.lastFallbackReason = `model error: ${e?.message ?? e}`; }
    if (out?.dx?.length === state.x.length) {
      telemetry.inferenceCount++;
      lastNeuralAt = out.readyAtMs ?? now();
      telemetry.readbackAgeMs = 0;
      telemetry.label = 'NeDO live';
      return { dx: out.dx, v: null }; // velocities come from the accepted positions
    }
    if (out && !telemetry.lastFallbackReason?.startsWith('model error')) telemetry.lastFallbackReason = 'model returned a wrong-sized state';
    else if (!out && !telemetry.lastFallbackReason?.startsWith('model error')) telemetry.lastFallbackReason = 'readback miss';
    telemetry.misses++;
    return null;
  };

  return {
    telemetry,
    /** propose (neural or XPBD), then the shared geometric pass. Never skips a step: a miss falls back to XPBD. */
    step(dt, wind, t, colliders = []) {
      if (neural) {
        if (cloth.advance(dt, wind, t, colliders, neuralPropose)) return;
        if (lastNeuralAt !== null) telemetry.readbackAgeMs = now() - lastNeuralAt;
        telemetry.label = 'Physics · XPBD';
      }
      if (neural) telemetry.fallbackSteps++;
      cloth.advance(dt, wind, t, colliders, xpbdPropose);
    },
    /** one line for the readout's details (plan 7) */
    describe() {
      return telemetry.lastFallbackReason && telemetry.mode === 'xpbd' && telemetry.requested === 'neural'
        ? `${telemetry.label} (${telemetry.lastFallbackReason})`
        : telemetry.label;
    },
  };
}
