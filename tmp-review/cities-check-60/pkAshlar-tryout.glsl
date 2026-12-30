float pkOn(vec2 at, float seed) { return smoothstep(0.495, 0.545, 0.62 * vnoise(at * vec2(0.10, 0.15) + seed) + 0.38 * vnoise(at * 0.45 + seed + 7.0)); }
vec2 pkCourses(vec2 p, float y, float sp, float seed, float fx, float fy) {
  float bl = sp * 2.1, i = floor(y / sp + 0.5), row = floor(y / sp), off = 0.5 * mod(row, 2.0) + 0.3 * hash(vec2(row, 3.0)), bx = p.x / bl + off, n = floor(bx + 0.5);
  float on = pkOn(vec2((n - off) * bl, (row + 0.5) * sp), seed);
  float onU = max(on, pkOn(vec2((n + (bx > n ? 1.0 : -1.0) - off) * bl, (row + 0.5) * sp), seed));
  float r2 = i > row ? row + 1.0 : row - 1.0, off2 = 0.5 * mod(r2, 2.0) + 0.3 * hash(vec2(r2, 3.0)), n2 = floor(p.x / bl + off2 + 0.5);
  float onB = max(on, pkOn(vec2((n2 - off2) * bl, (r2 + 0.5) * sp), seed));
  float bed = pkLine(y - i * sp, fy) * step(0.3, vnoise(vec2(p.x * 0.7 / sp, i * 3.3))), up = pkLine((fract(bx) - 0.5) * bl, fx);
  float t = hash(vec2(n, row) + 8.0);
  return vec2(max(bed * (0.05 + 0.41 * onB), up * 0.46 * onU), on * step(0.62, t) * 0.11 * (t - 0.3));
}
vec3 pkAshlar(vec3 c, vec2 p, float seed, float dist) {
  float fx = max(fwidth(p.x), 1e-5), fy = max(fwidth(p.y), 1e-5);
  float unit = vColor.g < vColor.r * 0.72 ? 0.24 : 0.48;
  float lvl = max(log2(max(fy * 7.5, fx * 4.0) / unit), 0.0), l0 = floor(lvl), k = smoothstep(0.15, 0.95, lvl - l0), sp = unit * exp2(l0);
  float y = p.y + 0.03 * (vnoise(vec2(p.x * 0.35, p.y * 0.2)) - 0.5);
  vec2 a = mix(pkCourses(p, y, sp, seed, fx, fy), pkCourses(p, y, sp * 2.0, seed, fx, fy), k);
  c *= 1.0 - a.y * vec3(0.8, 1.2, 1.9);
  return mix(c, PK_PEN, (1.0 - smoothstep(500.0, 1100.0, dist)) * a.x);
}
