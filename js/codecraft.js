// A miniature of CodeCraft: submit a solution, watch it get judged and scored,
// and see the cell it wins rise on the map. Scoring rules match the real app.
import { rng, clamp, smooth, TAU, reduced } from './util.js';
export const markup = `<canvas width="1520" height="1120" role="img" aria-label="A small isometric campus map. Yellow cells with red flags are yours, teal and violet cells belong to rivals."></canvas>
      <ol id="pipe"><li>Submit</li><li>Queue</li><li>Sandbox</li><li>Verdict</li><li>Score</li></ol>
      <p id="verdict" aria-live="polite">Pick a difficulty and submit. The scoring rules here are the real ones.</p>
      <div class="play">
        <fieldset><legend class="skip">Difficulty</legend><label><input type="radio" name="level" value="Easy" id="l1"><span>Easy</span></label><label><input type="radio" name="level" value="Medium" id="l2" checked><span>Medium</span></label><label><input type="radio" name="level" value="Hard" id="l3"><span>Hard</span></label></fieldset>
        <button class="btn" id="submit">Submit a solution</button><button class="btn ghost" id="duel">Duel a rival</button>
      </div>
      <small>A miniature of the game with made-up rivals, not live data.</small>`;
const N = 9, W = 760, H = 560, TW = 41, TH = 23, WEIGHT = { Easy: 10, Medium: 25, Hard: 50 }, CAP = 6;
const TIERS = [[55, 'Citadel', 62], [35, 'Stronghold', 44], [15, 'Settlement', 28], [0, 'Outpost', 15]];
const COL = { free: ['#ffe2ae', '#d99a5b', '#b87442'], me: ['#ffd23f', '#dc9420', '#b56d14'], a: ['#4fd1c0', '#239488', '#166a68'], b: ['#b79cf5', '#7d5fd0', '#5b41a6'], pond: ['#58b7e8', '#2b86bd', '#1e6696'], park: ['#8ccf7a', '#4c9a57', '#357544'] };
const wait = ms => new Promise(r => setTimeout(r, reduced ? 0 : ms));

export function codecraft(root) {
  const cv = root.querySelector('canvas'), c = cv.getContext('2d'), say = root.querySelector('#verdict'), go = root.querySelector('#submit'), duel = root.querySelector('#duel'), pipe = root.querySelector('#pipe'), stops = [...pipe.children].filter(e => e.tagName === 'LI');
  const R = rng(8), cells = []; let level = 'Medium', today = 0, busy = false, visible = false, sparks = [], t = 0;
  const pond = [[1, 6], [1, 7], [2, 6], [2, 7]], park = [[6, 1], [7, 1], [6, 2], [7, 2], [7, 3]], has = (l, r, q) => l.some(p => p[0] === r && p[1] === q);
  for (let r = 0; r < N; r++) for (let q = 0; q < N; q++) {
    let o = has(pond, r, q) ? 'pond' : has(park, r, q) ? 'park' : 'free', h = o === 'pond' ? -7 : 0;
    if (o === 'free') { if (r < 4 && q < 4 && R() < .62) o = 'a'; else if (r > 4 && q > 4 && R() < .66) o = 'b'; if (o !== 'free') h = [15, 28, 44, 62][(R() * R() * 4) | 0]; }
    cells.push({ r, q, o, h, y: h, v: 0, s: R() });
  }
  for (const [r, q, h] of [[4, 4, 28], [4, 3, 15], [5, 3, 44]]) { const k = cells[r * N + q]; k.o = 'me'; k.h = k.y = h; }
  const at = k => [W / 2 + (k.q - k.r) * TW, 118 + (k.q + k.r) * TH];
  const near = k => cells.filter(m => m.o === 'me').reduce((d, m) => Math.min(d, Math.abs(m.r - k.r) + Math.abs(m.q - k.q)), 99);
  const face = (f, ...p) => { c.fillStyle = f; c.beginPath(); p.forEach((v, i) => i ? c.lineTo(...v) : c.moveTo(...v)); c.closePath(); c.fill(); };
  const flag = (x, y, col) => { c.strokeStyle = '#2a0f28'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 34); c.stroke(); const w = Math.sin(t * 4 + x) * 3; c.fillStyle = col; c.beginPath(); c.moveTo(x + 1, y - 35); c.quadraticCurveTo(x + 12, y - 40 + w, x + 25, y - 29 + w); c.quadraticCurveTo(x + 12, y - 25 + w, x + 1, y - 19); c.fill(); };
  const tree = (x, y, s) => { c.fillStyle = '#5a2c18'; c.fillRect(x - 2, y - 7, 4, 9); c.fillStyle = '#2f7d4c'; c.beginPath(); c.ellipse(x, y - 19 * s, 10 * s, 15 * s, 0, 0, TAU); c.fill(); c.fillStyle = '#5bb36a'; c.beginPath(); c.ellipse(x - 3 * s, y - 23 * s, 5 * s, 8 * s, 0, 0, TAU); c.fill(); };
  function draw() {
    c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, W, H);
    const base = 46, L = [W / 2 - N * TW, 118 + (N - 1) * TH], B = [W / 2, 118 + (2 * N - 1) * TH], Q = [W / 2 + N * TW, L[1]];
    face('#2c0a1c66', [L[0] + 12, L[1] + base + 16], [B[0], B[1] + base + 24], [Q[0] - 12, Q[1] + base + 16], [B[0], L[1] - 60]);
    face('#a85a35', L, B, [B[0], B[1] + base], [L[0], L[1] + base]); face('#7f3c2a', Q, B, [B[0], B[1] + base], [Q[0], Q[1] + base]);
    face('#c97a45', L, B, [B[0], B[1] + 15], [L[0], L[1] + 15]); face('#9d5231', Q, B, [B[0], B[1] + 15], [Q[0], Q[1] + 15]);
    for (const k of cells) {
      k.v = (k.v + (k.h - k.y) * .09) * .8; k.y = reduced ? k.h : k.y + k.v;
      const [x, y0] = at(k), y = y0 - k.y, [a, b, d] = COL[k.o], w = TW * .95, h = TH * .95, z = Math.max(0, k.y);
      face(b, [x - w, y], [x, y + h], [x, y + h + z], [x - w, y + z]); face(d, [x + w, y], [x, y + h], [x, y + h + z], [x + w, y + z]);
      face(a, [x, y - h], [x + w, y], [x, y + h], [x - w, y]);
      if (k.o === 'pond') { c.strokeStyle = '#c5ecff'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 11, y + Math.sin(t * 2 + x) * 2); c.lineTo(x + 7, y + Math.sin(t * 2 + x) * 2); c.stroke(); }
      if (k.o === 'park') { tree(x - 11, y + 2, .8 + k.s * .3); tree(x + 11, y + 6, 1); }
      if (k.y > 24) { // windows on the taller tiers
        for (let j = 0; j < Math.floor(k.y / 15); j++) for (const u of [.3, .68]) { const wy = y + 9 + j * 14; c.fillStyle = '#2a0f28'; c.globalAlpha = .55; c.beginPath(); c.moveTo(x - w * u - 4, wy + h * (1 - u) - 2); c.lineTo(x - w * u + 4, wy + h * (1 - u) + 2.5); c.lineTo(x - w * u + 4, wy + h * (1 - u) + 9.5); c.lineTo(x - w * u - 4, wy + h * (1 - u) + 5); c.fill(); c.globalAlpha = 1; }
      }
      if (k.y > 40) { face(a, [x, y - h * .5 - 13], [x + w * .5, y - 13], [x, y + h * .5 - 13], [x - w * .5, y - 13]); face(b, [x - w * .5, y - 13], [x, y + h * .5 - 13], [x, y + h * .5], [x - w * .5, y]); face(d, [x + w * .5, y - 13], [x, y + h * .5 - 13], [x, y + h * .5], [x + w * .5, y]); }
      if (k.o === 'me') flag(x, y - (k.y > 40 ? 13 : 0), '#e8483f');
      if (k.glow > 0) { k.glow -= .012; c.globalAlpha = clamp(k.glow); c.strokeStyle = '#fff8e0'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x + w, y); c.lineTo(x, y + h); c.lineTo(x - w, y); c.closePath(); c.stroke(); c.globalAlpha = 1; }
    }
    sparks = sparks.filter(s => (s.l -= .018) > 0);
    for (const s of sparks) { s.vy += .22; s.x += s.vx; s.y += s.vy; c.save(); c.translate(s.x, s.y); c.rotate(s.l * 9 + s.vx); c.globalAlpha = Math.min(1, s.l * 2); c.fillStyle = s.c; c.fillRect(-5, -3, 10, 6); c.restore(); } c.globalAlpha = 1;
  }
  const burst = k => { if (reduced) return; const [x, y] = at(k); for (let i = 0; i < 34; i++) sparks.push({ x, y: y - k.h, vx: (Math.random() - .5) * 9, vy: -3 - Math.random() * 6, l: 1, c: ['#ffd23f', '#e8483f', '#4fd1c0', '#fff1cf', '#b79cf5'][i % 5] }); };
  const stage = i => { stops.forEach((s, j) => { s.classList.toggle('on', j === i); s.classList.toggle('done', j < i); }); pipe.style.setProperty('--at', Math.max(0, i)); };
  const lock = b => { busy = b; go.disabled = duel.disabled = b; };

  go.addEventListener('click', async () => {
    if (busy) return; lock(true);
    const w = WEIGHT[level], tries = 1 + (Math.random() * Math.random() * 5 | 0), pen = Math.min(tries - 1, 5) * .05 * w, bonus = Math.random() * .2 * w, score = w - pen + bonus;
    say.textContent = 'Submitted.'; stage(0); await wait(420);
    say.textContent = 'Waiting in the Redis queue.'; stage(1); await wait(680);
    say.textContent = 'Running against test cases in a sandbox with no network.'; stage(2); await wait(950);
    say.textContent = 'Accepted.'; stage(3); await wait(520); stage(4); today++;
    const [, tier, h] = TIERS.find(q => score >= q[0]), sum = `${w} for ${level.toLowerCase()}${pen ? `, minus ${pen.toFixed(1)} for ${tries} attempts` : ''}, plus ${bonus.toFixed(1)} for speed: ${score.toFixed(1)}.`;
    const free = cells.filter(k => k.o === 'free').sort((a, b) => near(a) - near(b) || a.s - b.s)[0];
    if (today > CAP) say.textContent = `${sum} You already have ${CAP} solves today, so no new land. The cap keeps the map fair.`;
    else if (!free) say.textContent = `${sum} The map is full, so land now changes hands by duel only.`;
    else { free.o = 'me'; free.h = h; free.glow = 1.6; burst(free); say.textContent = `${sum} You win ${tier === 'Outpost' ? 'an' : 'a'} ${tier}.`; }
    await wait(300); lock(false); if (reduced) draw();
  });
  duel.addEventListener('click', async () => {
    if (busy) return; const foe = cells.filter(k => k.o === 'a' || k.o === 'b').sort((a, b) => near(a) - near(b) || b.h - a.h)[0], mine = cells.filter(k => k.o === 'me').sort((a, b) => a.h - b.h)[0];
    if (!foe || !mine) { say.textContent = foe ? 'You need land to stake. Submit a solution first.' : 'No rivals left. The campus is yours.'; return; }
    lock(true); stage(-1); const rival = foe.o;
    for (const n of [3, 2, 1]) { say.textContent = `Challenge accepted. Both cells are locked. ${n}`; foe.glow = mine.glow = .8; await wait(560); }
    const win = Math.random() < .6, k = win ? foe : mine; k.o = win ? 'me' : rival; k.glow = 1.6; if (win) burst(k);
    say.textContent = win ? 'First correct answer wins. Their cell is yours.' : 'They solved it first. The cell you staked is theirs.'; lock(false); if (reduced) draw();
  });
  for (const i of root.querySelectorAll('input[name=level]')) i.addEventListener('change', () => { level = i.value; });
  const loop = n => { if (!visible) return; t = n / 1000; draw(); requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting && !reduced; if (visible && !was) requestAnimationFrame(loop); }).observe(cv); draw();
}
