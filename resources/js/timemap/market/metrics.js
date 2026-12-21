// The always-visible readout, upper right (plan section 7): "31 FPS · 19 people · Physics · XPBD".
// Frames are MapLibre 'render' events, counted once each over the trailing second; the text changes
// four times a second; a still map reads Idle once its last sample is a second old.

/** Frame-interval numbers from a list of render times (seconds). Exported for tests. */
export function frameStats(times) {
  const d = [];
  for (let i = 1; i < times.length; i++) d.push((times[i] - times[i - 1]) * 1000);
  if (!d.length) return { fps: 0, medianMs: null, p95Ms: null, over100: 0 };
  const s = [...d].sort((a, b) => a - b);
  const q = (p) => s[Math.min(s.length - 1, Math.floor(p * s.length))];
  return { fps: d.length / ((times.at(-1) - times[0]) || 1), medianMs: q(0.5), p95Ms: q(0.95), over100: d.filter((x) => x > 100).length };
}

export function createReadout(container, map, { now = () => performance.now() / 1000 } = {}) {
  const el = document.createElement('div');
  el.className = 'badge badge-neutral';
  el.setAttribute('role', 'status');
  el.style.cssText = 'position:absolute;top:12px;right:56px;z-index:6;font:12px/1.4 system-ui;height:auto;padding:4px 8px';
  container.appendChild(el);
  const times = [];
  const all = [];      // every render time since the market opened, for the expanded numbers
  let extra = { people: 0, physics: '' };
  const onRender = () => {
    const t = now();
    times.push(t);
    all.push(t);
    if (all.length > 7200) all.splice(0, all.length - 7200);
    while (times.length && times[0] < t - 1) times.shift();
  };
  map.on('render', onRender);
  const show = () => {
    const t = now();
    while (times.length && times[0] < t - 1) times.shift();
    el.textContent = times.length < 2 ? `Idle · ${extra.people} people · ${extra.physics}` : `${times.length - 1} FPS · ${extra.people} people · ${extra.physics}`;
  };
  const timer = setInterval(show, 250);
  return {
    update(o) { extra = { ...extra, ...o }; },
    /** median/p95 frame interval and long stalls since the market opened */
    stats: () => frameStats(all),
    dispose() { clearInterval(timer); map.off('render', onRender); el.remove(); },
  };
}
