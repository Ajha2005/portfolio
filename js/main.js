import { steps, projects, scores, skills, record } from './content.js';
import { scene } from './scene.js';
const $ = id => document.getElementById(id), root = document.documentElement, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Text
document.querySelector('h1').innerHTML = ['Abhavya', 'Jha'].map(w => `<b aria-hidden="true">${[...w].map(c => `<span>${c}</span>`).join('')}</b>`).join('');
$('steps').innerHTML = steps.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('');
const extra = {
  pages: `<div class="acts asks"><button aria-pressed="true">When is payment due?</button><button aria-pressed="false">Who can end the contract?</button><button aria-pressed="false">What is the CEO’s salary?</button></div><p class="reply" aria-live="polite"></p>`,
  campus: `<p class="acts"><button id="claim">Claim another cell</button></p>`,
  towers: `<dl class="scores">${scores.map(([n, v], i) => `<div class="${i ? '' : 'win'}"><dt>${n}</dt><dd>${v.toFixed(3)}</dd></div>`).join('')}</dl>`,
};
$('work').innerHTML = projects.map(p => `<section class="stage" data-shape="${p.shape}"><div class="copy"><h2 class="grow">${p.name}</h2><p class="lead">${p.line}</p><p>${p.text}</p>${extra[p.shape] || ''}<p class="links">${p.links.map(([t, u]) => `<a href="${u}" aria-label="${t}: ${p.name}">${t}</a>`).join('')}</p><p class="stack">${p.stack}</p><p class="note">${p.note || 'Tower heights are the PR-AUC scores listed, on the IEEE-CIS test set. Random guessing scores about 0.045.'}</p></div></section>`).join('');
for (const [id, rows] of [['skills', skills], ['record', record]]) $(id).innerHTML = rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');

// Scene
const stops = [...document.querySelectorAll('[data-shape]')].map(el => ({ el, shape: el.dataset.shape })), sc = scene($('scene'), stops, $('labels'), reduced);
let tr = 0, cl = 0; $('retrace').onclick = () => sc?.set('graph', tr = (tr + 1) % 3); $('claim').onclick = () => sc?.set('campus', cl = (cl + 1) % 4);
const asks = [...document.querySelectorAll('.asks button')], reply = document.querySelector('.reply'), said = ['Within 30 days of the invoice. Page 3.', 'Either side, with 60 days’ written notice. Page 5.', 'That is not in this document.'];
const ask = i => { asks.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); reply.textContent = said[i]; sc?.set('pages', i); }; asks.forEach((b, i) => b.onclick = () => ask(i)); ask(0);

// Page tone, menu marker, and headings that gain weight as they arrive
const secs = [...document.querySelectorAll('section')], links = [...document.querySelectorAll('nav a')], grow = [...document.querySelectorAll('.grow')];
const onScroll = () => {
  const h = innerHeight, now = secs.findLast(s => s.getBoundingClientRect().top < h * .5) || secs[0]; root.dataset.tone = now.dataset.tone || '';
  const on = links.findLast(a => document.querySelector(a.hash).getBoundingClientRect().top < h * .5); links.forEach(a => { a.classList.toggle('on', a === on); a === on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
  if (!reduced) for (const el of grow) { const y = el.getBoundingClientRect().top / h; if (y > -.5 && y < 1.2) el.style.setProperty('--w', Math.round(720 - 420 * Math.min(1, Math.max(0, (y - .25) / .7)))); }
};
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();

// The name reacts to the pointer, letter by letter
if (!reduced) {
  const L = [...document.querySelectorAll('h1 span')], w = L.map(() => 300); let px = -1e4, py = 0; const t0 = performance.now();
  addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; }, { passive: true });
  const tick = n => { if (scrollY < innerHeight) L.forEach((el, i) => { const r = el.getBoundingClientRect(), d = Math.hypot(px - r.left - r.width / 2, py - r.top - r.height / 2) / (innerWidth * .16), wave = 430 + 130 * Math.sin((n - t0) / 1100 - i * .5), goal = Math.min(800, wave + 380 * Math.exp(-d * d)); w[i] += (goal - w[i]) * .08; el.style.setProperty('--w', w[i].toFixed(0)); }); requestAnimationFrame(tick); }; requestAnimationFrame(tick);
}
