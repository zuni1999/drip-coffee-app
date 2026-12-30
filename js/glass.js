/* Liquid Glass: bends what is behind it at the rim, catches light, and flexes under the finger.
   Chromium refracts with a displacement map. Safari has no such filter for backdrops, so it gets
   a clear blur with two bright, denser rings at the rim instead. */
(() => {
const g = window.gsap, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, plain = matchMedia('(prefers-reduced-transparency: reduce)').matches;
const bends = /Chrom(e|ium)\//.test(navigator.userAgent) && !plain;
const NS = 'http://www.w3.org/2000/svg', defs = document.createElementNS(NS, 'svg'); defs.setAttribute('style', 'position:absolute;width:0;height:0'); document.body.prepend(defs);
document.documentElement.classList.add(bends ? 'bends' : 'soft');
const made = new Map();

/* distance from every pixel to the edge of the shape */
function distance(w, h, r, path) {
  const d = new Float32Array(w * h);
  if (!path) { r = Math.min(r, w / 2, h / 2); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const qx = Math.abs(x + .5 - w / 2) - w / 2 + r, qy = Math.abs(y + .5 - h / 2) - h / 2 + r; d[y * w + x] = r - Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - Math.min(Math.max(qx, qy), 0); } return d; }
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x2 = c.getContext('2d', { willReadFrequently: true }); x2.fill(new Path2D(path)); const a = x2.getImageData(0, 0, w, h).data, at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : d[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; d[i] = a[i * 4 + 3] < 128 ? 0 : Math.min(at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.414, at(x + 1, y - 1) + 1.414); }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; if (d[i]) d[i] = Math.min(d[i], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.414, at(x - 1, y + 1) + 1.414); }
  return d;
}
function lens(w, h, r, path, o) {
  w = Math.max(8, Math.round(w)); h = Math.max(8, Math.round(h)); const key = [w, h, r, path ? path.length : 0, o.band, o.pull, o.blur].join(); if (made.has(key)) return made.get(key);
  const id = 'lg' + made.size, d = distance(w, h, r, path), c = document.createElement('canvas'); c.width = w; c.height = h; const x2 = c.getContext('2d'), im = x2.createImageData(w, h), band = Math.min(o.band, Math.min(w, h) * .48), at = (x, y) => d[Math.max(0, Math.min(h - 1, y)) * w + Math.max(0, Math.min(w - 1, x))];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, k = Math.max(0, 1 - Math.max(0, at(x, y)) / band), m = 1 - Math.sqrt(Math.max(0, 1 - k * k)); let nx = at(x + 2, y) - at(x - 2, y), ny = at(x, y + 2) - at(x, y - 2); const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    im.data[i] = 127.5 + nx * m * 127; im.data[i + 1] = 127.5 + ny * m * 127; im.data[i + 2] = 128; im.data[i + 3] = 255;
  }
  x2.putImageData(im, 0, 0);
  /* a second picture holds the outline, because clip-path alone does not trim a bent backdrop */
  const k2 = document.createElement('canvas'); k2.width = w; k2.height = h; if (path) k2.getContext('2d').fill(new Path2D(path));
  const s = o.pull * 2, ch = (n, k, m) => `<feDisplacementMap in="b" in2="m" scale="${s * k}" xChannelSelector="R" yChannelSelector="G" result="d${n}"/><feColorMatrix in="d${n}" values="${m}" result="c${n}"/>`;
  const rgb = o.split ? ch(1, 1, '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0') + ch(2, .92, '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0') + ch(3, .84, '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0') + '<feBlend in="c1" in2="c2" mode="screen" result="e"/><feBlend in="e" in2="c3" mode="screen"/>' : `<feDisplacementMap in="b" in2="m" scale="${s}" xChannelSelector="R" yChannelSelector="G"/>`;
  defs.insertAdjacentHTML('beforeend', `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/><feGaussianBlur in="SourceGraphic" stdDeviation="${o.blur}" result="b"/>${path ? rgb.replace(/\/>$/, ' result="z"/>') + `<feImage href="${k2.toDataURL()}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="k"/><feComposite in="z" in2="k" operator="in"/>` : rgb}</filter>`);
  made.set(key, id); return id;
}
/* every layer the design marks as glass */
function dress(root) {
  root.querySelectorAll('.lens').forEach(e => {
    if (e._ok) return; e._ok = 1; const p = e.parentElement, w = parseFloat(p.style.width), h = parseFloat(p.style.height), path = e.dataset.p ? window.DESIGN.dict[+e.dataset.p].replace('!', '') : '', r = parseFloat(e.dataset.r) || 0, big = h > 110;
    if (path) e.style.clipPath = `path('${path}')`;
    if (p.parentElement?.closest('.lg')) { e.classList.add('inner'); return; }
    const deep = +e.dataset.d || 7, bar = p.dataset.n === 'Liquid bar', heavy = /^(Sheet|Order bar)$/.test(p.dataset.n);
    if (bends) { const id = lens(w, h, r, path, { band: big ? 34 : Math.min(26, h * .46), pull: big ? 40 : bar ? 30 : Math.min(46, h * .62), blur: heavy ? 9 : bar ? 3 : big ? 3 : 1.1, split: !big || bar }); e.style.backdropFilter = `url(#${id}) saturate(1.5) brightness(${heavy ? .8 : bar ? .72 : 1.14})`; }
    else { const b = heavy ? 22 : bar ? 9 : big ? 12 : 6; e.style.webkitBackdropFilter = e.style.backdropFilter = `blur(${b}px) saturate(1.45) brightness(${heavy ? .85 : bar ? .72 : 1.06})`; }
  });
}

/* light follows the pointer and the scroll */
let ang = 0; const light = a => { ang = a; const s = document.querySelectorAll('.rim'); for (const e of s) e.style.setProperty('--la', a.toFixed(1) + 'deg'); };
if (!calm) { let q = 0; const ask = a => { cancelAnimationFrame(q); q = requestAnimationFrame(() => light(a)); }; addEventListener('pointermove', e => { if (e.pointerType === 'mouse') ask((e.clientX / innerWidth - .5) * 90 + (e.clientY / innerHeight - .5) * 50); }, { passive: true }); addEventListener('scroll', e => { if (e.target.scrollTop !== undefined) ask(e.target.scrollTop * .22 % 360); }, { capture: true, passive: true }); }

/* gel: swells under the finger, leans towards it, glows inside, springs back */
let held = null;
const flex = o => { const s = o.el.style; s.scale = `${o.sx.toFixed(4)} ${o.sy.toFixed(4)}`; s.translate = `${o.x.toFixed(2)}px ${o.y.toFixed(2)}px`; };
addEventListener('pointerdown', e => {
  if (calm) return; let el = e.target.closest?.('.tap,.lg'); if (!el || el.classList.contains('page') || /^(Sheet|Order bar|Liquid bar|Map)$/.test(el.dataset.n) || el.offsetHeight > 420) return;
  const b = el.getBoundingClientRect(), small = Math.max(b.width, b.height) < 110, k = small ? .14 : .03; const o = { el, sx: 1, sy: 1, x: 0, y: 0, px: e.clientX, py: e.clientY, w: b.width, h: b.height, k }; held = o;
  if (!el.classList.contains('t') && !el.closest('#tabs')) { let gl = document.createElement('i'); gl.className = 'glow'; gl.style.cssText = `--gx:${(e.clientX - b.left) / b.width * 100}%;--gy:${(e.clientY - b.top) / b.height * 100}%`; if (!el.querySelector(':scope>.v')) { el.append(gl); o.gl = gl; g.fromTo(gl, { opacity: 0 }, { opacity: 1, duration: .18 }); } }
  g.to(o, { sx: 1 + k, sy: 1 + k * (small ? .8 : 1.6), duration: .3, ease: 'back.out(3)', overwrite: false, onUpdate: () => flex(o) });
}, true);
addEventListener('pointermove', e => { const o = held; if (!o) return; const dx = e.clientX - o.px, dy = e.clientY - o.py, m = Math.min(1, Math.hypot(dx, dy) / 160); g.to(o, { x: Math.tanh(dx / 90) * 10, y: Math.tanh(dy / 90) * 10, sx: 1 + o.k + Math.abs(Math.tanh(dx / 120)) * .1 - Math.abs(Math.tanh(dy / 120)) * .05, sy: 1 + o.k + Math.abs(Math.tanh(dy / 120)) * .1 - Math.abs(Math.tanh(dx / 120)) * .05, duration: .22, overwrite: true, onUpdate: () => flex(o) }); }, { capture: true, passive: true });
for (const v of ['pointerup', 'pointercancel']) addEventListener(v, () => { const o = held; held = null; if (!o) return; g.killTweensOf(o); g.to(o, { sx: 1, sy: 1, x: 0, y: 0, duration: 1.05, ease: 'elastic.out(1.25,.36)', onUpdate: () => flex(o), onComplete: () => { o.el.style.scale = o.el.style.translate = ''; } }); if (o.gl) g.to(o.gl, { opacity: 0, duration: .5, onComplete: () => o.gl.remove() }); }, true);
window.Glass = { dress, bends };
})();
