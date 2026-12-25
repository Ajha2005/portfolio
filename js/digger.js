// The guide: a small explorer robot with a lamp and a drill.
import { TAU, clamp } from './util.js';

export function drawDigger(c, x, y, s, o) {
  const { t, dig = 0, tilt = 0, look = [0, 0], dir = 1, blink = false } = o;
  c.save();
  c.translate(x, y + (Math.sin(t * 2.1) * 2.2 - 2) * (1 - dig));
  c.scale(s, s);
  c.rotate(tilt);
  c.translate(Math.sin(t * 43) * dig * 1.1, 0);
  c.lineCap = c.lineJoin = 'round';

  // drill
  const tip = 42, top = 21, half = y => 15 * (1 - (y - top) / (tip - top + 1));
  c.fillStyle = '#9db7c9'; c.beginPath(); c.moveTo(-15, top); c.lineTo(15, top); c.lineTo(1, tip); c.lineTo(-1, tip); c.fill();
  c.fillStyle = '#6d8aa3'; c.beginPath(); c.moveTo(3, top); c.lineTo(15, top); c.lineTo(1, tip); c.fill();
  c.strokeStyle = '#e9f3f7'; c.lineWidth = 2.6;
  const turn = (t * (0.6 + dig * 26)) % 1;
  for (let i = 0; i < 4; i++) { const a = top + 1 + ((i + turn) % 4) * 5.2, w = half(a); if (w > 2) { c.beginPath(); c.moveTo(-w, a); c.lineTo(w * .92, a + 3.4); c.stroke(); } }
  c.fillStyle = '#3b1734'; c.beginPath(); c.roundRect(-18, 16, 36, 8, 4); c.fill();

  // arms
  for (const k of [-1, 1]) {
    const lift = k === dir ? -5 - dig * 5 : 2 + Math.sin(t * 2.1) * 1.5;
    c.strokeStyle = '#d8c3a5'; c.lineWidth = 6; c.beginPath(); c.moveTo(k * 23, 2); c.quadraticCurveTo(k * 33, 5, k * 34, 12 + lift); c.stroke();
    c.fillStyle = '#f0584c'; c.beginPath(); c.arc(k * 34, 13 + lift, 5, 0, TAU); c.fill();
  }

  // antenna lamp
  c.strokeStyle = '#d8c3a5'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(0, -26); c.quadraticCurveTo(-dir * 2, -34, dir * 3, -39); c.stroke();
  c.globalAlpha = .28 + Math.sin(t * 3) * .08; c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(dir * 3, -42, 12, 0, TAU); c.fill(); c.globalAlpha = 1;
  c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(dir * 3, -42, 5.6, 0, TAU); c.fill();
  c.fillStyle = '#fffbe2'; c.beginPath(); c.arc(dir * 3 - 1.6, -43.6, 1.9, 0, TAU); c.fill();

  // shell
  const shell = () => { c.beginPath(); c.roundRect(-26, -28, 52, 47, [24, 24, 17, 17]); };
  shell(); c.fillStyle = '#fff1d8'; c.fill();
  c.save(); shell(); c.clip();
  c.fillStyle = '#dcbf99'; c.beginPath(); c.rect(-40, -40, 80, 80); c.ellipse(-7, -9, 31, 31, 0, 0, TAU); c.fill('evenodd');
  c.fillStyle = '#f0584c'; c.fillRect(-30, 10, 60, 5);
  c.fillStyle = '#b83440'; c.fillRect(14, 10, 20, 5);
  c.restore();

  // visor and eyes
  c.fillStyle = '#2a0f28'; c.beginPath(); c.roundRect(-20 + dir * 2, -17, 40, 23, 11); c.fill();
  c.fillStyle = '#4a2550'; c.beginPath(); c.roundRect(-15 + dir * 2, -14.5, 15, 3.4, 2); c.fill();
  const lx = clamp(look[0], -1, 1) * 3, ly = clamp(look[1], -1, 1) * 2;
  c.fillStyle = '#7ff0dc';
  for (const k of [-1, 1]) { c.beginPath(); c.roundRect(k * 7.5 + dir * 2 + lx - 2.8, -4.5 + ly - (blink ? 1 : 4.6), 5.6, blink ? 2 : 9.2, blink ? 1 : 2.8); c.fill(); }
  c.restore();
}
