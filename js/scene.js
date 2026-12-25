// Draws the point cloud behind the page and morphs it as sections pass.
import { shapes } from './shapes.js';
const VS = `attribute vec4 a,b;attribute float s;uniform mat4 A,B;uniform vec4 wa,wb;uniform float m,t,asp,px,vel,intro;uniform vec2 ptr;varying vec2 v;varying vec2 sc;
vec3 wave(vec3 p,vec4 w){float r=length(p.xz);p.y+=w.x*mix(sin(p.x*1.3+t*.7+p.z*1.1)+.5*sin(p.x*2.9-t*.9),sin(r*5.-t*2.2)*exp(-r*.28),w.y);return p;}
void main(){float d=fract(s*7.31),k=clamp(m*1.55-d*.55,0.,1.);k=k*k*(3.-2.*k);
vec3 p=mix((A*vec4(wave(a.xyz,wa),1.)).xyz,(B*vec4(wave(b.xyz,wb),1.)).xyz,k);float bell=4.*k*(1.-k);
float n=s*6.2832,q=fract(s*91.7)*6.2832;vec3 dir=vec3(cos(n)*sin(q),cos(q),sin(n)*sin(q));
float c=bell*.9,cs=cos(c),sn=sin(c);p.xz=mat2(cs,sn,-sn,cs)*p.xz;
p+=dir*bell*(.35+.55*fract(s*33.3));p+=dir*(1.-intro)*(1.5+4.*d);p+=dir*vel*.12;p.y+=vel*.35*(d-.5);
float z=7./max(1.,7.-p.z);vec2 xy=vec2(p.x/(2.*asp),p.y/2.)*z;vec2 e=(xy-ptr)*vec2(asp,1.);float l=length(e);xy+=e/max(l,.001)*.09*exp(-l*l*22.)/vec2(asp,1.);
float hot=mix(step(1.5,a.w),step(1.5,b.w),k),sh=mix(min(a.w,1.),min(b.w,1.),k);
float run=.5+.5*sin(p.x*5.+p.y*2.+t*3.);
gl_Position=vec4(xy,0.,1.);sc=xy;gl_PointSize=px*z*mix(1.45+.7*sh,2.5+1.1*run,hot);v=vec2(sh*clamp(.35+z*z*.62-.35,.25,1.25)*mix(1.,.65,bell)*intro,hot);}`;
const FS = `precision mediump float;varying vec2 v,sc;uniform vec3 ink,sig,c1,c2;uniform float grad;void main(){float gx=clamp(sc.x*.42+sc.y*.3+.5,0.,1.);vec3 cloud=mix(ink,mix(c1,c2,gx),grad*.92);float d=length(gl_PointCoord-.5);float e=smoothstep(.5,.34,d);float al=min(1.,mix(v.x*mix(.9,1.15,grad),1.,v.y))*e;gl_FragColor=vec4(mix(cloud,sig,v.y)*al,al);}`;
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x; };

export function scene(cv, stops, labelBox, reduced) {
  const g = cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true }); if (!g) { document.documentElement.classList.add('flat'); return null; }
  const sh = (ty, src) => { const o = g.createShader(ty); g.shaderSource(o, src); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(o)); return o; };
  const pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, VS)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(pr); g.useProgram(pr);
  const U = n => g.getUniformLocation(pr, n), u = Object.fromEntries('A B wa wb m t asp px vel intro ptr ink sig c1 c2 grad'.split(' ').map(n => [n, U(n)])), at = n => g.getAttribLocation(pr, n), la = at('a'), lb = at('b'), ls = at('s');
  [la, lb, ls].forEach(l => g.enableVertexAttribArray(l)); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  const N = innerWidth < 860 ? 17000 : 38000, buf = d => { const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, d, g.STATIC_DRAW); return b; };
  const seeds = buf(Float32Array.from({ length: N }, () => Math.random())), cache = {}, variant = {};
  const get = (name, v) => cache[name + v] ||= buf(shapes[name].build(N, v));
  let W, H, asp, small, swap = null, ptr = [9, 9], tilt = [0, 0], aim = [0, 0], vel = 0, lastY = scrollY, born = performance.now(), queued = false;
  const probe = document.createElement('i'); probe.style.cssText = 'position:absolute;visibility:hidden;color:var(--ink);background:var(--signal);border-left:0 solid var(--c1,#000);border-right:0 solid var(--c2,#000)'; document.body.append(probe);
  const rgb = s => s.match(/[\d.]+/g).slice(0, 3).map(x => x / (s.startsWith('color(') ? 1 : 255));

  const matrix = (name, t) => {
    const s = shapes[name], vw = 4 * asp, k = s.wide ? (small ? .62 : Math.max(.7, vw / 7.4)) : small ? Math.min(vw / 4.7, .6) * (s.size || 1) : Math.min(vw * .205, 1.66) / 1.75 * (s.size || 1);
    const ox = s.wide || small ? 0 : vw * .222, oy = (s.wide ? (small ? .55 : .42) : small ? 1.02 : 0) + (s.y || 0) * k;
    const rx = s.rot[0] + tilt[1] * .22, ry = s.rot[1] + tilt[0] * .5 + (s.spin || 0) * (reduced ? 0 : Math.sin(t * .35)), a = Math.cos(ry), b = Math.sin(ry), c = Math.cos(rx), d = Math.sin(rx);
    return [a * k, d * b * k, -c * b * k, 0, 0, c * k, d * k, 0, b * k, -d * a * k, c * a * k, 0, ox, oy, 0, 1];
  };
  const project = (M, p) => { const x = M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12], y = M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13], z = M[2] * p[0] + M[6] * p[1] + M[10] * p[2], s = 7 / (7 - z); return [(x * s / (2 * asp) + 1) / 2 * W, (1 - y * s / 2) / 2 * H]; };

  const where = () => { // which two forms are we between, and how far
    let i = 0, m = 0; for (let k = 1; k < stops.length; k++) { const r = stops[k].el.getBoundingClientRect().top / H, x = small ? ss(.62, .04, r) : ss(.9, .12, r); if (x > 0) { i = k - 1; m = x; } }
    return m >= 1 ? [i + 1, i + 1, 0] : [i, Math.min(i + 1, stops.length - 1), reduced ? Math.round(m) : m];
  };
  let shown = '', spans = [];
  const draw = now => {
    const t = reduced ? 2 : now / 1000, [i, j, m0] = where(), a = stops[i].shape, b = stops[j].shape; let m = m0, va = variant[a] || 0, vb = variant[b] || 0, na = a, nb = b;
    if (swap && (swap.name === a && !m || swap.name === b && m)) { const p = reduced ? 1 : Math.min(1, (now - swap.at) / 1100); if (p >= 1) swap = null; else if (!m) { nb = a; vb = swap.to; va = swap.from; m = p; } } else swap = null;
    const A = matrix(na, t), B = matrix(nb, t), put = (l, bf, n) => { g.bindBuffer(g.ARRAY_BUFFER, bf); g.vertexAttribPointer(l, n, g.FLOAT, false, 0, 0); };
    put(la, get(na, va), 4); put(lb, get(nb, vb), 4); put(ls, seeds, 1);
    const cs = getComputedStyle(probe); g.uniform3fv(u.ink, rgb(cs.color)); g.uniform3fv(u.sig, rgb(cs.backgroundColor)); g.uniform3fv(u.c1, rgb(cs.borderLeftColor)); g.uniform3fv(u.c2, rgb(cs.borderRightColor)); g.uniform1f(u.grad, +cs.getPropertyValue('--grad') || 0);
    g.uniformMatrix4fv(u.A, false, A); g.uniformMatrix4fv(u.B, false, B); g.uniform4f(u.wa, shapes[na].wave, shapes[na].rings || 0, 0, 0); g.uniform4f(u.wb, shapes[nb].wave, shapes[nb].rings || 0, 0, 0);
    const k = reduced ? 1 : Math.min(1, (now - born) / 2200); g.uniform1f(u.intro, 1 - Math.pow(1 - k, 4)); g.uniform1f(u.m, m); g.uniform1f(u.t, t); g.uniform1f(u.asp, asp); g.uniform1f(u.px, cv.width / W * (small ? .82 : .95)); g.uniform1f(u.vel, reduced ? 0 : vel); g.uniform2fv(u.ptr, ptr);
    g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.POINTS, 0, N);
    const near = m0 > .5 ? b : a, L = shapes[near].labels?.(variant[near] || 0) || [], key = near + (variant[near] || 0), clear = swap ? 0 : Math.max(0, 1 - 5 * Math.min(m0, 1 - m0)), M = matrix(near, t);
    if (key !== shown) { labelBox.replaceChildren(...L.map(([, text, kind]) => Object.assign(document.createElement('span'), { textContent: text, className: ['', 'below', 'mid'][kind || 0] }))); spans = [...labelBox.children]; shown = key; }
    labelBox.style.opacity = clear; L.forEach(([p], q) => { const [x, y] = project(M, p); const over = x + spans[q].offsetWidth > W - 6; spans[q].classList.toggle('left', over && spans[q].className !== 'mid'); spans[q].style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; });
  };
  const size = () => { W = innerWidth; H = cv.clientHeight; asp = W / H; small = W < 860; const d = Math.min(devicePixelRatio || 1, 2); cv.width = W * d; cv.height = H * d; g.viewport(0, 0, cv.width, cv.height); draw(performance.now()); };
  new ResizeObserver(size).observe(cv); size();
  const once = () => { if (queued) return; queued = true; requestAnimationFrame(n => { queued = false; draw(n); }); };
  if (reduced) { addEventListener('scroll', once, { passive: true }); document.documentElement.addEventListener('transitionend', once); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', once); }
  else {
    if (matchMedia('(hover: hover)').matches) { addEventListener('pointermove', e => { const x = e.clientX / W * 2 - 1, y = 1 - e.clientY / H * 2; aim = [x, -y]; ptr = [x, y]; }, { passive: true }); document.addEventListener('pointerleave', () => { ptr = [9, 9]; aim = [0, 0]; }); }
    const loop = n => { const v = (scrollY - lastY) / H * 14; lastY = scrollY; vel += (Math.max(-1.6, Math.min(1.6, v)) - vel) * .12; tilt = tilt.map((x, i) => x + (aim[i] - x) * .045); draw(n); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  }
  let warm = 0; const prep = () => { if (warm < stops.length) { get(stops[warm++].shape, 0); setTimeout(prep, 30); } }; setTimeout(prep, 300);
  return { set(name, v) { const from = variant[name] || 0; if (v === from) return; variant[name] = v; swap = { name, from, to: v, at: performance.now() }; if (reduced) { swap = null; once(); } } };
}
