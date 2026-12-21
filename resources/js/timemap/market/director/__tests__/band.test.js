import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createDirector } from '../director.js';
import { mountDirectorBand } from '../band.js';
import { receipt } from '../../contracts.js';

let host, sent, director, band, right;
const key = (target, k, extra = {}) => target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...extra }));
const type = (text) => { band.input.value = text; };

beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
  sent = [];
  right = [1, 0];
  director = createDirector({ send: (e) => sent.push(e), scene: 1 });
  band = mountDirectorBand(host, director, { actors: [{ id: 'arissa', label: 'Arissa' }], getCameraRight: () => right });
});
afterEach(() => { band.dispose(); host.remove(); });

describe('director band', () => {
  it('builds one line: actor, labelled input, Send, Stop, polite status', () => {
    const root = host.querySelector('.mk-director');
    expect(root).toBeTruthy();
    expect(root.querySelector('select').textContent).toBe('Arissa');
    const input = root.querySelector('input');
    expect(input.placeholder).toBe('Walk to the right, buy groceries, add 5 people');
    expect(root.querySelector(`label[for="${input.id}"]`).textContent).toBeTruthy();
    expect([...root.querySelectorAll('button')].map((b) => b.textContent.trim())).toEqual(expect.arrayContaining(['Send', 'Stop']));
    expect(root.querySelector('[role="status"]').getAttribute('aria-live')).toBe('polite');
    expect(root.querySelector('.mk-history').hidden).toBe(true);
    expect(document.head.querySelectorAll('style[data-mk-director]')).toHaveLength(1);
  });

  it('Enter submits and reads the camera right at that moment', () => {
    type('walk right');
    right = [0, 1];
    key(band.input, 'Enter');
    expect(sent).toHaveLength(1);
    expect(sent[0].command.delta[0]).toBeCloseTo(0);
    expect(sent[0].command.delta[1]).toBeCloseTo(3);
    expect(band.input.value).toBe('');
    expect(host.querySelector('.mk-status').textContent).toBe('Sent');
  });

  it('repeated Enter does not run the order twice', () => {
    type('buy groceries');
    key(band.input, 'Enter');
    type('buy groceries');
    key(band.input, 'Enter');
    key(band.input, 'Enter', { repeat: true });
    expect(sent).toHaveLength(1);
    expect(host.querySelector('.mk-status').textContent).toBe('Already on it.');
  });

  it('a refused order shows the reason and suggestions, keeps the text, sends nothing', () => {
    type('add -2 people');
    key(band.input, 'Enter');
    expect(sent).toHaveLength(0);
    expect(band.input.value).toBe('add -2 people');
    const above = host.querySelector('.mk-above');
    expect(above.textContent).toMatch(/negative/);
    const sug = above.querySelector('[data-suggest]');
    sug.click();
    expect(band.input.value).toBe(sug.dataset.suggest);
  });

  it('shows the last receipt above the band', () => {
    type('walk right');
    key(band.input, 'Enter');
    director.receive(receipt(sent[0].id, 9, 'failed', 'Path blocked.'));
    expect(host.querySelector('.mk-above').textContent).toBe('Walk 3 m right: Failed. Path blocked.');
  });

  it('Stop cancels the selected actor at once', () => {
    host.querySelector('.mk-stop').click();
    expect(sent.map((e) => e.command)).toEqual([{ kind: 'stop', actor: 'arissa' }]);
  });

  it('Escape closes history first, then leaves the input', () => {
    const toggle = host.querySelector('.mk-history-toggle');
    toggle.click();
    expect(host.querySelector('.mk-history').hidden).toBe(false);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    band.input.focus();
    key(band.input, 'Escape');
    expect(host.querySelector('.mk-history').hidden).toBe(true);
    expect(document.activeElement).toBe(band.input);
    key(band.input, 'Escape');
    expect(document.activeElement).not.toBe(band.input);
  });

  it('history lists earlier orders, newest first', () => {
    for (const t of ['wind gust', 'nonsense here']) { type(t); key(band.input, 'Enter'); }
    const items = [...host.querySelectorAll('.mk-history li')].map((li) => li.firstChild.textContent);
    expect(items).toEqual(['nonsense here', 'wind gust']);
  });

  it('keys typed in the band never reach the map listeners', () => {
    const onWindow = vi.fn(), onDoc = vi.fn();
    window.addEventListener('keydown', onWindow);
    document.addEventListener('keyup', onDoc);
    for (const k of ['a', 'w', ' ', 'ArrowLeft', '+']) {
      key(band.input, k);
      band.input.dispatchEvent(new KeyboardEvent('keyup', { key: k, bubbles: true }));
    }
    key(host.querySelector('select'), 'ArrowDown');
    expect(onWindow).not.toHaveBeenCalled();
    expect(onDoc).not.toHaveBeenCalled();
    key(document.body, 'a');
    expect(onWindow).toHaveBeenCalledTimes(1);
    window.removeEventListener('keydown', onWindow);
    document.removeEventListener('keyup', onDoc);
  });

  it('echoes text as text, never as HTML', () => {
    const evil = '<img src=x onerror="window.__pwned=1"><b>bold</b>';
    type(evil);
    key(band.input, 'Enter');
    const root = host.querySelector('.mk-director');
    expect(root.querySelector('img')).toBeNull();
    expect(root.querySelector('b')).toBeNull();
    expect(root.querySelector('.mk-history li span').textContent).toBe(evil);
    expect(window.__pwned).toBeUndefined();
  });

  it('dispose removes every node and listener it added', () => {
    band.dispose();
    const vv = new EventTarget();
    Object.assign(vv, { height: 600, offsetTop: 0 });
    const add = vi.spyOn(EventTarget.prototype, 'addEventListener');
    const remove = vi.spyOn(EventTarget.prototype, 'removeEventListener');
    Object.defineProperty(window, 'visualViewport', { value: vv, configurable: true });
    const before = director.subscriberCount;
    const b = mountDirectorBand(host, director, { getCameraRight: () => right });
    expect(director.subscriberCount).toBe(before + 1);
    vv.dispatchEvent(new Event('resize'));
    expect(b.root.style.getPropertyValue('--mk-kb')).toMatch(/px$/);
    b.dispose();
    b.dispose();
    expect(host.childNodes).toHaveLength(0);
    expect(document.head.querySelector('style[data-mk-director]')).toBeNull();
    expect(director.subscriberCount).toBe(before);
    expect(add.mock.instances.filter((t) => t === vv)).toHaveLength(2);
    expect(add.mock.calls.length).toBeGreaterThan(5);
    const sig = (calls, inst) => calls.map((c, i) => [inst[i], c[0], c[1]]);
    const added = sig(add.mock.calls, add.mock.instances), removed = sig(remove.mock.calls, remove.mock.instances);
    for (const [t, type, fn] of added) expect(removed.some(([t2, ty2, fn2]) => t2 === t && ty2 === type && fn2 === fn)).toBe(true);
    add.mockRestore(); remove.mockRestore();
    delete window.visualViewport;
    // afterEach disposes again: harmless
    band = b;
  });
});
