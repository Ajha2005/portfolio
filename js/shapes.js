// Every form on the page is the same cloud of points, rearranged.
// The last `hot` points are always the accent-coloured ones, so the same thread of
// points becomes the traced answer, the cited line, the claimed cell and so on.
import { scores } from './content.js';
function rng(s) { return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const lerp = (a, b, t) => a + (b - a) * t, len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// A primitive is { w: weight, at: (u, random) => [x, y, z, shade] }.
const seg = (a, b, s = .8, w = 1) => ({ w: len(a, b) * w, at: u => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u), s] });
const link = (a, b, s = .5, w = 1) => ({ w: len(a, b) * w, at: u => { const e = u * u * (3 - 2 * u); return [lerp(a[0], b[0], u), lerp(a[1], b[1], e), lerp(a[2], b[2], e), s]; } });
const ball = (c, r, s = 1, w = 1) => ({ w: r * 10 * w, at: (u, R) => { const z = 2 * u - 1, a = u * 260, q = Math.sqrt(1 - z * z); return [c[0] + r * q * Math.cos(a), c[1] + r * z, c[2] + r * q * Math.sin(a), s]; } });
const rect = (x0, y0, z0, x1, z1, s, w = 1) => [seg([x0, y0, z0], [x1, y0, z0], s, w), seg([x1, y0, z0], [x1, y0, z1], s, w), seg([x1, y0, z1], [x0, y0, z1], s, w), seg([x0, y0, z1], [x0, y0, z0], s, w)];
const tower = (x, z, h, r, s, gap = .07) => { const l = []; for (let y = 0; y < h - gap / 2; y += gap) l.push(...rect(x - r, y, z - r, x + r, z + r, s * .5, .55)); l.push(...rect(x - r, h, z - r, x + r, z + r, s, 1.6)); for (const [a, b] of [[-r, -r], [r, -r], [r, r], [-r, r]]) l.push(seg([x + a, 0, z + b], [x + a, h, z + b], s, 1.1)); return l; };

function fill(out, from, count, prims, R, hot) {
  const sum = prims.reduce((a, p) => a + p.w, 0); let k = 0, acc = prims[0].w, start = 0;
  for (let i = 0; i < count; i++) {
    const v = (i + .5) / count * sum; while (v > acc && k < prims.length - 1) { start = acc; acc += prims[++k].w; }
    const p = prims[k].at(Math.min(1, (v - start) / prims[k].w), R); out.set([p[0], p[1], p[2], hot ? 2 : p[3]], (from + i) * 4);
  }
}
const make = (n, base, hot, seed = 1) => { const R = rng(seed), o = new Float32Array(n * 4), h = Math.round(n * .085); fill(o, 0, n - h, base, R, false); fill(o, n - h, h, hot || base, R, !!hot); return o; };

const strand = (u, off = 0, span = 1.5) => ({ w: 1, at: t => { const x = (t - .5) * 9, a = x * .62 + .5 + off + u * .5; return [x, u * span * Math.cos(a) + .34 * Math.sin(x * .8 + off * 2), u * span * Math.sin(a) * 1.25, .3 + .6 * (u + .5)]; } });
const strands = (n, off, span) => Array.from({ length: n }, (_, i) => strand(i / (n - 1) - .5, off, span));

export const shapes = {
  ribbon: { wide: true, wave: .16, rot: [.12, 0], build: n => make(n, strands(84, 0, 2.5), [strand(.13, 0, 2.5), strand(.137, 0, 2.5)]) },

  graph: { size: .95, wave: .015, rot: [.16, -.42], spin: .22, variants: 3, labels: v => [[[1.75, .42, 0], 'Wrong answer'], [G.path(v).at(-1), 'Where it came from', 1]],
    build(n, v) {
      const p = G.path(v), base = [];
      G.nodes.forEach((l, c) => l.forEach(q => base.push(ball(q, c === 3 ? .1 : .055, .95, 1.5))));
      G.edges.forEach(([c, i, j]) => base.push(link(G.nodes[c][i], G.nodes[c - 1][j], .36, .6)));
      G.nodes.forEach((l, c) => { const r = [1.42, 1.2, .95, .7][c]; base.push({ w: r * 3, at: u => [G.X[c], r * Math.cos(u * 6.2832), r * Math.sin(u * 6.2832), .3] }); });
      const hot = []; p.forEach((q, i) => { hot.push(ball(q, i === 3 ? .17 : .11, 1, 3)); if (i) hot.push(link(p[i - 1], q, 1, 2)); }); return make(n, base, hot, 4);
    } },

  pages: { wave: .012, rot: [.2, -.62], spin: .14, variants: 3, labels: v => v === 2 ? [] : [[[.95, [.42, -.12][v] + .5, D.z([4, 2][v])], ['Page 3', 'Page 5'][v]]],
    build(n, v) {
      const R = rng(9), base = [], hot = [], pick = [4, 2, -1][v];
      for (let p = 0; p < 7; p++) { const z = D.z(p), up = p === pick ? .5 : 0, s = p === pick ? 1 : .55, W = .82, H = 1.1; const c = [[-W, -H], [W, -H], [W, H], [-W, H]].map(([x, y]) => [x, y + up, z]);
        c.forEach((a, i) => base.push(seg(a, c[(i + 1) % 4], s, 1.5)));
        for (let l = 0; l < 15; l++) { const y = .88 - l * .125 + up, e = l % 5 === 4 ? -.1 + R() * .3 : .5 + R() * .16; base.push(seg([-.64, y, z], [e, y, z], s * .75, .8)); } }
      if (pick >= 0) { const y = [.42, -.12][v] + .5; for (let k = -3; k <= 3; k++) hot.push(seg([-.68, y + k * .014, D.z(pick)], [.68, y + k * .014, D.z(pick)])); }
      return make(n, base, hot.length ? hot : null, 2);
    } },

  campus: { size: .86, wave: 0, rot: [.62, .72], spin: .16, y: -.35, variants: 4, labels: v => [[[...C.mine[v].slice(0, 1), C.mine[v][2] + .12, C.mine[v][1]], 'Your cell']],
    build(n, v) {
      const mine = C.mine.slice(0, v + 1), base = [], hot = mine.flatMap(([x, z, h]) => tower(x, z, h, .17, 1, .045));
      for (const [x, z, h] of C.cells) if (!mine.some(m => m[0] === x && m[1] === z)) base.push(...(h > .1 ? tower(x, z, h, .16, .9) : rect(x - .16, 0, z - .16, x + .16, z + .16, .42)));
      return make(n, base, hot, 6);
    } },

  fan: { wave: .02, rot: [.14, -.3], spin: .16, labels: () => [[[1.45, .2, .75], 'Launch line', 1]],
    build(n) {
      const R = rng(12), base = [], path = (a, d, s, w = 1) => ({ w, at: u => { const r = 1.25 * Math.pow(1 - u, 1.35) + .1; return [lerp(-1.75, 1.6, u), .72 * u * u + d * r * Math.cos(a + u * 1.6) + .05 * Math.sin(u * 22 + a * 3) * (1 - u), d * r * Math.sin(a + u * 1.6), s]; } });
      for (let i = 0; i < 96; i++) base.push(path(R() * 6.283, .3 + .7 * Math.sqrt(R()), .55));
      for (const u of [.0, .36, .86]) base.push({ w: 1.6, at: t => { const r = 1.25 * Math.pow(1 - u, 1.35) + .1; return [lerp(-1.75, 1.6, u), .72 * u * u + r * Math.cos(t * 6.283), r * Math.sin(t * 6.283), 1]; } });
      for (let k = 0; k < 9; k++) base.push({ w: .7, at: u => [lerp(-1.75, 1.75, u), .2, -.75 + k * .1875, .4] });
      return make(n, base, [path(0, 0, 1), path(1, .03, 1), path(3, .03, 1), ball([1.6, .72, 0], .09, 1, 1)], 3);
    } },

  field: { size: .84, wave: 0, rot: [.5, .5], spin: .2, y: -.5, labels: () => [[[.44, 2.02, .22], 'The odd one out']],
    build(n) {
      const R = rng(31), base = []; for (let i = 0; i < 22; i++) for (let j = 0; j < 15; j++) { const x = -1.76 + i * .1676, z = -1.2 + j * .171; if (Math.abs(x - .42) < .09 && Math.abs(z - .17) < .09) continue; const h = .05 + R() * R() * .42 + (j % 7 > 4 ? .1 : 0); base.push(seg([x, 0, z], [x, h, z], .9, 1)); }
      const hot = []; for (let k = 0; k < 7; k++) { const a = k * .9, r = .022; hot.push(seg([.42 + r * Math.cos(a), 0, .17 + r * Math.sin(a)], [.42 + r * Math.cos(a), 1.85, .17 + r * Math.sin(a)])); } hot.push(ball([.42, 1.87, .17], .07, 1, 3)); return make(n, base, hot, 5);
    } },

  towers: { wave: 0, rot: [.16, .32], spin: .1, y: -.85, labels: () => scores.map(([, v], i) => [[-1.5 + i * .6, v * 3.1 + .13, 0], v.toFixed(3), 2]),
    build: n => make(n, [...scores.slice(1).flatMap(([, v], i) => tower(-.9 + i * .6, 0, v * 3.1, .2, .85, .055)), ...rect(-1.85, 0, -.4, 1.85, .4, .5)], tower(-1.5, 0, scores[0][1] * 3.1, .2, 1, .05), 7) },

  braid: { size: .92, wave: .1, rot: [.2, -.5], spin: .3, build: n => make(n, [-1, 1].flatMap(d => Array.from({ length: 34 }, (_, i) => ({ w: 1, at: t => { const y = (t - .5) * 3.5, a = y * 1.5 + (d > 0 ? Math.PI : 0) + (i / 33 - .5) * 1.5, r = .95 - .22 * Math.cos(y * 1.8); return [r * Math.cos(a), y, r * Math.sin(a), d > 0 ? .85 : .4]; } }))), [{ w: 1, at: t => [.012 * Math.cos(t * 900), (t - .5) * 3.5, .012 * Math.sin(t * 900), 1] }], 8) },

  ripple: { wide: true, wave: .15, rings: 1, rot: [.5, 0], y: .35, build: n => make(n, Array.from({ length: 62 }, (_, i) => { const r = .12 + i * .082; return { w: r, at: u => [r * Math.cos(u * 6.2832 + i), 0, r * Math.sin(u * 6.2832 + i), Math.max(.12, .95 - i / 68)] }; }), [ball([0, .1, 0], .06, 1)], 9) },
};

const G = (() => { // four layers of linked nodes, sources first
  const R = rng(14), X = [-1.75, -.55, .65, 1.75], N = [16, 11, 6, 3], rad = [1.3, 1.05, .78, .45];
  const nodes = N.map((n, c) => Array.from({ length: n }, (_, i) => { const a = i * 2.39996 + c, r = rad[c] * (n < 4 ? .9 : Math.sqrt((i + .6) / n)); return n < 4 ? [X[c], [.42, -.05, -.4][i] * 1, [0, .42, -.36][i]] : [X[c], r * Math.cos(a), r * Math.sin(a)]; }));
  const edges = []; for (let c = 1; c < 4; c++) nodes[c].forEach((p, i) => nodes[c - 1].map((q, j) => [Math.hypot(p[1] - q[1], p[2] - q[2]) + R() * .7, j]).sort((a, b) => a[0] - b[0]).slice(0, 4).forEach(([, j]) => edges.push([c, i, j])));
  const path = v => { let k = 0; const p = [nodes[3][0]]; for (let c = 3; c; c--) { const o = edges.filter(e => e[0] === c && e[1] === k); k = o[(v * (c === 3 ? 1 : 2) + c) % o.length][2]; p.push(nodes[c - 1][k]); } return p; };
  return { X, nodes, edges, path };
})();
const D = { z: p => (p - 3) * .42 };
const C = (() => { const R = rng(21), cells = []; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const e = R(); cells.push([-1.4 + i * .4, -1.4 + j * .4, e > .55 ? .15 + R() * R() * 1.1 : .02]); } const pick = (i, j, h) => [cells[i * 8 + j][0], cells[i * 8 + j][1], h]; return { cells, mine: [pick(4, 4, 1.35), pick(5, 4, .8), pick(4, 6, 1.05), pick(2, 5, .65)] }; })();
