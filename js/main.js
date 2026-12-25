import { skills, finds, layers, steps } from './content.js';
import { minerals, art, scenes } from './art.js';
import { addDirt } from './dirt.js';
import { puzzle } from './puzzle.js';
import { codecraft, markup } from './codecraft.js';
import { World } from './world.js';
import { clamp, reduced } from './util.js';
const $ = id => document.getElementById(id);

document.querySelectorAll('h1 .w').forEach(w => { w.innerHTML = [...w.textContent].map((c, i) => `<span class="l" style="--r:${[-5, 4, -3, 6, -4, 3, -6][i % 7]}deg">${c}</span>`).join(''); });
document.querySelector('h1 .w:last-child').insertAdjacentHTML('beforeend', '<i id="ground"></i>');
$('packets').innerHTML = skills.map((s, i) => `<article class="packet" style="--c:${minerals[s.stone][0]};--t:${[-2.4, 1.6, -1.2, 2.6][i % 4]}deg"><svg viewBox="0 0 120 150" aria-hidden="true">${minerals[s.stone][1]}</svg><h4>${s.name}</h4><ul>${s.items.map(x => `<li>${x}</li>`).join('')}</ul></article>`).join('');
$('rows').innerHTML = finds.map((f, i) => `<article class="row"><i class="way" style="--x:${i % 2 ? 51.2 : 48.6}%;top:20%"></i><i class="way" style="--x:${i % 2 ? 51.2 : 48.6}%;top:78%"></i>${f.art === 'map' ? `<div class="mini">${markup}</div>` : `<div class="art"><svg viewBox="0 0 500 500" role="img" aria-label="Illustration for ${f.name}">${art[f.art]()}</svg></div>`}<div><h3>${f.name}</h3><p class="line">${f.line}</p><p>${f.text}</p>${f.stack ? `<p class="stack">${f.stack}</p>` : ''}<div>${f.links.map(([t, u]) => `<a class="btn" href="${u}" aria-label="${t}: ${f.name}">${t}</a>`).join('')}</div></div></article>`).join('');
document.querySelectorAll('.art').forEach(addDirt);
const BEDS = [['#c9efe0', '#0b3b40'], ['#ffd070', '#2a0f28'], ['#ff8f6b', '#2a0f28'], ['#b04a78', '#fff1cf'], ['#4a2a6e', '#fff1cf']];
$('beds').innerHTML = layers.map((l, i) => `<li style="--c:${BEDS[i % 5][0]};--i:${BEDS[i % 5][1]}"><b>${l.when}</b><div><h3>${l.what}</h3><p>${l.note}</p></div></li>`).join('');
codecraft(document.querySelector('.mini'));
$('steps').innerHTML = steps.map(s => `<li><svg viewBox="0 0 340 260" aria-hidden="true">${scenes[s.art]()}</svg><h3>${s.name}</h3><p>${s.text}</p></li>`).join('');
puzzle($('patch'), $('say'), $('again'));

document.fonts.load('80px Bagel').catch(() => {}).then(() => {
  const world = new World(), sun = $('sun');
  window.__world = world;
  const place = () => { const [x, y] = world.sunAt(); sun.style.left = x + 'px'; sun.style.top = y + 'px'; sun.setAttribute('aria-valuenow', Math.round(world.time * 100)); sun.setAttribute('aria-valuetext', ['Dawn', 'Day', 'Sunset', 'Night'][world.time < .16 ? 0 : world.time < .47 ? 1 : world.time < .82 ? 2 : 3]); document.documentElement.style.setProperty('--sky-ink', world.palette().ink); };
  const paint = () => world.frame(performance.now(), true);
  const setTime = t => { world.time = clamp(t); sun.classList.add('used'); place(); if (reduced) paint(); };
  let held = false;
  sun.addEventListener('pointerdown', e => { held = true; sun.setPointerCapture(e.pointerId); });
  sun.addEventListener('pointermove', e => { if (held) setTime((e.clientX / world.w - .1) / .82); });
  for (const n of ['pointerup', 'pointercancel']) sun.addEventListener(n, () => { held = false; });
  sun.addEventListener('keydown', e => { const d = { ArrowRight: .04, ArrowUp: .04, ArrowLeft: -.04, ArrowDown: -.04 }[e.key]; if (d) { e.preventDefault(); setTime(world.time + d); } });
  addEventListener('pointermove', e => { world.pointer = [e.clientX, e.clientY]; }, { passive: true });

  // relayout when the page really changes size, not when a phone hides its address bar
  let size = '', timer;
  const check = () => { const s = document.documentElement.clientWidth + ':' + $('about').offsetHeight + ':' + $('finds').offsetHeight + ':' + $('layers').offsetHeight + ':' + $('research').offsetHeight + (matchMedia('(pointer:fine)').matches ? innerHeight : ''); if (s === size) return; size = s; world.layout(); place(); if (reduced) paint(); };
  size = ''; check();
  new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(check, 120); }).observe(document.body);
  addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(check, 120); });

  const links = [...document.querySelectorAll('nav a')];
  const mark = () => { const y = scrollY + innerHeight * .45; let on = null; for (const a of links) if (document.querySelector(a.hash).offsetTop <= y) on = a; links.forEach(a => { a.classList.toggle('on', a === on); a === on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); };
  addEventListener('scroll', () => { mark(); if (reduced) paint(); }, { passive: true }); mark();

  if (reduced) paint();
  else {
    const loop = t => { if (!window.__hold) world.frame(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
    document.querySelectorAll('.l').forEach((l, i) => { setTimeout(() => l.classList.add('up'), 200 + i * 80); setTimeout(() => l.classList.remove('up'), 420 + i * 80); });
  }
});
