// Paints the whole world behind the page: sky, field, soil, tunnel, cave.
import { lerp, clamp, smooth, TAU, rng, mix, blob, reduced } from './util.js';
import { drawDigger } from './digger.js';

const CHUNK = 700;
const PAL = [ // dawn, day, dusk, night
  { at: 0, sky: ['#7d9bd6', '#f7b8bd', '#ffe3b8'], hill: ['#c69ac4', '#a273a8', '#7a5089', '#56446b'], sun: '#fff3c4', ink: '#2a0f28', leaf: '#3f7f63', cloud: '#ffe9e2' },
  { at: .33, sky: ['#48b5e6', '#9ddcf0', '#fff0bf'], hill: ['#8fcdb8', '#5fae8e', '#3e8a69', '#2f6d4f'], sun: '#fff2a0', ink: '#2a0f28', leaf: '#3a8f52', cloud: '#ffffff' },
  { at: .62, sky: ['#ff9a76', '#ffbd7d', '#ffe49b'], hill: ['#ec7f7c', '#c8557a', '#913f78', '#5f2c63'], sun: '#fff6bf', ink: '#2a0f28', leaf: '#3f7f56', cloud: '#ffd9a8' },
  { at: 1, sky: ['#160d3a', '#33246b', '#7d4a94'], hill: ['#563a86', '#412a70', '#2f1d57', '#231343'], sun: '#fdf6e0', ink: '#fff1cf', leaf: '#2d6156', cloud: '#5b438c' },
];
const SOIL = {
  about: ['#3b1734', '#45203a'], research: ['#7d1f3f', '#8b2843'], finds: ['#f2a33a', '#ec9632'],
  layers: ['#0e5a60', '#12666a'], contact: ['#150b30', '#1b1040'],
};
const GEMS = [['#ff7aa2', '#c23f78', '#ffc1d3'], ['#5fd9cf', '#22908f', '#c4fbf3'], ['#ffd23f', '#d48a1c', '#fff1b0'], ['#9f8bff', '#5b45c4', '#d8cfff']];

export class World {
  constructor() {
    this.bg = document.getElementById('world'); this.fg = document.getElementById('front');
    this.b = this.bg.getContext('2d', { alpha: false }); this.f = this.fg.getContext('2d');
    this.time = .62; this.dust = []; this.depth = 0; this.scroll = 0; this.lastDig = 0; this.dig = 0;
    this.pointer = [innerWidth / 2, innerHeight / 2]; this.chunks = new Map(); this.born = performance.now() / 1000;
    this.dir = 1; this.layout();
  }

  layout() {
    const d = this.dpr = Math.min(devicePixelRatio || 1, 1.6);
    this.w = document.documentElement.clientWidth; this.h = this.bg.clientHeight;
    for (const c of [this.bg, this.fg]) { c.width = this.w * d; c.height = this.h * d; }
    this.small = this.w < 900;
    const top = el => el.getBoundingClientRect().top + scrollY;
    this.ground = top(document.getElementById('ground'));
    this.end = document.documentElement.scrollHeight;
    const ids = ['about', 'research', 'finds', 'layers', 'contact'];
    this.strata = ids.map((id, i) => ({ id, y: i ? top(document.getElementById(id)) : this.ground, cols: SOIL[id], i }));
    this.caveTop = this.strata[4].y;
    this.floor = top(document.getElementById('floor'));
    this.ways = [...document.querySelectorAll('.way')].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top + scrollY]; }).sort((a, b) => a[1] - b[1]);
    this.ways[0][1] = this.ground;
    const last = this.ways[this.ways.length - 1]; last[1] = this.floor;
    this.r = this.small ? 25 : 50;
    this.chunks.clear();
    this.seedItems(); this.seedRoots(); this.seedPlants(); this.seedGems();
  }

  pathX(y) {
    const p = this.ways;
    if (y <= p[0][1]) return p[0][0];
    for (let i = 1; i < p.length; i++) if (y <= p[i][1]) {
      const t = (y - p[i - 1][1]) / (p[i][1] - p[i - 1][1] || 1);
      return lerp(p[i - 1][0], p[i][0], smooth(t)) + (this.small ? 3 : 13) * Math.sin(y / 95) * Math.min(1, t * 5, (1 - t) * 5);
    }
    return p[p.length - 1][0];
  }
  edge(i, x) { // wavy top of stratum i
    if (!i) return this.ground + Math.sin(x / 90) * 3 + Math.sin(x / 37) * 1.5;
    const k = this.small ? .5 : 1;
    return this.strata[i].y + k * (Math.sin(x / 210 + i * 2.1) * 34 + Math.sin(x / 83 + i * 5) * 11 + Math.sin(x / 27 + i) * 3);
  }

  /* ---------- seeded scenery ---------- */
  seedItems() {
    const R = rng(77); this.items = [];
    const add = (y, kind, x, s) => this.items.push({ y, x, kind, s, a: R() * TAU, seed: (R() * 1e9) | 0 });
    for (let y = this.ground + 30; y < this.floor; y += this.small ? 17 : 9) add(y + R() * 20, 'pebble', R() * this.w, 3 + R() * R() * 24);
    const kinds = ['bone', 'shell', 'worm', 'key', 'bulb', 'fern', 'chip', 'tooth'];
    let n = 0;
    if (!this.small) for (let y = this.ground + 230; y < this.caveTop - 60; y += 190) {
      const side = n % 2 ? R() * .012 + .014 : .986 - R() * .012;
      add(y + R() * 80, kinds[n++ % kinds.length], side * this.w, 30 + R() * 16);
    }
  }
  seedRoots() {
    const R = rng(12); this.roots = [];
    const grow = (x, y, a, len, w, born) => {
      const pts = [[x, y]], n = Math.round(len / 9);
      const aim = Math.PI / 2 + (R() - .5) * .9;
      for (let i = 0; i < n; i++) {
        a += (R() - .5) * .55 + (aim - a) * .06;
        x += Math.cos(a) * 9; y += Math.sin(a) * 9; pts.push([x, y]);
        if (w > 1.2 && R() < .13) grow(x, y, a + (R() < .5 ? -1 : 1) * (.5 + R() * .6), (len - i * 9) * .55, w * .55, born + i / n * .9);
      }
      this.roots.push({ pts, w, born });
    };
    document.querySelectorAll('.l').forEach((l, i) => {
      const r = l.getBoundingClientRect(); if (Math.abs(r.bottom + scrollY - this.ground) > r.height * .75) return;
      const k = this.small ? .55 : 1;
      for (const f of [.3, .52, .74]) grow(r.left + r.width * f, this.ground + 2, Math.PI / 2 + (f - .5) * 1.3, (110 + R() * 190) * k, (6 + R() * 5) * k, .25 + i * .07);
    });
  }
  seedPlants() {
    const R = rng(5); this.plants = [];
    const n = this.small ? 6 : 13;
    for (let i = 0; i < n; i++) this.plants.push({ x: (i + .2 + R() * .6) / n * this.w, h: (this.small ? 60 : 105) + R() * 70, p: R() * TAU, s: (R() * 1e9) | 0 });
    this.tufts = Array.from({ length: Math.round(this.w / 9) }, () => ({ x: R() * this.w, h: 7 + R() * 17, l: (R() - .5) * 12, c: R() }));
    this.stars = Array.from({ length: 150 }, () => [R(), R() * .75, .5 + R() * 1.5, R() * TAU]);
    this.clouds = Array.from({ length: 5 }, (_, i) => ({ x: i / 5 + R() * .1, y: .12 + R() * .3, s: .6 + R() * .9, v: .3 + R() * .5 }));
  }
  seedGems() {
    const R = rng(31); this.gems = []; this.glow = [];
    const fl = this.floor + 52, n = this.small ? 9 : 20;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), x = u * this.w, d = Math.abs(u - .5) * 2;
      if (d < .3) continue;
      this.gems.push({ x: x + (R() - .5) * 30, y: fl + 12, h: (50 + d * d * 330 * (.55 + R() * .6)) * (this.small ? .5 : 1), w: 17 + d * 30 * (this.small ? .5 : 1), a: (u - .5) * -.75 + (R() - .5) * .35, c: GEMS[(R() * 4) | 0] });
    }
    this.gems.sort((a, b) => b.h - a.h);
    for (let i = 0; i < 70; i++) this.glow.push([R() * this.w, this.caveTop + 60 + R() * (this.floor - this.caveTop) * .8, R() * TAU, 1 + R() * 1.8, (R() * 4) | 0]);
  }

  /* ---------- static soil, painted once per slab ---------- */
  chunk(n) {
    let c = this.chunks.get(n);
    if (c) return c;
    if (this.chunks.size > 5) { let far, best = -1; for (const k of this.chunks.keys()) if (Math.abs(k - n) > best) { best = Math.abs(k - n); far = k; } this.chunks.delete(far); }
    c = document.createElement('canvas'); c.width = this.w * this.dpr; c.height = CHUNK * this.dpr;
    const g = c.getContext('2d'); g.scale(this.dpr, this.dpr); g.translate(0, -n * CHUNK);
    this.paintSoil(g, n * CHUNK, (n + 1) * CHUNK); this.chunks.set(n, c); return c;
  }
  wavy(g, y0, f, y1) { g.beginPath(); g.moveTo(-2, y1); for (let x = -2; x <= this.w + 12; x += 12) g.lineTo(x, f(x)); g.lineTo(this.w + 12, y1); g.closePath(); }
  paintSoil(g, y0, y1) {
    for (const s of this.strata) {
      if (s.y - 60 > y1) continue;
      const f = x => this.edge(s.i, x);
      if (s.i) { // a couple of thin marker beds above each boundary
        const prev = this.strata[s.i - 1].cols[0];
        [[46, .35], [22, .7]].forEach(([d, m]) => { this.wavy(g, 0, x => f(x) - d - Math.sin(x / 130 + d) * 8, y1); g.fillStyle = mix(prev, s.cols[0], m); g.fill(); });
      }
      this.wavy(g, 0, f, y1); g.fillStyle = s.cols[0]; g.fill();
      const next = this.strata[s.i + 1]?.y ?? this.end;
      for (let y = s.y + 150, k = 0; y < next - 70; y += 118 + (k * 53) % 90, k++) {
        if (y > y1 + 60 || y < y0 - 160) continue;
        const h = 26 + (k * 37) % 50, wob = x => y + Math.sin(x / 240 + k * 1.7) * 22 + Math.sin(x / 71 + k) * 5;
        g.beginPath(); for (let x = -2; x <= this.w + 12; x += 12) g.lineTo(x, wob(x));
        for (let x = this.w + 12; x >= -2; x -= 12) g.lineTo(x, wob(x) + h + Math.sin(x / 150 + k * 3) * 14);
        g.closePath(); g.fillStyle = s.cols[1]; g.fill();
      }
    }
    for (const it of this.items) if (it.y > y0 - 60 && it.y < y1 + 60 && it.y > this.edge(0, it.x) + 12 + it.s) this.paintItem(g, it);
  }
  zoneAt(x, y) { let z = this.strata[0]; for (const s of this.strata) if (y > this.edge(s.i, x)) z = s; return z; }
  paintItem(g, it) {
    const z = this.zoneAt(it.x, it.y), base = z.cols[0], R = rng(it.seed), light = z.id === 'finds';
    g.save(); g.translate(it.x, it.y);
    if (it.kind === 'pebble') {
      g.rotate(it.a);
      const col = mix(base, light ? '#c9631f' : '#f0a27a', .06 + R() * (light ? .2 : .1));
      blob(g, 0, 0, it.s, R, .3, 8, .68); g.fillStyle = col; g.fill();
      if (it.s > 9) { g.fillStyle = mix(col, '#ffffff', .1); g.beginPath(); g.ellipse(-it.s * .2, -it.s * .22, it.s * .4, it.s * .16, -.3, 0, TAU); g.fill(); }
      g.restore(); return;
    }
    const ink = light ? '#fff0cc' : mix(base, '#ffd9a8', .62), dk = mix(ink, base, .5), s = it.s;
    g.rotate(Math.sin(it.a) * .7); g.fillStyle = ink; g.strokeStyle = ink; g.lineCap = 'round'; g.lineWidth = s * .14;
    if (it.kind === 'bone') {
      g.lineWidth = s * .2; g.beginPath(); g.moveTo(-s * .6, 0); g.lineTo(s * .6, 0); g.stroke();
      for (const [a, b] of [[-.68, -.13], [-.68, .13], [.68, -.13], [.68, .13]]) { g.beginPath(); g.arc(a * s, b * s, s * .18, 0, TAU); g.fill(); }
    } else if (it.kind === 'shell') {
      g.beginPath(); g.moveTo(0, s * .5); g.arc(0, s * .1, s * .7, Math.PI * .92, Math.PI * 2.08); g.closePath(); g.fill();
      g.strokeStyle = dk; g.lineWidth = 2; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(0, s * .45); g.lineTo(Math.sin(k * .38) * s * .66, s * .08 - Math.cos(k * .38) * s * .62); g.stroke(); }
    } else if (it.kind === 'worm') {
      g.strokeStyle = '#ff9a9e'; g.lineWidth = s * .24; g.beginPath(); g.moveTo(-s * .8, 0); g.bezierCurveTo(-s * .4, -s * .8, 0, s * .8, s * .7, -s * .2); g.stroke();
      g.strokeStyle = '#e8697d'; g.lineWidth = s * .25; g.beginPath(); g.moveTo(-s * .24, -s * .13); g.lineTo(-s * .1, s * .06); g.stroke();
      g.fillStyle = '#2a0f28'; g.beginPath(); g.arc(s * .7, -s * .23, 2.2, 0, TAU); g.fill();
    } else if (it.kind === 'key') {
      g.lineWidth = s * .13; g.beginPath(); g.arc(-s * .45, 0, s * .24, 0, TAU); g.moveTo(-s * .2, 0); g.lineTo(s * .7, 0); g.moveTo(s * .66, 0); g.lineTo(s * .66, s * .24); g.moveTo(s * .44, 0); g.lineTo(s * .44, s * .18); g.stroke();
    } else if (it.kind === 'bulb') {
      g.beginPath(); g.arc(0, -s * .15, s * .42, Math.PI * .8, Math.PI * .2); g.lineTo(s * .18, s * .4); g.lineTo(-s * .18, s * .4); g.fill();
      g.fillStyle = dk; g.fillRect(-s * .18, s * .4, s * .36, s * .26); g.strokeStyle = dk; g.lineWidth = 2; g.beginPath(); g.moveTo(-s * .1, s * .36); g.lineTo(-s * .14, -s * .1); g.lineTo(0, s * .04); g.lineTo(s * .14, -s * .1); g.lineTo(s * .1, s * .36); g.stroke();
    } else if (it.kind === 'fern') {
      g.lineWidth = 3; g.beginPath(); g.moveTo(0, s * .8); g.quadraticCurveTo(s * .1, 0, -s * .1, -s * .8); g.stroke();
      for (let k = 0; k < 8; k++) for (const d of [-1, 1]) { const l = s * .42 * (1 - k / 9), yy = s * .6 - k * s * .17; g.save(); g.translate(0, yy); g.rotate(d * .95); g.beginPath(); g.ellipse(0, -l / 2, l * .16, l / 2, 0, 0, TAU); g.fill(); g.restore(); }
    } else if (it.kind === 'chip') {
      g.fillStyle = dk; for (let k = -2; k <= 2; k++) { g.fillRect(k * s * .2 - 2, -s * .66, 4, s * 1.32); g.fillRect(-s * .66, k * s * .2 - 2, s * 1.32, 4); }
      g.fillStyle = ink; g.beginPath(); g.roundRect(-s * .5, -s * .5, s, s, 5); g.fill(); g.fillStyle = dk; g.beginPath(); g.arc(-s * .3, -s * .3, 3.4, 0, TAU); g.fill();
    } else {
      g.beginPath(); g.moveTo(-s * .4, -s * .4); g.quadraticCurveTo(0, -s * .7, s * .4, -s * .4); g.quadraticCurveTo(s * .3, s * .2, s * .05, s * .8); g.quadraticCurveTo(-s * .35, s * .2, -s * .4, -s * .4); g.fill();
      g.fillStyle = dk; g.beginPath(); g.ellipse(0, -s * .5, s * .4, s * .15, 0, 0, TAU); g.fill();
    }
    g.restore();
  }

  /* ---------- sky and field ---------- */
  palette() {
    const t = this.time; let i = 0; while (i < PAL.length - 2 && t > PAL[i + 1].at) i++;
    const a = PAL[i], b = PAL[i + 1], k = clamp((t - a.at) / (b.at - a.at)), m = (x, y) => mix(x, y, k);
    return { sky: a.sky.map((c, j) => m(c, b.sky[j])), hill: a.hill.map((c, j) => m(c, b.hill[j])), sun: m(a.sun, b.sun), leaf: m(a.leaf, b.leaf), cloud: m(a.cloud, b.cloud), ink: k > .55 ? b.ink : a.ink };
  }
  sunAt() {
    const P = this.sunY ??= [[0, .3], [.33, .2], [.62, .3], [.8, .4], [1, .2]], t = this.time;
    let i = 0; while (i < P.length - 2 && t > P[i + 1][0]) i++;
    const k = clamp((t - P[i][0]) / (P[i + 1][0] - P[i][0]));
    return [lerp(this.small ? .16 : .1, this.small ? .84 : .92, t) * this.w, lerp(P[i][1], P[i + 1][1], smooth(k)) * this.ground + (this.small ? 46 : 0)];
  }
  drawSky(c, s, t) {
    const G = this.ground, p = this.pal, w = this.w;
    const g = c.createLinearGradient(0, 0, 0, G); g.addColorStop(0, p.sky[0]); g.addColorStop(.55, p.sky[1]); g.addColorStop(.9, p.sky[2]);
    c.fillStyle = g; c.fillRect(0, s, w, G - s + 20);
    const night = clamp((this.time - .74) / .2);
    if (night) for (const [x, y, r, ph] of this.stars) { c.globalAlpha = night * (.55 + .45 * Math.sin(t * 1.6 + ph)); c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(x * w, y * G + s * .5, r, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
    const [sx, sy0] = this.sunAt(), sy = sy0 + s * .55, r = this.small ? 42 : 62;
    for (const [k, a] of [[4.6, .09], [3.1, .12], [2, .2], [1.4, .3]]) { c.globalAlpha = a * (1 - night * .6); c.fillStyle = p.sun; c.beginPath(); c.arc(sx, sy, r * k + Math.sin(t * .9 + k) * 5, 0, TAU); c.fill(); }
    c.globalAlpha = 1; c.fillStyle = p.sun; c.beginPath(); c.arc(sx, sy, r, 0, TAU); c.fill();
    if (night > .2) { c.globalAlpha = (night - .2) * .5; c.fillStyle = '#c9b8d8'; for (const [a, b, q] of [[-20, -30, 11], [26, 26, 14], [-28, 24, 7], [30, -22, 6]]) { c.beginPath(); c.arc(sx + a, sy + b, q, 0, TAU); c.fill(); } c.globalAlpha = 1; }
    c.fillStyle = p.cloud;
    for (const k of this.clouds) {
      const x = ((k.x + t * k.v * .004) % 1.3 - .15) * w, y = k.y * G + s * .4, q = k.s * (this.small ? 44 : 80);
      c.globalAlpha = .72; c.beginPath(); for (const [a, b, u, v] of [[0, 0, 1.5, .17], [-.3, -.14, .7, .2], [.75, .1, 1.1, .12]]) { c.moveTo(x + (a + u) * q, y + b * q); c.ellipse(x + a * q, y + b * q, u * q, v * q, 0, 0, TAU); } c.fill();
    }
    c.globalAlpha = 1;
    const H = [[.47, 60, 330, .34], [.56, 48, 250, .25], [.67, 40, 390, .15]];
    H.forEach(([at, amp, len, par], i) => {
      const k = this.small ? .55 : 1, y = G * at + s * par, f = x => y - Math.sin(x / (len * k) + i * 2.3 + 1) * amp * k - Math.sin(x / (len * .37 * k) + i) * amp * .3 * k;
      const lg = c.createLinearGradient(0, y - amp, 0, G); lg.addColorStop(0, p.hill[i]); lg.addColorStop(1, mix(p.hill[i], p.sky[2], .28));
      c.fillStyle = lg; this.wavy(c, 0, f, G + 20); c.fill();
      if (i === 1) for (let j = 0; j < (this.small ? 9 : 22); j++) { // poplars along the ridge
        const x = (Math.sin(j * 12.99) * 4375.5 % 1 + 1) % 1 * w, h = (18 + (j * 31) % 26) * k * 1.3, yy = f(x) + 5;
        c.fillStyle = mix(p.hill[2], p.hill[1], .35); c.beginPath(); c.moveTo(x - h * .17, yy); c.quadraticCurveTo(x - h * .3, yy - h * .55, x, yy - h); c.quadraticCurveTo(x + h * .3, yy - h * .55, x + h * .17, yy); c.fill();
      }
    });
    // the ploughed field, rows running to a vanishing point
    const fy = G * .8 + s * .06; c.fillStyle = p.hill[3]; c.fillRect(0, fy, w, G - fy + 20);
    const vx = w * .5, vy = fy - G * .16, n = this.small ? 9 : 17;
    c.save(); c.beginPath(); c.rect(0, fy, w, G - fy + 20); c.clip(); c.fillStyle = mix(p.hill[3], p.hill[1], .42);
    for (let i = -n; i <= n; i++) { const a = i * w / n * .95, u = w / n * .36; c.beginPath(); c.moveTo(vx, vy); c.lineTo(vx + a * 1.6 - u, G + 20); c.lineTo(vx + a * 1.6 + u * .5, G + 20); c.fill(); }
    c.restore();
  }
  leaf(c, l, col, hi) { c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-l * .42, -l * .5, 0, -l); c.quadraticCurveTo(l * .42, -l * .5, 0, 0); c.fill(); c.fillStyle = hi; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .42, -l * .5, 0, -l); c.fill(); }
  plant(c, q, t) {
    const R = rng(q.s), p = this.pal, dk = mix(p.leaf, '#1d1236', .22), hi = mix(p.leaf, '#d8f07a', .3), k = q.h / 150;
    const near = clamp(1 - Math.abs(this.pointer[0] - q.x) / 170) * Math.sign(q.x - this.pointer[0]) * (this.scroll < this.h ? .3 : 0);
    q.push = lerp(q.push || 0, near, .08);
    for (let st = 0; st < 3; st++) {
      const lean = (st - 1) * .38 + (R() - .5) * .2 + q.push + Math.sin(t * 1.1 + q.p + st) * .045, h = q.h * (st === 1 ? 1 : .74);
      c.save(); c.translate(q.x + (st - 1) * 7, this.ground + 4);
      let x = 0, y = 0, a = lean * .4; const N = 7;
      c.strokeStyle = dk; c.lineWidth = 5 * k; c.lineCap = 'round';
      const pts = [];
      c.beginPath(); c.moveTo(0, 0);
      for (let i = 1; i <= N; i++) { a += lean * .16; x += Math.sin(a) * h / N; y -= Math.cos(a) * h / N; c.lineTo(x, y); pts.push([x, y, a]); }
      c.stroke();
      pts.forEach(([px, py, pa], i) => { if (i < 1) return; for (const d of [-1, 1]) { c.save(); c.translate(px, py); c.rotate(pa + d * (1.15 - i * .07) + Math.sin(t * 1.7 + i + q.p) * .05); this.leaf(c, (45 - i * 2.6) * k, p.leaf, i % 2 ? hi : dk); c.restore(); } });
      const [fx, fy, fa] = pts[N - 1], white = R() < .4;
      for (let b = 0; b < (st === 1 ? 3 : 1); b++) {
        c.save(); c.translate(fx + (b - 1) * 17 * k * (st === 1 ? 1 : 0), fy - 8 * k - (b === 1 ? 10 * k : 0)); c.rotate(fa + b + Math.sin(t + b) * .1); const r = 14 * k;
        c.fillStyle = white ? '#fffaf0' : '#d9b2ff';
        for (let j = 0; j < 5; j++) { c.save(); c.rotate(j * TAU / 5); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-r * .85, -r * .7, 0, -r * 1.25); c.quadraticCurveTo(r * .85, -r * .7, 0, 0); c.fill(); c.restore(); }
        c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(0, 0, r * .33, 0, TAU); c.fill(); c.restore();
      }
      c.restore();
    }
  }

  drawRoots(c, t) {
    const age = reduced ? 9 : t - this.born;
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const r of this.roots) {
      const k = clamp((age - r.born) / 1.5); if (!k) continue;
      const n = Math.max(1, Math.round((r.pts.length - 1) * (1 - (1 - k) ** 2)));
      for (let q = 0; q < 3; q++) {
        const a = Math.floor(n * q / 3), b = Math.floor(n * (q + 1) / 3); if (b <= a) continue;
        c.strokeStyle = r.w > 3 ? '#f3cfa4' : '#c98f86'; c.lineWidth = r.w * (1 - q * .3);
        c.beginPath(); c.moveTo(...r.pts[a]); for (let i = a + 1; i <= Math.min(b, r.pts.length - 1); i++) c.lineTo(...r.pts[i]); c.stroke();
      }
    }
  }

  tunnelPath(c, a, b, r) {
    const L = [], Q = [];
    for (let y = a; ; y = Math.min(b, y + 12)) {
      const x = this.pathX(y), sl = clamp((this.pathX(y + 6) - this.pathX(y - 6)) / 12, -2.4, 2.4), k = Math.hypot(1, sl), wob = Math.sin(y / 23) * 3 + Math.sin(y / 11 + 1) * 2;
      L.push([x - (r + wob) / k * 1, y + sl * r / k]); Q.push([x + (r - wob) / k, y - sl * r / k]); if (y >= b) break;
    }
    c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p));
    const x = this.pathX(b), last = Q[Q.length - 1], first = L[L.length - 1];
    c.quadraticCurveTo(x + (first[0] - x), b + r * 1.25, x, b + r * 1.1); c.quadraticCurveTo(x + (last[0] - x), b + r * 1.25, ...last);
    for (let i = Q.length - 1; i >= 0; i--) c.lineTo(...Q[i]); c.closePath();
  }

  drawCave(c, t, s) {
    const top = this.caveTop, fl = this.floor + (this.small ? 26 : 50), w = this.w;
    const g = c.createLinearGradient(0, top + 60, 0, fl); g.addColorStop(0, '#150b30'); g.addColorStop(1, '#3a2378');
    // the chamber
    c.beginPath(); c.moveTo(-10, fl + 20);
    for (let x = -10; x <= w + 20; x += 20) { const u = x / w, d = Math.abs(u - .5) * 2, st = Math.max(0, Math.sin(x / 61) * Math.sin(x / 23)) * 46; c.lineTo(x, top + 95 + d * d * d * 210 + st); }
    c.lineTo(w + 20, fl + 20); c.closePath(); c.fillStyle = g; c.fill();
    for (const [x, y, ph, r, k] of this.glow) { c.globalAlpha = .35 + .6 * Math.max(0, Math.sin(t * .9 + ph)); c.fillStyle = GEMS[k][2]; c.beginPath(); c.arc(x + Math.sin(t * .4 + ph) * 9, y + Math.cos(t * .3 + ph) * 7, r, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
    const gem = q => {
      const [m, d, l] = q.c, a = q.w, h = q.h; c.save(); c.translate(q.x, q.y); c.rotate(q.a);
      const f = (col, ...p) => { c.fillStyle = col; c.beginPath(); p.forEach((v, i) => i ? c.lineTo(...v) : c.moveTo(...v)); c.fill(); };
      f(d, [a * .15, 0], [a, 0], [a * 1.05, -h * .78], [a * .1, -h], [a * .15, -h * .7]);
      f(m, [-a, 0], [a * .2, 0], [a * .15, -h * .7], [-a * 1.05, -h * .72]);
      f(l, [-a * 1.05, -h * .72], [a * .15, -h * .7], [a * .1, -h]);
      c.globalAlpha = .2 + .25 * Math.max(0, Math.sin(t * .8 + q.x)); f('#ffffff', [-a * .7, -h * .08], [-a * .45, -h * .08], [-a * .5, -h * .66], [-a * .75, -h * .66]); c.globalAlpha = 1;
      c.restore();
    };
    for (const q of this.gems) gem(q);
    // the lake, with the crystals upside down in it
    c.save(); c.beginPath(); c.rect(0, fl, w, this.end - fl + 5); c.clip();
    c.fillStyle = '#241557'; c.fillRect(0, fl, w, this.end - fl + 5);
    c.save(); c.translate(0, fl * 2 + 6); c.scale(1, -1); c.globalAlpha = 1; for (const q of this.gems) gem(q); c.restore();
    c.fillStyle = '#241557b8'; c.fillRect(0, fl, w, this.end - fl + 5);
    for (let i = 0; i < 26; i++) { const y = fl + 8 + i * i * .42 + i * 4, x = w / 2 + Math.sin(i * 2.4 + t * .5) * w * .3, l = 40 + (i * 47) % 160; c.strokeStyle = i % 3 ? '#8d7ae066' : '#ffe27a88'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - l / 2, y); c.quadraticCurveTo(x, y + Math.sin(t * 1.4 + i) * 3, x + l / 2, y); c.stroke(); }
    c.restore();
    // the ledge the digger lands on
    const lx = this.pathX(this.floor), k = this.small ? .6 : 1;
    c.fillStyle = '#5a3d9c'; c.beginPath(); c.ellipse(lx, fl + 4, 165 * k, 24 * k, 0, 0, TAU); c.fill();
    c.fillStyle = '#7b5cc4'; c.beginPath(); c.ellipse(lx, fl - 2, 160 * k, 19 * k, 0, 0, TAU); c.fill();
  }

  /* ---------- every frame ---------- */
  frame(now, jump = false) {
    const t = reduced ? 1 : now / 1000, s = this.scroll = scrollY, { b, f, dpr, w, h } = this;
    this.pal = this.palette();
    const stand = this.small ? 23 : 41;
    const maxS = this.end - h, near = smooth(clamp((s - maxS + 700) / 700)); // land on the ledge exactly at the end of the page
    const target = clamp(s + lerp(h * .52, this.floor - maxS, near), this.ground - stand + 2, this.floor);
    const prev = this.depth || target;
    this.depth = reduced || jump || s < 4 && prev < this.h ? target : lerp(prev, target, .13);
    if (Math.abs(this.depth - target) > h * 1.3) this.depth = target - Math.sign(target - prev) * h * 1.2;
    const dy = this.depth - prev, fresh = this.depth > this.lastDig + .4;
    this.lastDig = Math.max(this.lastDig, this.depth);
    this.dig = lerp(this.dig, clamp(Math.abs(dy) / 3), .16);

    b.setTransform(dpr, 0, 0, dpr, 0, -s * dpr); f.setTransform(dpr, 0, 0, dpr, 0, 0); f.clearRect(0, 0, w, h); f.translate(0, -s);
    if (s < this.ground) { this.drawSky(b, s, t); for (const p of this.plants) this.plant(b, p, t); }
    for (let n = Math.max(0, Math.floor(s / CHUNK)); n * CHUNK < s + h; n++) if ((n + 1) * CHUNK > this.ground - 10) b.drawImage(this.chunk(n), 0, n * CHUNK, w, CHUNK);
    if (s + h > this.caveTop + 60) this.drawCave(b, t, s);
    if (s < this.ground + 330) this.drawRoots(b, t);

    // the tunnel so far
    const surf = this.ground - 6, bottom = Math.min(this.lastDig, this.caveTop + 140);
    if (this.lastDig > this.ground + 4) {
      const a = Math.max(surf, s - 90), z = Math.min(bottom, s + h + 90);
      if (z > a) {
        this.tunnelPath(b, a, z, this.r + 7); b.fillStyle = 'rgba(20,5,24,.3)'; b.fill();
        this.tunnelPath(b, a, z, this.r); b.fillStyle = '#1d0a20'; b.fill();
        b.save(); b.clip(); b.fillStyle = '#34152f';
        for (let y = Math.floor(a / 34) * 34; y < z; y += 34) { const k = Math.floor(y / 34), x = this.pathX(y) + Math.sin(k * 7.3) * this.r * .8; b.beginPath(); b.ellipse(x, y, 5 + k % 4 * 3, 4 + k % 3 * 2, k, 0, TAU); b.fill(); }
        b.restore();
      }
    }

    const x = this.pathX(this.depth), y = this.depth, slope = this.pathX(y + 12) - this.pathX(y - 12), size = this.small ? .56 : 1;
    if (Math.abs(slope) > 2) this.dir = Math.sign(slope) * (dy < -.2 ? -1 : 1);
    // torch light
    if (y > this.ground + 10) {
      const R = this.r * 3.6, g = b.createRadialGradient(x, y, 4, x, y, R); g.addColorStop(0, 'rgba(255,226,122,.62)'); g.addColorStop(.4, 'rgba(255,190,90,.2)'); g.addColorStop(1, 'rgba(255,190,90,0)');
      b.fillStyle = g; b.fillRect(x - R, y - R, R * 2, R * 2);
    }
    if (fresh && !reduced && y > this.ground - 30 && y < this.caveTop + 130) for (let i = 0; i < 2; i++) { const z = this.zoneAt(x, y + 30); this.dust.push({ x: x + (Math.random() - .5) * this.r, y: y + this.r * .7, vx: (Math.random() - .5) * 7, vy: -2 - Math.random() * 6, r: 2 + Math.random() * 6 * size, c: mix(z.cols[0], '#ffd9a8', Math.random() * .4), l: 1 }); }
    // splash of soil in front of the letters
    if (s < this.ground + 40) for (const q of this.tufts) {
      f.strokeStyle = mix(this.pal.leaf, q.c > .5 ? '#d8f07a' : '#1d1236', .3); f.lineWidth = 3.4; f.lineCap = 'round';
      const sway = Math.sin(t * 1.5 + q.x / 60) * 3, gy = this.edge(0, q.x) + 5; f.beginPath(); f.moveTo(q.x, gy); f.quadraticCurveTo(q.x, gy - q.h * .6, q.x + q.l + sway, gy - q.h); f.stroke();
    }
    this.dust = this.dust.filter(d => (d.l -= .022) > 0);
    for (const d of this.dust) { d.vy += .34; d.x += d.vx; d.y += d.vy; f.globalAlpha = Math.min(1, d.l * 2); f.fillStyle = d.c; f.beginPath(); f.arc(d.x, d.y, d.r, 0, TAU); f.fill(); } f.globalAlpha = 1;
    const look = [(this.pointer[0] - x) / 200, (this.pointer[1] + s - y) / 200];
    drawDigger(f, x, y, size, { t, dig: this.dig, tilt: clamp(slope / 60, -.35, .35) * this.dig, look, dir: this.dir, blink: (t % 4.3) < .13 && !reduced });
  }
}
