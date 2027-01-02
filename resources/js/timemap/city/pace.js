/**
 * Work cut in slices between the frames: a few ms at a time, and where a frame takes long (a school laptop) a fifth of the time
 * gone by. With slices of one size a slow machine got one per frame, and the streets stayed empty for minutes.
 * @param {{least?: number, most?: number, now?: () => number, pause?: () => Promise<void>}} [opts] in ms
 * @returns {() => Promise<void>} call it between two steps: it waits for the next turn once the slice is used up
 */
export function pacer({ least = 5, most = 120, now = () => performance.now(), pause = () => new Promise((r) => { setTimeout(r, 0); }) } = {}) {
  let began = now(), slice = least;
  return async () => {
    const t = now();
    if (t - began < slice) return;
    await pause();
    began = now();
    slice = Math.min(most, Math.max(least, (began - t) / 5));
  };
}
