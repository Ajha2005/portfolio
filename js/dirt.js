// Each find sits half buried. The sand slides off as it scrolls into view,
// and it can be brushed away by hand too.
import { rng, blob, TAU, reduced } from './util.js';
export function addDirt(host, seed) {
  if (reduced) return;
  const cv = document.createElement('canvas'), N = 480; cv.width = cv.height = N; cv.setAttribute('aria-hidden', 'true'); host.append(cv);
  const c = cv.getContext('2d'), R = rng(seed + 9), top = x => 318 + Math.sin(x / 74 + seed) * 20 + Math.sin(x / 29 + seed * 2) * 8 + ((x - 240) / 240) ** 4 * 90;
  const heap = (d, f) => { c.beginPath(); c.moveTo(12, 455); for (let x = 12; x <= 468; x += 6) c.lineTo(x, Math.min(455, top(x) + d)); c.quadraticCurveTo(470, 476, 400, 474); c.lineTo(80, 474); c.quadraticCurveTo(10, 476, 12, 455); c.fillStyle = f; c.fill(); };
  heap(0, '#f7bd62'); heap(9, '#e08f30'); heap(66, '#cf7a24');
  for (let i = 0; i < 46; i++) { const x = 40 + R() * 400, y = top(x) + 26 + R() * 110; if (y > 462) continue; blob(c, x, y, 3 + R() * 9, R, .3, 7, .7); c.fillStyle = R() < .5 ? '#b9651b' : '#f3ac4c'; c.fill(); }
  c.globalCompositeOperation = 'destination-out'; c.lineCap = 'round';
  let last = null, sum = 0;
  const wipe = (x, y, w = 70) => { c.lineWidth = w; c.beginPath(); c.moveTo(...(last || [x, y])); c.lineTo(x + .1, y); c.stroke(); sum += last ? Math.hypot(x - last[0], y - last[1]) : 0; last = [x, y]; if (sum > 2300) cv.classList.add('clean'); };
  cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); wipe((e.clientX - r.left) / r.width * N, (e.clientY - r.top) / r.height * N); });
  cv.addEventListener('pointerleave', () => { last = null; });
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return; o.disconnect(); let k = 0;
    const go = () => { k += .013; const row = Math.floor(k * 5), u = k * 5 - row; const p = last; last = null; c.lineWidth = 66; wipe(row % 2 ? 470 - u * 460 : 10 + u * 460, 316 + row * 36, 78); last = p; if (k < 1) requestAnimationFrame(go); else cv.classList.add('clean'); };
    setTimeout(go, 350);
  }, { threshold: .72 }).observe(host);
}
