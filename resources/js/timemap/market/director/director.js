// The director (plan section 4): typed text -> validated commands -> Envelopes for the world, and the
// world's Receipts back. A sequence runs one step at a time: the next step is sent when the last one
// reports completed, so a later walk never replaces an earlier one by accident.

import { envelopeError, RECEIPT_STATES } from '../contracts.js';
import { parseDirection } from './parse.js';

const TERMINAL = new Set(['completed', 'cancelled', 'failed']);
const RANK = { queued: 0, sent: 1, accepted: 2, running: 3, completed: 4, cancelled: 4, failed: 4 };
let instances = 0;

const key = (text) => String(text).toLowerCase().replace(/\s+/g, ' ').trim().replace(/[.!?]+$/, '');

/** an entry's state from its steps */
function entryState(e) {
  if (e.state === 'rejected') return 'rejected';
  const s = e.steps.map((x) => x.state);
  if (s.includes('failed')) return 'failed';
  if (s.includes('cancelled')) return 'cancelled';
  if (s.every((x) => x === 'completed')) return 'completed';
  if (s.includes('running')) return 'running';
  if (s.includes('accepted')) return 'accepted';
  return 'sent';
}

/**
 * @param {{ send:(envelope:object)=>void, scene?:number|(()=>number), getTick?:()=>number, actor?:string, historyLimit?:number }} opts
 */
export function createDirector({ send, scene = 0, getTick = () => 0, actor: defaultActor = 'arissa', historyLimit = 50 } = {}) {
  if (typeof send !== 'function') throw new Error('createDirector needs send(envelope)');
  const prefix = `dir${++instances}${Math.random().toString(36).slice(2, 7)}`;
  let seq = 0, sceneNow = typeof scene === 'function' ? null : scene, disposed = false;
  const sceneOf = () => (typeof scene === 'function' && sceneNow === null ? scene() : sceneNow);
  const history = [];
  const byEnvelope = new Map();
  const listeners = new Set();
  let lastReceipt = null, lastNotice = null;

  const view = (e) => ({
    id: e.id, text: e.text, actor: e.actor, state: entryState(e), reason: e.reason, suggestions: e.suggestions, note: e.note,
    steps: e.steps.map((s) => ({ id: s.id, label: s.label, state: s.state, reason: s.reason })),
  });
  const snapshot = () => ({ history: history.map(view), last: history.length ? view(history[history.length - 1]) : null, lastReceipt, notice: lastNotice });
  const notify = () => { const snap = snapshot(); for (const fn of [...listeners]) fn(snap); };

  const cancelStep = (s, reason) => { s.state = 'cancelled'; s.reason = reason; };
  const pending = (e) => e.state !== 'rejected' && !TERMINAL.has(entryState(e));

  function dispatch(e, s) {
    const envelope = { id: s.id, scene: sceneOf(), tick: Math.max(0, Math.floor(getTick() || 0)), command: s.command };
    const err = envelopeError(envelope);
    if (err) { s.state = 'failed'; s.reason = err; return; }
    s.state = 'sent';
    try { send(envelope); } catch { s.state = 'failed'; s.reason = 'The market did not take the order.'; }
  }

  /** send the entry's next step when nothing earlier is still open */
  function pump(e) {
    for (const s of e.steps) {
      if (s.state === 'completed') continue;
      if (s.state === 'failed' || s.state === 'cancelled') {
        for (const r of e.steps) if (r.state === 'queued') cancelStep(r, 'An earlier step did not finish.');
        return;
      }
      if (s.state === 'queued') { dispatch(e, s); if (s.state === 'failed') return pump(e); }
      return;
    }
  }

  function dropQueued(actor, reason) {
    for (const e of history) if (e.actor === actor) for (const s of e.steps) if (s.state === 'queued') cancelStep(s, reason);
  }

  function push(e) {
    history.push(e);
    while (history.length > historyLimit) {
      const old = history.shift();
      for (const s of old.steps) byEnvelope.delete(s.id);
    }
  }

  return {
    /**
     * Parse and run typed text. cameraRight is read now, at submission.
     * @returns {{ok:boolean, duplicate?:boolean, reason?:string, suggestions?:string[], entry?:object}}
     */
    submit(text, { actor = defaultActor, cameraRight } = {}) {
      if (disposed) return { ok: false, reason: 'The director is closed.' };
      const k = key(text);
      const latest = [...history].reverse().find((e) => e.state !== 'rejected' && e.actor === actor);
      const parsed = parseDirection(text, { actor, cameraRight });
      const isStop = parsed.ok && parsed.commands.length === 1 && parsed.commands[0].kind === 'stop';
      if (latest && !isStop && latest.key === k && pending(latest)) {
        lastNotice = 'Already on it.';
        notify();
        return { ok: false, duplicate: true, reason: lastNotice, entry: view(latest) };
      }
      lastNotice = null;
      const e = { id: `${prefix}-e${++seq}`, key: k, text: String(text).slice(0, 200), actor, steps: [] };
      if (!parsed.ok) {
        Object.assign(e, { state: 'rejected', reason: parsed.reason, suggestions: parsed.suggestions });
        push(e);
        notify();
        return { ok: false, reason: parsed.reason, suggestions: parsed.suggestions, entry: view(e) };
      }
      e.note = parsed.note;
      dropQueued(actor, isStop ? 'Stopped.' : 'Replaced by a new order.');
      e.steps = parsed.commands.map((command, i) => {
        const s = { id: `${prefix}-${++seq}`, command, label: parsed.labels?.[i] ?? command.kind, state: 'queued' };
        byEnvelope.set(s.id, { entry: e, step: s });
        return s;
      });
      push(e);
      pump(e);
      notify();
      return { ok: true, entry: view(e) };
    },

    /** Stop the actor's task now, whatever else is waiting. */
    stop(actor = defaultActor) { return this.submit('stop', { actor }); },

    /** A Receipt from the world. Unknown ids and backwards steps are ignored. @returns {boolean} used */
    receive(r) {
      if (disposed || !r || typeof r.id !== 'string' || !RECEIPT_STATES.includes(r.state)) return false;
      const hit = byEnvelope.get(r.id);
      if (!hit) return false;
      const { entry, step } = hit;
      if (TERMINAL.has(step.state) || RANK[r.state] <= RANK[step.state]) return false;
      step.state = r.state;
      step.reason = typeof r.reason === 'string' ? r.reason.slice(0, 200) : undefined;
      lastReceipt = { id: r.id, tick: r.tick, state: r.state, reason: step.reason, label: step.label, text: entry.text };
      if (TERMINAL.has(r.state)) pump(entry);
      notify();
      return true;
    },

    /** The scene was rebuilt: open steps cannot finish there, and new envelopes carry the new generation. */
    setScene(n) {
      sceneNow = n;
      for (const e of history) for (const s of e.steps) if (!TERMINAL.has(s.state)) cancelStep(s, 'The scene was rebuilt.');
      notify();
    },

    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    get history() { return history.map(view); },
    get lastReceipt() { return lastReceipt; },
    get subscriberCount() { return listeners.size; },
    dispose() { disposed = true; listeners.clear(); byEnvelope.clear(); },
  };
}
