import { rng, facets, tone } from './util.js';
// Drawings for the skill cards and the buried finds. All plain SVG.
const P = '#2a0f28';
const pt = (cx, cy, r, a) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];

// One crystal: base centre, height, half width, lean in degrees, [mid, dark, light].
const shard = (x, y, h, w, lean, [m, d, l]) => `<g transform="translate(${x} ${y}) rotate(${lean})"><path d="M${-w} 0V${-h * .74}L${w * .1} ${-h * .7} ${w * .25} 0z" fill="${m}"/><path d="M${w * .25} 0L${w * .1} ${-h * .7} ${w} ${-h * .78}V0z" fill="${d}"/><path d="M${-w} ${-h * .74}L${w * .05} ${-h} ${w * .1} ${-h * .7}z" fill="${l}"/><path d="M${w * .05} ${-h}L${w} ${-h * .78} ${w * .1} ${-h * .7}z" fill="${m}"/><path d="M${-w * .62} ${-h * .12}V${-h * .6}" stroke="#fff" stroke-opacity=".6" stroke-width="${w * .22}" stroke-linecap="round"/></g>`;
const cluster = (list, c) => list.map(a => shard(...a, c)).join('') + `<path d="M12 146q6-20 28-16 16-12 32 0 30-6 36 16z" fill="${P}"/><path d="M12 146q6-20 28-16l-6 16z" fill="#4a2550"/>`;
export const minerals = {
  citrine: ['#ffe08a', cluster([[38, 140, 74, 12, -20], [84, 140, 82, 13, 18], [60, 142, 126, 17, 0]], ['#f7a823', '#cf7312', '#ffe9ae'])],
  rose: ['#f9b4c1', cluster([[30, 140, 58, 11, -30], [46, 140, 108, 14, -10], [88, 140, 66, 12, 26], [70, 142, 92, 14, 9]], ['#e23e73', '#a51d55', '#ffc4d5'])],
  jade: ['#a8e0cf', cluster([[92, 140, 60, 11, 30], [36, 140, 92, 15, -14], [72, 142, 118, 16, 8]], ['#1f9d8a', '#0f6b70', '#b6f3e4'])],
  amethyst: ['#cdb4f5', cluster([[32, 140, 70, 12, -24], [92, 140, 54, 10, 30], [52, 141, 100, 14, -6], [76, 142, 122, 15, 8]], ['#8a5be0', '#5a35ab', '#e2d3ff'])],
};

const shadow = `<ellipse cx="250" cy="450" rx="165" ry="20" fill="#b85c18" opacity=".55"/>`;

function tablet() {
  const row = (y, w, c) => `<rect x="132" y="${y}" width="${w}" height="13" rx="6" fill="${c}"/>`;
  return `${shadow}<g transform="rotate(-6 250 250)">
  <path d="M112 62l262-14 26 22-6 352-276 18-26-20z" fill="#7a5f86"/><path d="M92 82q4-22 26-24l234-10q24 0 26 24l-8 318q-2 22-24 24l-236 14q-24 0-24-24z" fill="#e9dcf2"/>
  <path d="M352 48q24 0 26 24l-8 318q-2 22-24 24l-30 2q30-160 6-367z" fill="#c9b3d9"/>
  ${row(110, 190, '#8d72a0')}${row(140, 215, '#b8a0c9')}${row(168, 180, '#b8a0c9')}
  <rect x="120" y="196" width="238" height="66" rx="16" fill="#ffd23f"/>${row(212, 206, P)}${row(236, 130, P)}
  ${row(284, 214, '#b8a0c9')}${row(312, 160, '#b8a0c9')}${row(340, 200, '#b8a0c9')}
  <path d="M92 300l34 20-20 26 36 40M250 414l-8-34 22-14" fill="none" stroke="#8d72a0" stroke-width="5" stroke-linejoin="round"/></g>
  <g class="float"><path d="M334 214h96q22 0 22 22v52q0 22-22 22h-40l-30 30 2-30h-28q-22 0-22-22v-52q0-22 22-22" fill="#e8483f"/><path d="M430 214q22 0 22 22v52q0 22-22 22h-20q14-50 0-96z" fill="#bb2c38"/><text x="381" y="277" font-family="Bagel,sans-serif" font-size="40" fill="#fff1cf" text-anchor="middle">p. 12</text></g>`;
}
function daruma() {
  return `${shadow}<path d="M250 62c112 0 182 82 178 196-3 118-72 190-178 190S75 376 72 258C68 144 138 62 250 62" fill="#e23a34"/><path d="M300 68c84 20 131 94 128 190-3 118-72 190-178 190 130-60 150-250 50-380" fill="#b4232f"/>
  <path d="M250 124c80 0 124 38 122 92-2 58-56 78-122 78s-120-20-122-78c-2-54 42-92 122-92" fill="#fff1d6"/><path d="M296 128c52 10 78 44 76 88-2 58-56 78-122 78 70-26 86-100 46-166" fill="#f0d4ab"/>
  <path d="M148 172q34-40 84-14M352 172q-34-40-84-14" stroke="${P}" stroke-width="19" fill="none" stroke-linecap="round"/>
  <circle cx="196" cy="214" r="33" fill="#fffdf6" stroke="${P}" stroke-width="6"/><circle cx="196" cy="214" r="17" fill="${P}"/><circle cx="203" cy="207" r="5" fill="#fff"/><circle cx="304" cy="214" r="33" fill="#fffdf6" stroke="${P}" stroke-width="6"/>
  <path d="M220 262q30 18 60 0" stroke="${P}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M150 256q-14 18-2 34M350 256q14 18 2 34" stroke="${P}" stroke-width="8" fill="none" stroke-linecap="round"/>
  <g fill="none" stroke="#ffd23f" stroke-width="10" stroke-linecap="round"><path d="M112 326q30-34 62 0 8 36-24 36M388 326q-30-34-62 0-8 36 24 36M150 104q100-46 200 0"/></g>
  <text x="250" y="408" text-anchor="middle" font-size="86" font-weight="700" fill="#ffd23f" font-family="'Hiragino Mincho ProN','Yu Mincho','Noto Serif CJK JP',serif">予測</text>`;
}
function ammonite() {
  const cx = 262, cy = 252, b = .158, n = 46, R = a => 17 * Math.exp(b * a); let s = '';
  const cols = ['#fff1cf', '#ffd9b0', '#f7b9a4', '#e58ba3', '#b96aa8', '#7f58ae'];
  for (let i = 0; i < n; i++) {
    const a0 = i * .405, a1 = a0 + .43, o0 = R(a0), o1 = R(a1), i0 = R(a0 - Math.PI * 2) * .98, i1 = R(a1 - Math.PI * 2) * .98, bad = i === 38, k = bad ? '#e8483f' : cols[Math.min(5, Math.floor(i / n * 6))], am = (a0 + a1) / 2;
    const [ax, ay] = pt(cx, cy, i0, a0), [bx, by] = pt(cx, cy, o0, a0), [px, py] = pt(cx, cy, R(am) * 1.055, am), [dx, dy] = pt(cx, cy, o1, a1), [ex, ey] = pt(cx, cy, i1, a1);
    s += `<path d="M${ax} ${ay}L${bx} ${by}Q${px} ${py} ${dx} ${dy}L${ex} ${ey}Z" fill="${k}" stroke="${P}" stroke-width="${2 + i / 16}" stroke-linejoin="round"/>`;
    const [hx, hy] = pt(cx, cy, o0 * .93, am - .1), [jx, jy] = pt(cx, cy, o0 * .74, am - .1);
    if (i > 14) s += `<path d="M${hx} ${hy}L${jx} ${jy}" stroke="#fff" stroke-opacity=".45" stroke-width="${i / 8}" stroke-linecap="round"/>`;
  }
  return `<ellipse cx="250" cy="468" rx="165" ry="16" fill="#b85c18" opacity=".55"/><g transform="rotate(20 250 250) translate(8 4) scale(.94)">${s}</g>`;
}
function coins() {
  const coin = (x, y, r, a, bad) => { const [m, d, l] = bad ? ['#38b3a4', '#1f7f7a', '#a9f0e2'] : ['#ffd23f', '#d98a1c', '#fff1a8']; return `<g transform="translate(${x} ${y}) rotate(${a})"><ellipse cy="9" rx="${r}" ry="${r * .62}" fill="${d}"/><ellipse rx="${r}" ry="${r * .62}" fill="${m}"/><ellipse rx="${r * .72}" ry="${r * .43}" fill="none" stroke="${d}" stroke-width="4"/><path d="M${-r * .7} ${-r * .28}Q${-r * .3} ${-r * .56} ${r * .1} ${-r * .55}" stroke="${l}" stroke-width="5" fill="none" stroke-linecap="round"/></g>`; };
  const pile = [[150, 186, 40, -14], [212, 168, 44, 8], [290, 170, 42, -6], [350, 188, 40, 16], [182, 142, 40, 10], [320, 140, 40, -12], [250, 130, 46, 4]].map(a => coin(...a)).join('');
  return `${shadow}${pile}<g class="float">${coin(262, 78, 48, -16, true)}</g><path d="M112 196q138 46 276 0c62 60 66 252-138 252S50 256 112 196" fill="#4b2a7c"/><path d="M330 210q34-4 58-14c62 60 66 252-138 252 110-30 130-140 80-238" fill="#341a5e"/><path d="M98 182q152 54 304 0 14 26-8 42-144 46-288 0-22-16-8-42" fill="#7449b0"/>
  <path d="M84 300q166 62 332 0" stroke="#ff9fb5" stroke-width="12" fill="none"/><g fill="#ffd23f">${[0, 1, 2, 3, 4, 5, 6].map(i => { const x = 112 + i * 46, y = 344 + Math.sin(i / 6 * Math.PI) * 26; return `<path d="M${x} ${y}l15-19 15 19-15 19z"/>`; }).join('')}</g><path d="M112 260q-14 40 0 84" stroke="#a47be0" stroke-width="10" fill="none" stroke-linecap="round"/>`;
}
// Three small cross-sections for the research section: soil below, a plant above.
const cut = (x, y, r, c = '#f0c987', more = '') => `<g transform="translate(${x} ${y})">${facets(rng(Math.round(x * 7 + y)), r).map(([p, k]) => `<polygon points="${p.map(v => v.map(n => n.toFixed(1))).join(' ')}" fill="${tone(c, k)}" stroke="${tone(c, k)}"/>`).join('')}${more}</g>`;
const RED = '#e0303f', crack = '<path d="M-9-11l8 9-6 5 11 5-4 8" stroke="#2a0f28" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
const ground = sky => `<path d="M34 6h272q28 0 28 28v82H6V34Q6 6 34 6" fill="${sky}"/><path d="M6 112q80-14 164-2t164 0v108q0 36-36 36H42q-36 0-36-36z" fill="#3b1734"/><path d="M6 168q90-16 170 0t158-4v24q-80 14-160 2T6 194z" fill="#4b2342"/>`;
const stem = (x, h, c, droop = 0) => `<path d="M${x} 116q${droop * .2}-${h * .6} ${droop}-${h}" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>${[.35, .62, .9].map((k, i) => [-1, 1].map(d => `<path transform="translate(${x + droop * k * k} ${116 - h * k}) rotate(${d * (62 - i * 14) + droop * .7})" d="M0 0q-15-20 0-44 15 24 0 44" fill="${c}"/>`).join('')).join('')}`;
const bloom = (x, y, c) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<path transform="rotate(${a})" d="M0 0q-16-12 0-25 16 13 0 25" fill="${c}"/>`).join('')}<circle r="6" fill="#ffd23f"/></g>`;
const rootsTo = (pts, c, w) => pts.map(d => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`).join('');
const net = ['M170 116Q150 146 92 160', 'M170 116Q176 150 184 176', 'M170 116Q210 130 262 152', 'M184 176Q214 200 252 218', 'M92 160Q88 190 112 220'];
const good = (skip = false) => cut(92, 160, 21) + cut(184, 178, 22) + cut(262, 152, 20) + cut(112, 222, 18) + (skip ? '' : cut(252, 219, 22, RED, crack));
export const scenes = {
  plant: () => `${ground('#ffbd7d')}<circle cx="272" cy="52" r="24" fill="#fff3b8"/>${stem(170, 72, '#3f8f5a')}${bloom(170, 40, '#d9b2ff')}${rootsTo(net.slice(0, 3).concat(net[4]), '#f0b48e', 5)}<path d="M184 176Q214 200 252 218" stroke="#ff6b6b" stroke-width="5" stroke-dasharray="3 11" stroke-linecap="round" fill="none"/>${good()}<g class="float"><path d="M300 214h-22m9-10l-11 10 11 10" stroke="#e8483f" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  trace: () => `${ground('#c98bb8')}${stem(170, 58, '#8a8f3c', 34)}${bloom(210, 66, '#b9a48e')}${rootsTo(net, '#f0b48e', 5)}<path class="flow" d="M170 116Q176 150 184 176Q214 200 252 218" stroke="#ffd23f" stroke-width="9" stroke-dasharray="16 14" stroke-linecap="round" fill="none"/>${good()}<g class="float"><circle cx="252" cy="216" r="33" fill="#fff" fill-opacity=".16" stroke="#fff1cf" stroke-width="8"/><path d="M277 191l25-27" stroke="#fff1cf" stroke-width="12" stroke-linecap="round"/></g>`,
  lift: () => `${ground('#8fd6de')}<circle cx="60" cy="50" r="22" fill="#fff3b8"/>${stem(170, 76, '#3f8f5a')}${bloom(170, 36, '#fffaf0')}${bloom(143, 56, '#d9b2ff')}${bloom(198, 56, '#d9b2ff')}${rootsTo([net[0], net[1], net[2], net[4]], '#f0b48e', 5)}<ellipse cx="252" cy="219" rx="24" ry="19" fill="#1d0a20"/>${good(true)}<g class="float">${cut(286, 62, 24, RED, crack)}</g>${cut(184, 178, 22, '#5fd9cf')}`,
};

export const art = { tablet, daruma, ammonite, coins };
