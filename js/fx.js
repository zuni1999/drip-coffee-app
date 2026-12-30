/* Ice, coffee and beans with real gravity, drawn on one canvas above the app. */
(() => {
const g = window.gsap, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const load = s => { const i = new Image(); i.src = 'img/' + s; return i; }, ICE = load('sprite-ice.webp'), BEAN = load('sprite-bean.webp');
const c = document.createElement('canvas'); c.className = 'gl fxc'; const x = c.getContext('2d'); let P = [], on = false, last = 0, W = 402, H = 874, D = 2, scroller = () => 0;
const COL = { coffee: ['#7a4216', '#b8763a', '#e9b67c'], milk: ['#cdb08c', '#f3e2c9', '#ffffff'], ice: ['#b9d3d6', '#eefafa', '#ffffff'] };
/* one glossy droplet per liquid, stretched along its path when drawn */
const DROP = Object.fromEntries(Object.entries(COL).map(([k, [a, b, w]]) => { const d = document.createElement('canvas'); d.width = d.height = 48; const q = d.getContext('2d'), r = q.createRadialGradient(18, 16, 2, 24, 24, 22); r.addColorStop(0, w); r.addColorStop(.35, b); r.addColorStop(1, a); q.fillStyle = r; q.beginPath(); q.arc(24, 24, 22, 0, 7); q.fill(); q.fillStyle = '#ffffffd0'; q.beginPath(); q.ellipse(16, 13, 5, 3, -.7, 0, 7); q.fill(); return [k, d]; }));
function size(h) { H = h; D = Math.min(2, devicePixelRatio * (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--s')) || 1)); c.width = W * D; c.height = H * D; c.style.height = H + 'px'; }
function tick(now) {
  const dt = Math.min(.12, (now - last) / 1000 || .016); last = now; x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H); const st = scroller();
  P = P.filter(p => {
    p.t += dt; if (p.t < 0) return true; p.vy += (p.g ?? 1500) * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.drag) { p.vx *= 1 - p.drag * dt; p.vy *= 1 - p.drag * dt; }
    if (p.hit !== undefined && p.y >= p.hit && p.vy > 0) { p.done?.(p); return false; } if (p.t > p.life || p.y > H + 160) return false;
    const y = p.y - (st - p.s0), a = p.life < 90 ? Math.min(1, (p.life - p.t) / .22) : 1; x.globalAlpha = Math.max(0, a);
    if (p.img) { const f = Math.floor(Math.abs(p.f += p.spin * dt)) % 24, s = p.img.naturalWidth / 6; if (p.blur) x.globalAlpha *= .85; x.save(); x.translate(p.x, y); x.rotate(p.r += p.vr * dt); x.drawImage(p.img, f % 6 * s, Math.floor(f / 6) * s, s, s, -p.s / 2, -p.s / 2, p.s, p.s); x.restore(); }
    else { const v = Math.hypot(p.vx, p.vy), k = Math.min(1.9, 1 + v / 700), s = p.s * Math.min(1, (p.life - p.t) * 4); x.save(); x.translate(p.x, y); x.rotate(Math.atan2(p.vy, p.vx)); x.drawImage(DROP[p.c], -s * k / 2, -s / k / 2, s * k, s / k); x.restore(); }
    return true;
  });
  x.globalAlpha = 1; if (P.length) requestAnimationFrame(tick); else { on = false; x.clearRect(0, 0, W, H); }
}
function add(p) { if (calm) return; p.s0 = scroller(); p.t = -(p.wait || 0); P.push(p); if (!on) { on = true; last = performance.now(); requestAnimationFrame(tick); } }
const rnd = (a, b) => a + Math.random() * (b - a);
/* a crown of droplets */
function splash(X, Y, { n = 18, power = 1, mix = ['coffee', 'coffee', 'milk'], spread = 1, size: z = 1, up = 1 } = {}) { for (let i = 0; i < n; i++) { const a = rnd(-1, 1), v = rnd(170, 520) * power; add({ x: X + a * 26 * spread, y: Y, vx: a * 210 * spread * power, vy: -v * up * (1 - Math.abs(a) * .35), s: rnd(2.5, 10) * z, c: mix[i % mix.length], life: rnd(.7, 1.3) }); } }
/* one cube falls to a height, then the callback */
function ice(X, from, to, { s = 58, wait = 0, done, vx = 0, vy = 60 } = {}) { if (calm) return done?.(); add({ x: X - vx * .3, y: from, vx, vy, hit: to, img: ICE, f: rnd(0, 24), spin: rnd(16, 30) * (Math.random() < .5 ? -1 : 1), r: rnd(0, 6), vr: rnd(-3, 3), s, life: 99, wait, done }); }
function toss(X, Y, kind, o = {}) { add({ x: X, y: Y, vx: rnd(-160, 160), vy: rnd(-700, -380), img: kind === 'ice' ? ICE : BEAN, f: rnd(0, 24), spin: rnd(12, 34), r: rnd(0, 6), vr: rnd(-4, 4), s: rnd(26, 54), life: 3, ...o }); }
window.FX = { canvas: c, size, splash, ice, toss, clear: () => { P = []; }, set scroller(f) { scroller = f; }, rnd };

/* ---------- the living glass: the photo's coffee, milk and splash keep flowing ---------- */
const V = 'attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0,1);}';
const F = `precision mediump float;varying vec2 u;uniform sampler2D s,m;uniform float t,ag,rv;
vec2 fl(vec2 p){return vec2(sin(p.y*13.+cos(p.x*9.)*1.4+t*.16),cos(p.x*15.+sin(p.y*8.)*1.6-t*.13));}
void main(){vec4 k=texture2D(m,u);vec2 c=u-vec2(.515,.513);c.y*=1.31;float cup=k.r,liq=k.g*(1.-k.b);
 float A=.026+.05*ag,p1=fract(t*.24),p2=fract(t*.24+.5),w=abs(p1*2.-1.);vec2 f=fl(u);
 vec2 tn=normalize(vec2(c.y,-c.x)+1e-4);vec2 dir=mix(tn*.011*(1.+1.5*ag)+f*.003,f*A,step(.5,cup));float am=mix(1.,liq,step(.5,cup));
 vec2 wob=vec2(sin(u.y*24.+t*9.),cos(u.x*20.+t*8.))*ag*.006*mix(1.,liq,cup);
 vec2 a=u-dir*(p1-.5)*am+wob,b=u-dir*(p2-.5)*am+wob;
 if(cup<.5){if(texture2D(m,a).r>.3)a=u;if(texture2D(m,b).r>.3)b=u;}
 vec4 o=mix(texture2D(s,a),texture2D(s,b),w);
 float an=fract(atan(c.x,c.y)/6.2832+1.04);float show=smoothstep(0.,.14,rv*1.16-an);
 gl_FragColor=o*mix(show,1.,cup);}`;
const live = new Set();
function glass(host) {
  if (host._cup) return host._cup; const photo = host.querySelector('img'), c2 = document.createElement('canvas'); c2.width = 564; c2.height = 739; c2.className = 'gl cupgl'; const gl = c2.getContext('webgl', { premultipliedAlpha: true, antialias: false });
  const o = host._cup = { ag: 0, rv: 1, x: 0, y: 0, k: 1, sq: 0, r: 0, host, ready: false }; if (!gl || calm) return o;
  const prog = gl.createProgram(), sh = (t, q) => { const z = gl.createShader(t); gl.shaderSource(z, q); gl.compileShader(z); gl.attachShader(prog, z); }; sh(gl.VERTEX_SHADER, V); sh(gl.FRAGMENT_SHADER, F); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return o;
  gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const loc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(prog, n), ut = U('t'), ua = U('ag'), ur = U('rv'), tex = (i, im) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, i === 0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); for (const q of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); };
  const mk = load('hero-mask.webp'), src = new Image(); src.src = photo.src; Promise.all([mk.decode(), src.decode()]).then(() => { tex(0, src); tex(1, mk); gl.uniform1i(U('s'), 0); gl.uniform1i(U('m'), 1); host.append(c2); photo.style.visibility = 'hidden'; o.ready = true; const t0 = performance.now(); let seen = true; new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(host);
    (function f() { if (!c2.isConnected) { gl.getExtension('WEBGL_lose_context')?.loseContext(); return; } requestAnimationFrame(f); if (!seen || document.hidden) return; o.ag *= .972; gl.uniform1f(ut, (performance.now() - t0) / 1000 + 3); gl.uniform1f(ua, Math.min(1.4, o.ag)); gl.uniform1f(ur, o.rv); gl.drawArrays(gl.TRIANGLES, 0, 3); })(); }).catch(() => {});
  return o;
}
const pose = o => { o.host.style.transformOrigin = '51.5% 51.3%'; o.host.style.transform = `translate(${o.x}px,${o.y}px) rotate(${o.r}deg) scale(${o.k * (1 + o.sq)},${o.k * (1 - o.sq)})`; };
/* where a point of the photo is on the phone right now */
function spot(o, px, py) { const h = o.host, w = h.offsetWidth, H2 = h.offsetHeight, q = h.parentElement.getBoundingClientRect(), ph = document.getElementById('phone').getBoundingClientRect(), S = ph.width / 402, a = o.r * Math.PI / 180, dx = (px - .515) * w * o.k, dy = (py - .513) * H2 * o.k; return { x: (q.left - ph.left) / S + parseFloat(h.style.left) + .515 * w + o.x + dx * Math.cos(a) - dy * Math.sin(a), y: (q.top - ph.top) / S + parseFloat(h.style.top) + .513 * H2 + o.y + dx * Math.sin(a) + dy * Math.cos(a) }; }
function plop(o, { at = 0, big = 1, wait = 0, done } = {}) {
  if (calm || !o.host.isConnected) return done?.(); const k = o.host.offsetWidth / 284; g.delayedCall(wait, () => { if (!o.host.isConnected) return; const p = spot(o, .56 + at, .285); ice(p.x, p.y - 330 * k - 60, p.y, { s: 50 * k * big, vx: at * 120, done: () => {
    splash(p.x, p.y, { n: 16 * big, power: .8 * Math.sqrt(k) * big, size: k }); o.ag += .55 * big; g.killTweensOf(o, 'sq,y'); g.fromTo(o, { sq: .05 * big }, { sq: 0, duration: .8, ease: 'elastic.out(1.3,.35)', onUpdate: () => pose(o), overwrite: false }); g.fromTo(o, { y: o.y0 + 9 * big }, { y: o.y0, duration: .7, ease: 'elastic.out(1.2,.4)', overwrite: false }); done?.(); } }); });
}
/* the banner's little film: glass lands, ice falls in, then the coffee whips round it */
function film(host, delay = 0, short = false) {
  const o = glass(host); o.y0 = 0; if (calm) return o; const k = host.offsetWidth / 284, up = () => pose(o); g.killTweensOf(o); host.style.opacity = 1;
  if (short) { o.rv = 0; o.r = 14; o.k = .8; up(); g.to(o, { r: 0, k: 1, duration: 1.3, delay, ease: 'elastic.out(1,.6)', onUpdate: up }); g.to(o, { rv: 1, duration: 1, delay: delay + .1, ease: 'power2.out' }); plop(o, { wait: delay + .5 }); idle(o); return o; }
  Object.assign(o, { rv: 0, y: -460 * k, r: -52, k: 1.02, sq: 0 }); up();
  g.to(o, { y: 0, duration: .62, delay, ease: 'power2.in', onUpdate: up, overwrite: false, onComplete: () => { o.ag = 1.2; const p = spot(o, .56, .28); splash(p.x, p.y, { n: 26, power: 1.05 * Math.sqrt(k), size: k }); g.fromTo(o, { sq: .15 }, { sq: 0, duration: 1.1, ease: 'elastic.out(1.3,.33)', onUpdate: up, overwrite: false }); } });
  g.to(o, { r: -14, duration: .8, delay, ease: 'back.out(1.6)', overwrite: false });
  [[-.07, .62], [.05, .88], [-.01, 1.12], [.07, 1.34]].forEach(([at, t], i) => plop(o, { at, wait: delay + t, big: i === 3 ? 1.15 : 1 }));
  g.delayedCall(delay + 2.15, () => { if (!host.isConnected) return; plop(o, { big: 1.35 }); g.to(o, { r: 0, duration: 1.5, delay: .5, ease: 'elastic.out(1.1,.5)', onUpdate: up, overwrite: false }); g.to(o, { rv: 1, duration: 1.15, delay: .48, ease: 'power2.inOut', overwrite: false }); g.fromTo(o, { k: 1.02 }, { keyframes: [{ k: 1.12, duration: .35 }, { k: 1, duration: .9, ease: 'elastic.out(1,.6)' }], delay: .45, overwrite: false });
    g.delayedCall(.75, () => { if (!host.isConnected) return; o.ag += .8; const q = spot(o, .5, .5); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; add({ x: q.x + Math.cos(a) * 76 * k, y: q.y + Math.sin(a) * 96 * k, vx: Math.cos(a - .9) * rnd(160, 380), vy: Math.sin(a - .9) * rnd(160, 380) - 120, s: rnd(3, 10) * k, c: i % 3 ? 'coffee' : 'milk', life: rnd(.6, 1.2), g: 900 }); } for (let i = 0; i < 5; i++) toss(q.x, q.y, 'bean', { s: rnd(16, 28) * k }); }); idle(o); });
  return o;
}
function idle(o) { clearInterval(o.loop); let n = 0; o.loop = setInterval(() => { if (!o.host.isConnected) return clearInterval(o.loop); if (document.hidden || o.host.closest('.screen').style.scale) return; const b = o.host.getBoundingClientRect(); if (b.bottom < 80 || b.top > innerHeight) return; n++; plop(o, { at: rnd(-.06, .07) }); if (n % 2) { const p = spot(o, .56, .28); splash(p.x, p.y, { n: 5, power: .6 }); } }, 5200); }
window.Cup = { film, glass, plop, is: h => !!h && /0325870d/.test(h.querySelector('img')?.src || '') };
})();
