export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = t => t * t * (3 - 2 * t);
export const TAU = Math.PI * 2;
export function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export function mix(a, b, t) {
  const x = rgb(a), y = rgb(b);
  return '#' + x.map((v, i) => Math.round(lerp(v, y[i], t)).toString(16).padStart(2, '0')).join('');
}
// Closed smooth blob through points around a centre.
export function blob(ctx, x, y, r, rand, wob = 0.18, n = 9, squash = 1) {
  const p = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, q = r * (1 - wob / 2 + rand() * wob);
    p.push([x + Math.cos(a) * q, y + Math.sin(a) * q * squash]);
  }
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = p[i % n], b = p[(i + 1) % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    i ? ctx.quadraticCurveTo(a[0], a[1], mx, my) : ctx.moveTo(mx, my);
  }
  ctx.closePath();
}
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// A cut stone as polygons: [points, shade], where shade runs from -1 (dark) to 1 (light).
export function facets(rand, r, n = 7) {
  const at = k => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + .3, q = r * k * (.93 + rand() * .14); return [Math.cos(a) * q * 1.06, Math.sin(a) * q * .96]; });
  const o = at(1), m = at(.56).map(([x, y]) => [x - r * .05, y - r * .07]);
  return [[m, .42], ...o.map((p, i) => { const j = (i + 1) % n, a = (i + .5) / n * TAU + .3; return [[p, o[j], m[j], m[i]], -Math.cos(a - .75) * .55 - .05]; })];
}
export const tone = (c, k) => k > 0 ? mix(c, '#ffffff', k) : mix(c, '#2a0f28', -k);
