// The director band (plan section 4): the bottom 10% of the market view. One line: actor, order, Send,
// Stop, status. The last receipt sits just above it; earlier orders open on demand. Plain DOM, DaisyUI
// classes, theme names set to warm paper on the band itself (as quiz-paper.css does). Text is echoed
// with textContent only. Returns { dispose } that removes every node and listener it added.

const SVG = 'http://www.w3.org/2000/svg';
// Heroicons outline, 24 px grid
const ICON = {
  stop: 'M5.25 7.5A2.25 2.25 0 0 1 7.5 5.25h9a2.25 2.25 0 0 1 2.25 2.25v9a2.25 2.25 0 0 1-2.25 2.25h-9a2.25 2.25 0 0 1-2.25-2.25v-9Z',
  clock: 'M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
};
const STATE_TEXT = { rejected: 'Not sent', sent: 'Sent', queued: 'Waiting', accepted: 'Accepted', running: 'Running', completed: 'Done', cancelled: 'Cancelled', failed: 'Failed' };

const CSS = `
.mk-director{position:absolute;left:0;right:0;bottom:var(--mk-kb,0px);z-index:5;box-sizing:border-box;display:flex;align-items:center;
 height:10dvh;min-height:calc(48px + env(safe-area-inset-bottom,0px));
 padding:6px max(12px,env(safe-area-inset-right,0px)) calc(6px + env(safe-area-inset-bottom,0px)) max(12px,env(safe-area-inset-left,0px));
 --color-base-100:#fffcf6;--color-base-200:#faf5ea;--color-base-300:#e6dcc8;--color-base-content:#302823;
 --color-primary:#165954;--color-primary-content:#ffffff;--mk-soft:#564a40;
 background:color-mix(in oklab,var(--color-base-200) 86%,transparent);border-top:1px solid color-mix(in oklab,var(--color-base-content) 16%,transparent);
 color:var(--color-base-content);font:500 14px/1.3 Inter,Arial,sans-serif}
.mk-director .mk-line{display:flex;align-items:center;gap:8px;width:100%;min-width:0}
.mk-director .mk-input{flex:1 1 auto;min-width:0;font-size:14px}
.mk-director .mk-status{flex:none;max-width:12em;font-size:12px;color:var(--mk-soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mk-director .mk-above,.mk-director .mk-history{position:absolute;left:0;right:0;bottom:100%;box-sizing:border-box;
 padding:6px max(12px,env(safe-area-inset-left,0px));background:color-mix(in oklab,var(--color-base-200) 86%,transparent);font-size:13px}
.mk-director .mk-above{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
.mk-director .mk-above:empty,.mk-director [hidden]{display:none}
.mk-director .mk-history{max-height:40dvh;overflow:auto;margin:0;list-style:none;background:var(--color-base-100);border-top:1px solid var(--color-base-300)}
.mk-director .mk-history li{display:flex;justify-content:space-between;gap:12px;padding:4px 0}
.mk-director .mk-history .mk-soft{color:var(--mk-soft);font-size:12px}
.mk-director svg{width:16px;height:16px;flex:none}
.mk-director .mk-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
@media (max-width:560px){.mk-director .mk-actor,.mk-director .mk-history-toggle,.mk-director .mk-history{display:none}}
@media (max-width:380px){.mk-director .mk-status{display:none}}
`;

let mounts = 0, styleEl = null, uid = 0;

function icon(doc, name) {
  const svg = doc.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.5');
  svg.setAttribute('aria-hidden', 'true');
  const p = doc.createElementNS(SVG, 'path');
  p.setAttribute('stroke-linecap', 'round');
  p.setAttribute('stroke-linejoin', 'round');
  p.setAttribute('d', ICON[name]);
  svg.append(p);
  return svg;
}

/**
 * @param {HTMLElement} container the market view (positioned)
 * @param {ReturnType<import('./director.js').createDirector>} director
 * @param {{actors?:{id:string,label:string}[], getCameraRight?:()=>number[]}} opts
 */
export function mountDirectorBand(container, director, { actors = [{ id: 'arissa', label: 'Arissa' }], getCameraRight = () => [1, 0] } = {}) {
  const doc = container.ownerDocument;
  const win = doc.defaultView;
  const id = `mk-dir-${++uid}`;
  const offs = [];
  const on = (target, type, fn, opts) => { if (!target) return; target.addEventListener(type, fn, opts); offs.push(() => target.removeEventListener(type, fn, opts)); };
  const el = (tag, attrs = {}, text) => {
    const n = doc.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (text != null) n.textContent = text;
    return n;
  };

  if (mounts++ === 0) { styleEl = el('style', { 'data-mk-director': '' }); styleEl.textContent = CSS; doc.head.append(styleEl); }

  const root = el('section', { class: 'mk-director', 'aria-label': 'Director' });
  const above = el('div', { class: 'mk-above' });
  const historyList = el('ol', { class: 'mk-history', id: `${id}-history`, 'aria-label': 'Earlier orders', hidden: '' });
  const line = el('div', { class: 'mk-line' });

  const actorLabel = el('label', { class: 'mk-sr', for: `${id}-actor` }, 'Actor');
  const select = el('select', { class: 'select select-sm mk-actor', id: `${id}-actor` });
  for (const a of actors) select.append(el('option', { value: a.id }, a.label));
  const inputLabel = el('label', { class: 'mk-sr', for: `${id}-input` }, 'Order');
  const input = el('input', { class: 'input input-sm mk-input', id: `${id}-input`, type: 'text', autocomplete: 'off', spellcheck: 'false',
    enterkeyhint: 'send', maxlength: '200', placeholder: 'Walk to the right, buy groceries, add 5 people' });
  const sendBtn = el('button', { type: 'button', class: 'btn btn-sm btn-primary mk-send' }, 'Send');
  const stopBtn = el('button', { type: 'button', class: 'btn btn-sm mk-stop' });
  stopBtn.append(icon(doc, 'stop'), doc.createTextNode('Stop'));
  const histBtn = el('button', { type: 'button', class: 'btn btn-sm btn-ghost btn-square mk-history-toggle', 'aria-label': 'Earlier orders',
    'aria-expanded': 'false', 'aria-controls': `${id}-history` });
  histBtn.append(icon(doc, 'clock'));
  const status = el('span', { class: 'mk-status', role: 'status', 'aria-live': 'polite' });

  line.append(actorLabel, select, inputLabel, input, sendBtn, stopBtn, histBtn, status);
  root.append(above, historyList, line);
  container.append(root);

  const actor = () => select.value || actors[0]?.id || 'arissa';
  const historyOpen = () => !historyList.hidden;
  const setHistory = (open) => { historyList.hidden = !open; histBtn.setAttribute('aria-expanded', String(open)); };

  function submit() {
    const text = input.value.trim();
    if (!text) return;
    const res = director.submit(text, { actor: actor(), cameraRight: getCameraRight() });
    if (res.ok) input.value = '';
  }

  on(input, 'keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!e.repeat && !e.isComposing) submit();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      if (historyOpen()) setHistory(false); else input.blur();
    }
  });
  on(root, 'keydown', (e) => {
    if (e.key === 'Escape' && historyOpen()) { e.preventDefault(); setHistory(false); }
  });
  // Typing in the band never reaches the map's shortcuts.
  for (const type of ['keydown', 'keyup', 'keypress']) on(root, type, (e) => e.stopPropagation());
  on(sendBtn, 'click', submit);
  on(stopBtn, 'click', () => director.stop(actor()));
  on(histBtn, 'click', () => setHistory(!historyOpen()));
  on(above, 'click', (e) => {
    const b = e.target.closest?.('[data-suggest]');
    if (!b) return;
    input.value = b.dataset.suggest;
    input.focus();
  });

  // The keyboard on a phone or tablet: keep the band above it.
  const vv = win?.visualViewport;
  const fit = () => {
    const gap = Math.max(0, win.innerHeight - vv.height - vv.offsetTop);
    root.style.setProperty('--mk-kb', `${Math.round(gap)}px`);
  };
  if (vv) { on(vv, 'resize', fit); on(vv, 'scroll', fit); }

  let lastStatus = '';
  function render(snap) {
    const mine = [...snap.history].reverse().find((e) => e.actor === actor()) ?? snap.last;
    // status line
    let s = '';
    if (snap.notice) s = snap.notice;
    else if (mine) {
      const open = mine.steps.findIndex((x) => x.state !== 'completed');
      s = STATE_TEXT[mine.state] ?? mine.state;
      if (mine.steps.length > 1 && open >= 0 && mine.state !== 'cancelled' && mine.state !== 'failed') s = `Step ${open + 1} of ${mine.steps.length}: ${s}`;
    }
    if (s !== lastStatus) { status.textContent = s; lastStatus = s; }

    // just above: the last receipt, or why an order was refused, with orders to try
    above.replaceChildren();
    if (snap.last?.state === 'rejected') {
      above.append(el('span', {}, snap.last.reason));
      for (const t of (snap.last.suggestions ?? []).slice(0, 3)) above.append(el('button', { type: 'button', class: 'btn btn-xs btn-ghost', 'data-suggest': t }, t));
    } else if (snap.lastReceipt) {
      const r = snap.lastReceipt;
      above.append(el('span', {}, `${r.label}: ${STATE_TEXT[r.state] ?? r.state}${r.reason ? `. ${r.reason}` : ''}`));
    } else if (snap.last?.note) above.append(el('span', {}, snap.last.note));

    historyList.replaceChildren(...[...snap.history].reverse().map((e) => {
      const li = el('li');
      li.append(el('span', {}, e.text), el('span', { class: 'mk-soft' }, e.reason && e.state === 'rejected' ? `${STATE_TEXT.rejected}: ${e.reason}` : STATE_TEXT[e.state] ?? e.state));
      return li;
    }));
  }
  const unsubscribe = director.subscribe(render);
  let disposed = false;

  return {
    root,
    input,
    dispose() {
      if (disposed) return;
      disposed = true;
      unsubscribe();
      for (const off of offs.splice(0)) off();
      root.remove();
      if (--mounts === 0 && styleEl) { styleEl.remove(); styleEl = null; }
    },
  };
}
