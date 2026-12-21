import { describe, it, expect, vi } from 'vitest';
import { createDirector } from '../director.js';
import { envelopeError, receipt } from '../../contracts.js';

function setup(opts = {}) {
  const sent = [];
  const d = createDirector({ send: (e) => sent.push(e), scene: 4, getTick: () => 100, ...opts });
  return { d, sent };
}

describe('createDirector', () => {
  it('wraps commands in valid envelopes with unique ids and the scene generation', () => {
    const { d, sent } = setup();
    d.submit('walk right', { cameraRight: [1, 0] });
    d.submit('wind gust');
    expect(sent).toHaveLength(2);
    for (const e of sent) { expect(envelopeError(e)).toBeNull(); expect(e.scene).toBe(4); expect(e.tick).toBe(100); }
    expect(new Set(sent.map((e) => e.id)).size).toBe(2);
    const other = setup();
    other.d.submit('wind gust');
    expect(sent.map((e) => e.id)).not.toContain(other.sent[0].id);
  });

  it('runs a sequence one step at a time, sending the next on completed', () => {
    const { d, sent } = setup();
    d.submit('walk right, then walk left', { cameraRight: [1, 0] });
    expect(sent).toHaveLength(1);
    expect(sent[0].command.delta[0]).toBeCloseTo(3);
    d.receive(receipt(sent[0].id, 101, 'accepted'));
    d.receive(receipt(sent[0].id, 102, 'running'));
    expect(sent).toHaveLength(1);
    expect(d.history.at(-1).state).toBe('running');
    d.receive(receipt(sent[0].id, 160, 'completed'));
    expect(sent).toHaveLength(2);
    expect(sent[1].command.delta[0]).toBeCloseTo(-3);
    d.receive(receipt(sent[1].id, 220, 'completed'));
    expect(d.history.at(-1).state).toBe('completed');
  });

  it('a failed step cancels the rest of its sequence', () => {
    const { d, sent } = setup();
    d.submit('buy groceries, walk right');
    d.receive(receipt(sent[0].id, 120, 'failed', 'Out of stock.'));
    expect(sent).toHaveLength(1);
    const e = d.history.at(-1);
    expect(e.state).toBe('failed');
    expect(e.steps[1].state).toBe('cancelled');
    expect(d.lastReceipt).toMatchObject({ state: 'failed', reason: 'Out of stock.', label: 'Buy groceries' });
  });

  it('a refused order sends nothing and keeps the reason and suggestions', () => {
    const { d, sent } = setup();
    const r = d.submit('add 1000 people');
    expect(r.ok).toBe(false);
    expect(sent).toHaveLength(0);
    expect(d.history.at(-1)).toMatchObject({ state: 'rejected', text: 'add 1000 people' });
    expect(d.history.at(-1).suggestions.length).toBeGreaterThan(0);
  });

  it('ignores a repeated Enter of the same pending text (no duplicate execution)', () => {
    const { d, sent } = setup();
    expect(d.submit('Buy groceries').ok).toBe(true);
    const again = d.submit('buy groceries ');
    expect(again).toMatchObject({ ok: false, duplicate: true });
    expect(sent).toHaveLength(1);
    expect(d.history).toHaveLength(1);
    d.receive(receipt(sent[0].id, 300, 'completed'));
    expect(d.submit('Buy groceries').ok).toBe(true);
    expect(sent).toHaveLength(2);
  });

  it('stop is never deduplicated and drops queued steps', () => {
    const { d, sent } = setup();
    d.submit('walk right, walk left, wind gust');
    d.stop();
    d.stop();
    expect(sent.map((e) => e.command.kind)).toEqual(['walk', 'stop', 'stop']);
    const seq = d.history[0];
    expect(seq.steps.slice(1).every((s) => s.state === 'cancelled')).toBe(true);
    d.receive(receipt(sent[0].id, 1, 'completed'));
    expect(sent).toHaveLength(3);
  });

  it('a new order replaces queued steps of the old one', () => {
    const { d, sent } = setup();
    d.submit('walk right, walk left');
    d.submit('buy figs');
    expect(d.history[0].steps[1]).toMatchObject({ state: 'cancelled', reason: 'Replaced by a new order.' });
    d.receive(receipt(sent[0].id, 5, 'cancelled', 'Replaced.'));
    expect(sent.map((e) => e.command.kind)).toEqual(['walk', 'buy']);
  });

  it('ignores unknown ids, bad states and backwards receipts', () => {
    const { d, sent } = setup();
    d.submit('wind gust');
    expect(d.receive({ id: 'nope', tick: 1, state: 'completed' })).toBe(false);
    expect(d.receive({ id: sent[0].id, tick: 1, state: 'exploded' })).toBe(false);
    expect(d.receive(null)).toBe(false);
    expect(d.receive(receipt(sent[0].id, 2, 'running'))).toBe(true);
    expect(d.receive(receipt(sent[0].id, 3, 'accepted'))).toBe(false);
    expect(d.receive(receipt(sent[0].id, 4, 'completed'))).toBe(true);
    expect(d.receive(receipt(sent[0].id, 5, 'failed'))).toBe(false);
    expect(d.history[0].state).toBe('completed');
  });

  it('a send that throws marks the step failed', () => {
    const d = createDirector({ send: () => { throw new Error('down'); } });
    d.submit('wind gust, breeze');
    expect(d.history[0].state).toBe('failed');
    expect(d.history[0].steps[1].state).toBe('cancelled');
  });

  it('setScene cancels open steps and new envelopes carry the new generation', () => {
    const { d, sent } = setup();
    d.submit('walk right');
    d.setScene(5);
    expect(d.history[0].state).toBe('cancelled');
    d.submit('walk right');
    expect(sent.at(-1).scene).toBe(5);
  });

  it('notifies subscribers, unsubscribes and disposes', () => {
    const { d } = setup();
    const fn = vi.fn();
    const off = d.subscribe(fn);
    d.submit('stop');
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn.mock.calls[0][0].last.text).toBe('stop');
    off();
    d.submit('stop');
    expect(fn).toHaveBeenCalledTimes(1);
    d.subscribe(fn);
    d.dispose();
    expect(d.subscriberCount).toBe(0);
    expect(d.submit('stop').ok).toBe(false);
  });
});
