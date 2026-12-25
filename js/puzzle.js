// Find the fake stone: each tap reveals its distance, in roots, from the fake.
import { rng, TAU, reduced, facets, tone } from './util.js';
const NS = 'http://www.w3.org/2000/svg', W = 760, H = 640;
const STONE = '#f0c987', HEAT = ['#e0303f', '#ff7043', '#ffa351', '#ffd070', '#ffe9b8', '#fff6e2'];
const el = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };

function plan(seed) {
  const R = rng(seed), P = [];
  for (let tries = 0; P.length < 15 && tries < 6000; tries++) { const p = [70 + R() * (W - 140), 64 + R() * (H - 128)]; if (P.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > 142)) P.push(p); }
  const E = [];
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
    const mx = (P[i][0] + P[j][0]) / 2, my = (P[i][1] + P[j][1]) / 2, r = Math.hypot(P[i][0] - mx, P[i][1] - my);
    if (P.every((q, k) => k === i || k === j || Math.hypot(q[0] - mx, q[1] - my) > r)) E.push([i, j, R()]);
  }
  // drop some roots, but keep everything connected
  const reach = (es, s) => { const d = Array(P.length).fill(-1); d[s] = 0; const q = [s]; for (const u of q) for (const [a, b] of es) { const v = a === u ? b : b === u ? a : -1; if (v >= 0 && d[v] < 0) { d[v] = d[u] + 1; q.push(v); } } return d; };
  let keep = E; for (const e of E) if (e[2] < .42) { const n = keep.filter(x => x !== e); if (!reach(n, 0).includes(-1)) keep = n; }
  const bad = Math.floor(R() * P.length); return { P, E: keep, bad, d: reach(keep, bad) };
}
export function puzzle(host, say, again) {
  let seed = 20, nodes, raf, digs, visible = false;
  const start = () => {
    const g = plan(seed), R = rng(seed + 1); seed = (Math.random() * 1e6) | 0; digs = 0; let over = false;
    say.textContent = 'No digs yet.';
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': 'Stones joined by roots' }); host.replaceChildren(svg);
    const roots = g.E.map(([a, b]) => { const dark = el('path', { fill: 'none', stroke: '#4c1029', 'stroke-width': 17, 'stroke-linecap': 'round' }), top = el('path', { fill: 'none', stroke: '#f0b48e', 'stroke-width': 7, 'stroke-linecap': 'round' }); svg.append(dark); return { a, b, dark, top, c: (R() - .5) * 46 }; });
    roots.forEach(r => svg.append(r.top));
    nodes = g.P.map(([x, y], i) => {
      const r = 38 + R() * 9, o = el('g', { class: 'stone', tabindex: 0, role: 'button', 'aria-label': `Stone ${i + 1}` }), q = el('g'), cut = facets(R, r).map(([p, k]) => [el('polygon', { points: p.map(v => v.map(n => n.toFixed(1))).join(' ') }), k]);
      const paint = c => cut.forEach(([e, k]) => { for (const a of ['fill', 'stroke']) e.setAttribute(a, tone(c, k)); });
      q.append(el('ellipse', { cx: 5, cy: 9, rx: r * 1.03, ry: r * .95, fill: '#4c1029' }), ...cut.map(e => e[0])); paint(STONE);
      const t = el('text', { y: 12 }); q.append(t); o.append(q); svg.append(o);
      const node = { x, y, hx: x, hy: y, vx: 0, vy: 0, p: R() * TAU, o, q, t, r, i };
      const open = () => {
        if (over || node.done) return; node.done = true; digs++; const k = g.d[i];
        paint(HEAT[Math.min(k, 5)]);
        if (k) { t.textContent = k; o.setAttribute('aria-label', `Stone ${i + 1}, ${k} roots from the fake`); say.textContent = `${k} root${k > 1 ? 's' : ''} away. ${digs} dig${digs > 1 ? 's' : ''} so far.`; }
        else { over = true; o.setAttribute('aria-label', 'The fake stone'); face(q, r); say.textContent = digs === 1 ? 'Found the fake in 1 dig. That was luck.' : `Found the fake in ${digs} digs.`; roots.forEach(e => { if (e.a === i || e.b === i) e.top.setAttribute('stroke', '#ff5d5d'); }); }
        node.vy -= 7; for (const e of roots) { const m = e.a === i ? e.b : e.b === i ? e.a : -1; if (m >= 0) nodes[m].vy += 3; }
      };
      let from = null, moved = 0;
      o.addEventListener('pointerdown', e => { from = [e.clientX, e.clientY]; moved = 0; if (e.pointerType === 'mouse') { o.setPointerCapture(e.pointerId); node.held = true; e.preventDefault(); } });
      o.addEventListener('pointermove', e => { if (!node.held) return; moved = Math.max(moved, Math.hypot(e.clientX - from[0], e.clientY - from[1])); const b = svg.getBoundingClientRect(); if (moved > 6) { node.x = (e.clientX - b.left) / b.width * W; node.y = (e.clientY - b.top) / b.height * H; if (reduced) draw(0); } });
      o.addEventListener('pointerup', () => { node.held = false; });
      o.addEventListener('pointercancel', () => { node.held = false; moved = 99; });
      o.addEventListener('click', () => { if (moved < 7) open(); });
      o.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
      return node;
    });
    host.answer = g.bad; host.roots = roots; draw(0);
  };
  const face = (q, r) => { q.insertAdjacentHTML('beforeend', `<path d="M${-r * .5} ${-r * .62}l${r * .42} ${r * .5}-${r * .3} ${r * .22} ${r * .62} ${r * .24}-${r * .2} ${r * .42}" fill="none" stroke="#2a0f28" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><g class="ring" fill="none" stroke="#ffb3a8" stroke-width="4"><circle r="${r * 1.35}"/><circle r="${r * 1.7}" opacity=".45"/></g>`); };
  const draw = t => {
    for (const n of nodes) {
      if (!n.held) { const tx = n.hx + Math.sin(t / 1500 + n.p) * 5, ty = n.hy + Math.cos(t / 1300 + n.p) * 5; n.vx = (n.vx + (tx - n.x) * .06) * .86; n.vy = (n.vy + (ty - n.y) * .06) * .86; n.x += n.vx; n.y += n.vy; }
      n.o.setAttribute('transform', `translate(${n.x.toFixed(1)} ${n.y.toFixed(1)})`);
    }
    for (const e of host.roots) { const a = nodes[e.a], b = nodes[e.b], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, d = `M${a.x.toFixed(1)} ${a.y.toFixed(1)}Q${((a.x + b.x) / 2 - dy / l * e.c).toFixed(1)} ${((a.y + b.y) / 2 + dx / l * e.c).toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`; e.dark.setAttribute('d', d); e.top.setAttribute('d', d); }
  };
  const loop = t => { if (!visible) return; draw(t); raf = requestAnimationFrame(loop); };
  again.addEventListener('click', start); start();
  if (!reduced) new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting; if (visible && !was) raf = requestAnimationFrame(loop); }).observe(host);
}
