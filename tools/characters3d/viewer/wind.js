// Hair as chains of points: each lock is held by its own shape, dragged by gusts that travel over the head,
// and kept outside the skull. No keyframes: the movement comes out of the forces.
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = a => Math.hypot(...a)
const noise = (x, s) => { const f = i => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v) }; const i = Math.floor(x), t = x - i, u = t * t * (3 - 2 * t); return (f(i) * (1 - u) + f(i + 1) * u) * 2 - 1 }
export function makeWind(chains) {
  const J = chains[0].length, S = J - 1, count = chains.length * S, data = new Float32Array(count * 12)
  const cur = chains.map(c => c.map(p => [...p])), old = chains.map(c => c.map(p => [...p]))
  const L = chains.map(c => c.slice(1).map((p, i) => len(sub(p, c[i]))))
  const C = [-.012, 0, .405], R = [.062, .058, .078]                       // the skull
  const inside = p => len([(p[0] - C[0]) / R[0], (p[1] - C[1]) / R[1], (p[2] - C[2]) / R[2]])
  const out = { data, count, gust: 0, step }
  const own = chains.map((_, k) => .72 + .56 * (noise(k + .01, 77) * .5 + .5)), REACH = .064               // every lock its own weight
  let t = 0, rest = 0
  function step(dt, dir, power) { rest += dt; const h = 1 / 120; while (rest >= h) { tick(h, dir, power); rest -= h } write() }
  function tick(h, dir, power) {
    t += h
    const g = Math.max(.12, .62 + .42 * noise(t * .55, 1) + .25 * noise(t * 1.7, 2)); out.gust += (g - out.gust) * h * 6
    cur.forEach((c, k) => {
      const rk = chains[k]
      for (let j = 1; j < J; j++) {
        const p = c[j], o = old[k][j], r = rk[j], f = j / S
        const ph = t * 2.6 - (r[0] * dir[0] + r[1] * dir[1]) * 14                        // the gust reaches the near side first
        const turb = noise(ph + r[2] * 9, 3) * .75 + noise(ph * 2.1 + r[2] * 14, 9) * .3 + noise(ph * 1.7, 30 + k) * .16
        const push = power * out.gust * (1 + .65 * turb) * (1.5 + 1.5 * f) * own[k], lift = power * out.gust * (.75 + 1.1 * noise(ph * 1.6 + 5, 40)) * f
        const stiff = 165 * (2 - own[k]) * Math.pow(1 - .62 * f, 1.6), damp = Math.exp(-5.2 * h)
        for (let a = 0; a < 3; a++) {
          const side = a < 2 ? (a ? dir[0] : -dir[1]) * noise(ph * 1.3 + r[2] * 10, 20) * power * out.gust * 1.1 * f : 0
          const acc = (r[a] - p[a]) * stiff + dir[a] * push + side + (a === 2 ? lift : 0), v = (p[a] - o[a]) * damp
          o[a] = p[a]; p[a] += v + acc * h * h
        }
      }
      for (let j = 1; j < J; j++) { const d = sub(c[j], rk[j]), l = len(d), m = REACH * j / S; if (l > m * .6) { const q = m * (1 - .4 * Math.exp(-(l - m * .6) / (m * .4))) / l; for (let a = 0; a < 3; a++) c[j][a] = rk[j][a] + d[a] * q } }
      for (let it = 0; it < 3; it++) for (let j = 1; j < J; j++) {
        const q = c[j - 1], p = c[j], d = sub(p, q), l = len(d) || 1e-6, m = (l - L[k][j - 1]) / l * (j > 1 ? .5 : 1)
        for (let a = 0; a < 3; a++) { p[a] -= d[a] * m; if (j > 1) q[a] += d[a] * m }
        const s = inside(p), s0 = Math.min(1, inside(rk[j])); if (s < s0) for (let a = 0; a < 3; a++) p[a] = C[a] + (p[a] - C[a]) * s0 / s
        const nx = p[0] + .022, nl = Math.hypot(nx, p[1]) || 1e-6, n0 = Math.min(.043, Math.hypot(rk[j][0] + .022, rk[j][1])); if (p[2] < .37 && nl < n0) { p[0] = -.022 + nx * n0 / nl; p[1] *= n0 / nl }   // the neck
      }
    })
  }
  function write() {
    let i = 0
    chains.forEach((r, k) => { for (let j = 0; j < S; j++, i++) {
      const a = sub(r[j + 1], r[j]), b = sub(cur[k][j + 1], cur[k][j]), la = len(a), lb = len(b)
      const x = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], w = la * lb + a[0] * b[0] + a[1] * b[1] + a[2] * b[2], n = Math.hypot(...x, w) || 1
      data.set([...r[j], 0], i * 4); data.set([...cur[k][j], 0], (count + i) * 4); data.set([x[0] / n, x[1] / n, x[2] / n, w / n], (2 * count + i) * 4)
    } })
  }
  write(); return out
}
