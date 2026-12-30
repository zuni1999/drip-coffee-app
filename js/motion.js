/* Motion engine: how every kind of layer arrives, idles and leaves. */
(() => {
const g = window.gsap;
g.registerPlugin(window.MotionPathPlugin);
g.config({ nullTargetWarn: false });
g.defaults({ duration: .7, ease: 'expo.out', overwrite: 'auto' });
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (e, s) => e.querySelector(s), $$ = (e, s) => [...e.querySelectorAll(s)];
const named = (e, n) => $(e, `[data-n="${n}"]`), starts = (e, n) => $(e, `[data-n^="${n}"]`);
const kids = e => [...e.children].filter(c => c.classList.contains('n'));
const BG = /^(Light|Shade.*|Ambient.*|Map shade|Fade|Soft backdrop|Orb glow|Warm glow|Mint light|Violet light|Pink light|Emerald light|Coffee and emerald|Tab line)$/;
const HOT = /^(Cappuccino|Flat White|Espresso)$/;

/* ---------- text: split into masked words ---------- */
function split(el) {
  if (el._w) return el._w;
  const span = el.firstElementChild;
  span.innerHTML = span.innerHTML.split(/(<br>)/).map(p => p === '<br>' ? p : p.split(' ').map(w => `<span class="w"><span>${w}</span></span>`).join(' ')).join('');
  return el._w = $$(span, '.w>span');
}

/* ---------- roles ---------- */
function role(el) {
  if (el._role) return el._role;
  const n = el.dataset.n || '', w = el.offsetWidth, h = el.offsetHeight;
  let r = 'panel';
  if (BG.test(n) || el.classList.contains('light')) r = 'bg';
  else if (n === 'Drip shape') r = 'drip';
  else if (n === 'Drip logo') r = 'logo';
  else if (el.classList.contains('t')) r = el.classList.contains('tr') && parseFloat(el.style.fontSize) >= 21 ? 'title' : 'text';
  else if (named(el, 'Card shape') || named(el, 'Shape')) r = 'cup';
  else if (n === 'Your usual') r = 'usual';
  else if (/^Category:/.test(n) || (h < 160 && w < 130 && [...el.children].some(c => c.dataset.n === 'Flower'))) r = 'flower';
  else if (/^Button:/.test(n)) r = 'button';
  else if (/^Key /.test(n)) r = 'key';
  else if (/^Digit /.test(n)) r = 'digit';
  else if (el.classList.contains('photo')) r = 'photo';
  else if (/orb$/i.test(n)) r = 'orb';
  else if (n === 'Flower') r = 'bloom';
  else if (n === 'Drip asterisk') r = 'star';
  else if (n === 'Map') r = 'map';
  else if (/^(Receipt|Order summary)$/.test(n)) r = 'receipt';
  else if (/^Your message/.test(n)) r = 'bubble';
  else if (/^Gift card Rs/.test(n)) r = 'gift';
  else if (w <= 52 && h <= 52) r = 'round';
  else if (h <= 50 && w < 200) r = 'chip';
  else if (el.classList.contains('im')) r = 'object';
  else if (/^(Orbit|Listening ring)$/.test(n)) r = 'ring';
  return el._role = r;
}
const op = el => el._o ?? (el._o = parseFloat(el.style.opacity || 1));

const IN = {
  hold: () => {},
  bg: (el, d, t) => g.fromTo(el, { opacity: 0 }, { opacity: op(el), duration: 1.4, delay: t * .5, ease: 'power1.out' }),
  photo: (el, d, t) => g.fromTo(el, { opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1, duration: 2.6, delay: t * .4, transformOrigin: '60% 60%' }),
  title: (el, d, t) => { g.set(el, { opacity: op(el), y: 0, scale: 1 }); g.fromTo(split(el), { yPercent: d * 115, rotation: d * 7 }, { yPercent: 0, rotation: 0, duration: 1.05, delay: t, stagger: .055, transformOrigin: '0 100%' }); },
  text: (el, d, t) => g.fromTo(el, { opacity: 0, y: d * 22, scale: 1 }, { opacity: op(el), y: 0, duration: .8, delay: t }),
  logo: (el, d, t) => {
    g.set(el, { opacity: 1, y: 0, scale: 1 });
    const p = $$(el, 'path.pf'), star = p.pop();
    g.fromTo(p, { yPercent: -160, scaleY: 1.9, opacity: 0 }, { yPercent: 0, scaleY: 1, opacity: 1, duration: 1.15, delay: t, stagger: .09, ease: 'elastic.out(1,.62)', transformOrigin: '50% 0%' });
    g.fromTo(star, { scale: 0, rotation: -540, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 1.5, delay: t + .45, ease: 'back.out(1.7)', transformOrigin: '50% 50%' });
  },
  drip: (el, d, t) => { g.set(el, { opacity: 1, y: 0, scale: 1 }); liquid(el, { pour: true, delay: t * .3 }); },
  cup: (el, d, t) => {
    g.set(el, { opacity: 1 });
    const shape = named(el, 'Card shape') || named(el, 'Shape'), prod = $(el, '.im'), add = starts(el, 'Add ');
    g.fromTo(el, { y: d * 130, rotationX: d * -28, rotationY: el.offsetLeft < 100 ? 14 : -14, scale: .86, transformPerspective: 900 }, { y: 0, rotationX: 0, rotationY: 0, scale: 1, duration: 1.15, delay: t });
    g.set(shape, { opacity: 1 }); g.fromTo(shape, { clipPath: 'inset(100% -5% -5% -5%)' }, { clipPath: 'inset(-5% -5% -5% -5%)', duration: .7, delay: t, ease: 'power3.out', onComplete: () => g.set(shape, { clearProps: 'clipPath' }) });
    land(el, prod, t + .12);
    g.fromTo($$(el, ':scope>.t'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, delay: t + .34, stagger: .06 });
    g.fromTo(add, { scale: 0, rotation: -180 }, { scale: 1, rotation: 0, duration: .85, delay: t + .46, ease: 'back.out(2.4)' });
    if (HOT.test(el.dataset.n)) steam(prod);
  },
  usual: (el, d, t) => {
    g.set(el, { opacity: 1, y: 0, scale: 1 });
    const card = named(el, 'Drip card'), drink = named(el, 'Spanish Latte'), drop = named(el, 'Drop'), btn = starts(el, 'Add ');
    liquid(card, { pour: true, delay: t, amp: .7 });
    if (calm) g.set(drink, { opacity: 1 }); else { window.Cup.film(drink, t + .35, el._seen); el._seen = 1; }
    g.fromTo($$(el, ':scope>.t'), { opacity: 0, x: -44 }, { opacity: 1, x: 0, delay: t + .3, stagger: .08 });
    g.fromTo(btn, { scale: 0 }, { scale: 1, duration: .9, delay: t + .65, ease: 'back.out(2)' });
    if (!calm) g.fromTo(drop, { y: -26, scaleY: .4, opacity: 0 }, { keyframes: [{ opacity: 1, scaleY: 1, y: -10, duration: .5 }, { y: 0, duration: .3 }, { y: 46, opacity: 0, scaleY: 1.6, duration: .55, ease: 'power2.in' }], repeat: -1, repeatDelay: 1.6, delay: t + 1.4 });
  },
  flower: (el, d, t) => {
    g.set(el, { opacity: 1, y: 0, scale: 1 });
    const f = $(el, '[data-n="Flower"]'), rest = kids(el).filter(k => k !== f);
    g.fromTo(f, { scale: 0, rotation: -200 }, { scale: 1, rotation: 0, duration: 1.1, delay: t, ease: 'back.out(1.5)' });
    rest.forEach((k, i) => k.classList.contains('t') ? g.fromTo(k, { opacity: 0, y: 14 }, { opacity: op(k), y: 0, delay: t + .3 }) : g.fromTo(k, { scale: 0, y: d * 34, rotation: 24 }, { scale: 1, y: 0, rotation: 0, duration: 1, delay: t + .16 + i * .05, ease: 'elastic.out(1,.6)' }));
  },
  bloom: (el, d, t) => g.fromTo(el, { scale: 0, rotation: -160, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 1.5, delay: t, ease: 'elastic.out(1,.65)' }),
  star: (el, d, t) => g.fromTo(el, { scale: 0, rotation: -300, opacity: 0 }, { scale: 1, rotation: 0, opacity: op(el), duration: 1, delay: t + .15, ease: 'back.out(2)' }),
  button: (el, d, t) => {
    g.fromTo(el, { opacity: 0, y: d * 60, scaleX: .55, scaleY: .8 }, { opacity: op(el), y: 0, scaleX: 1, scaleY: 1, duration: 1, delay: t, ease: 'back.out(1.35)' });
    g.fromTo(kids(el), { opacity: 0, y: 12 }, { opacity: 1, y: 0, delay: t + .2, stagger: .05 });
    if (/255, ?233, ?207|#ffe9cf/.test(el.style.background)) sheen(el, t + .9);
  },
  key: (el, d, t) => g.fromTo(el, { opacity: 0, scale: .4, y: 40 }, { opacity: 1, scale: 1, y: 0, duration: .8, delay: t * .6, ease: 'back.out(1.7)' }),
  digit: (el, d, t) => g.fromTo(el, { opacity: 0, rotationX: -95, y: 20, transformPerspective: 500 }, { opacity: 1, rotationX: 0, y: 0, duration: .9, delay: t, ease: 'back.out(1.6)' }),
  orb: (el, d, t) => { const small = el.offsetWidth < 70; g.fromTo(el, { opacity: 0, scale: 0, y: small ? 0 : 60 }, { opacity: 1, scale: 1, y: 0, duration: 1.5, delay: t, ease: 'elastic.out(1,.6)' }); },
  ring: (el, d, t) => g.fromTo(el, { opacity: 0, scale: .3 }, { opacity: op(el), scale: 1, duration: 1.4, delay: t }),
  map: (el, d, t) => {
    g.fromTo(el, { opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1, duration: 1.8, delay: 0 });
    $$(el, '[data-n="Streets"] path.ps').forEach((p, i) => { const L = p.getTotalLength(); g.fromTo(p, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.4, delay: .1 + i * .045, ease: 'power2.inOut' }); });
  },
  receipt: (el, d, t) => {
    g.set(el, { opacity: 1, y: 0, scale: 1 });
    g.fromTo(el, { clipPath: 'inset(0% -20% 100% -20%)', y: -26 }, { clipPath: 'inset(0% -20% -10% -20%)', y: 0, duration: 1.9, delay: t, ease: 'steps(22)', onComplete: () => g.set(el, { clearProps: 'clipPath' }) });
    g.fromTo(kids(el).slice(1), { opacity: 0 }, { opacity: 1, duration: .25, delay: t + .3, stagger: .06 });
  },
  bubble: (el, d, t) => { g.fromTo(el, { opacity: 0, scale: .3, x: 60, y: 30 }, { opacity: 1, scale: 1, x: 0, y: 0, duration: .9, delay: t, ease: 'back.out(1.7)', transformOrigin: '100% 100%' }); type($(el, '.t'), t + .25); },
  gift: (el, d, t) => {
    g.fromTo(el, { opacity: 0, rotationY: -80, rotationX: 24, y: d * 70, scale: .7, transformPerspective: 900 }, { opacity: 1, rotationY: 0, rotationX: 0, y: 0, scale: 1, duration: 1.5, delay: t, ease: 'back.out(1.2)' });
    const gi = named(el, 'gift image'); g.fromTo(gi, { y: -140, rotation: 30, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: 1.2, delay: t + .5, ease: 'bounce.out' });
    sheen(el, t + 1.1); tilt(el);
  },
  round: (el, d, t) => g.fromTo(el, { opacity: 0, x: el.offsetLeft < 200 ? -60 : 60, rotation: el.offsetLeft < 200 ? -120 : 120, scale: .4 }, { opacity: op(el), x: 0, rotation: 0, scale: 1, duration: 1, delay: t * .6, ease: 'back.out(1.5)' }),
  chip: (el, d, t) => g.fromTo(el, { opacity: 0, scale: .5, y: d * 30, rotation: d * 5 }, { opacity: op(el), scale: 1, y: 0, rotation: 0, duration: .85, delay: t, ease: 'back.out(1.9)' }),
  object: (el, d, t) => window.Cup.is(el) && !calm ? void window.Cup.film(el, t + .1, el._seen || !(el._seen = 1)) : g.fromTo(el, { opacity: 0, y: d * 90, scale: .5, rotation: -14 }, { opacity: 1, y: 0, scale: 1, rotation: 0, duration: 1.4, delay: t, ease: 'elastic.out(1,.7)' }),
  panel: (el, d, t) => {
    g.fromTo(el, { opacity: 0, y: d * 74, rotationX: d * -16, scale: .95, transformPerspective: 1000 }, { opacity: op(el), y: 0, rotationX: 0, scale: 1, duration: 1.05, delay: t, transformOrigin: '50% 0%' });
    const pct = named(el, 'Progress');
    kids(el).filter(k => !/^(Progress track|Progress|Divider|Line|Track|Streets)$/.test(k.dataset.n || '')).forEach((k, i) => {
      const dl = t + .16 + Math.min(i, 9) * .055;
      if (k.classList.contains('v') || /^(Selected|Coffee level)/.test(k.dataset.n || '')) return;
      if (k.classList.contains('t')) g.fromTo(k, { opacity: 0, x: 18 }, { opacity: op(k), x: 0, delay: dl });
      else if (k.classList.contains('im')) g.fromTo(k, { scale: 0, rotation: -40 }, { scale: 1, rotation: 0, duration: 1.1, delay: dl, ease: 'elastic.out(1,.62)' });
      else if (/^Step|icon$/.test(k.dataset.n || '')) g.fromTo(k, { scale: 0, rotation: -140 }, { scale: 1, rotation: 0, duration: .9, delay: dl, ease: 'back.out(1.9)' });
      else {
        g.fromTo(k, { opacity: 0, x: 34 }, { opacity: op(k), x: 0, delay: dl, duration: .85 });
        const ic = $(k, '[data-n$=" icon"]'); if (ic) { g.fromTo($(ic, '.v'), { scale: 0, rotation: -180 }, { scale: 1, rotation: 0, duration: 1, delay: dl + .05, ease: 'back.out(1.6)' }); g.fromTo($(ic, '.im'), { scale: 0, y: 14 }, { scale: 1, y: 0, duration: 1, delay: dl + .16, ease: 'elastic.out(1,.55)' }); }
      }
    });
    if (pct) g.fromTo(pct, { scaleX: 0 }, { scaleX: 1, duration: 1.6, delay: t + .4, ease: 'power3.inOut', transformOrigin: '0 50%' });
  }
};
const slow = calm ? (el, d, t) => { g.fromTo(el, { opacity: 0 }, { opacity: op(el), duration: .3, delay: Math.min(t, .2) }); } : null;
function enter(el, d = 1, t = 0) { (slow || IN[role(el)])(el, d, t); }
function leave(el, d) { const r = role(el); if (r === 'bg' || r === 'photo') return; g.to(el, { opacity: 0, y: -d * 56, scale: .9, duration: .35, ease: 'power2.in' }); }

/* ---------- scroll: things arrive from the side you scroll towards ---------- */
/* a drink falls, lands with weight, throws a splash, and iced ones get a cube */
function land(card, prod, t) {
  if (!prod) return; const left = card.offsetLeft < 100, name = card.dataset.n, food = /Croissant|Brownie|Cookies/.test(name), iced = !food && !HOT.test(name);
  g.set(prod, { transformOrigin: '50% 96%' });
  g.fromTo(prod, { y: -300, rotation: left ? -34 : 34, scale: 1.1, opacity: 0 }, { keyframes: [{ opacity: 1, duration: .08 }, { y: 0, rotation: 0, scale: 1, duration: .42, ease: 'power2.in' }, { scaleY: .8, scaleX: 1.14, duration: .09, ease: 'power2.out' }, { scaleY: 1.06, scaleX: .96, y: -16, duration: .17, ease: 'power2.out' }, { scaleY: 1, scaleX: 1, y: 0, duration: .6, ease: 'bounce.out' }], delay: t });
  if (calm) return;
  const at = () => { const a = prod.getBoundingClientRect(), p = document.getElementById('phone').getBoundingClientRect(), S = p.width / 402; return { x: (a.left - p.left + a.width / 2) / S, y: (a.top - p.top) / S, h: a.height / S }; };
  g.delayedCall(t + .5, () => { if (!prod.isConnected) return; const b = at(); if (b.y < 60 || b.y > 760) return; g.fromTo(card, { rotationX: -9 }, { rotationX: 0, duration: 1, ease: 'elastic.out(1.2,.35)', overwrite: false }); if (!food) { const mix = /Matcha/.test(name) ? ['milk', 'ice'] : /Tea/.test(name) ? ['coffee', 'ice'] : ['coffee', 'milk']; window.FX.splash(b.x, b.y + b.h * .16, { n: 12, power: .7, mix }); if (iced) { window.FX.ice(b.x + 4, b.y - 260, b.y + b.h * .13, { s: 30, wait: .28, done: () => { window.FX.splash(b.x + 4, b.y + b.h * .13, { n: 9, power: .55, mix, size: .8 }); g.fromTo(prod, { scaleY: .93 }, { scaleY: 1, duration: .7, ease: 'elastic.out(1.3,.35)', overwrite: false }); } }); } } });
}
function choreograph(screen, base = .12, still = false) {
  const page = $(screen, '.page'), sc = $(screen, '.scroll');
  const units = [];
  if (page) for (const c of page.children) {
    if (c.classList.contains('hs')) [...c.children].forEach(k => units.push({ el: k, top: c.offsetTop, h: c.offsetHeight, x: k.offsetLeft }));
    else if (c.classList.contains('n')) units.push({ el: c, top: c.classList.contains('t') ? parseFloat(c.style.top) : c.offsetTop, h: c.offsetHeight, x: c.offsetLeft });
  }
  const pins = $$(screen, '.pin>.n').map(p => ({ el: p, pin: 1 }));
  const vh = () => sc ? sc.clientHeight : 874;
  units.forEach(u => { u.bg = role(u.el) === 'bg' || role(u.el) === 'photo'; op(u.el); if (!u.bg && !still) g.set(u.el, { opacity: 0 }); });
  screen._re = () => units.forEach(u => { const b = u.el.parentNode.classList.contains('hs') ? u.el.parentNode : u.el; u.top = b.classList.contains('t') ? parseFloat(b.style.top) : b.offsetTop; if (u.el.style.display === 'none') u.top = -9999; });
  const first = units.filter(u => u.bg || u.top < vh() - 20).sort((a, b) => a.top - b.top || a.x - b.x);
  let i = 0; first.forEach(u => { u.in = 1; if (still) { if (u.el.classList.contains('light')) g.set(u.el, { opacity: op(u.el) }); return; } enter(u.el, 1, base + (u.bg ? 0 : Math.min(i++, 22) * .042)); });
  if (still) units.forEach(u => { if (!u.in) g.set(u.el, { opacity: 0 }); }); else pins.forEach(p => {
    if (screen.classList.contains('is-sheet')) { kids(p.el).forEach((k, j) => enter(k, 1, base + .1 + j * .04)); return; }
    op(p.el); g.fromTo(p.el, { y: 190 }, { y: 0, duration: 1.1, delay: base + .35, ease: 'back.out(1.1)' });
    kids(p.el).forEach((k, j) => enter(k, 1, base + .5 + j * .07));
  });
  if (!sc) return;
  let last = 0, vel = 0, raf = 0;
  const tick = () => {
    const st = sc.scrollTop, H = vh(), dir = st >= last ? 1 : -1; vel += ((st - last) - vel) * .3; last = st; let n = 0;
    for (const u of units) {
      if (u.bg) continue;
      const vis = u.top < st + H - 40 && u.top + u.h > st + 34;
      if (vis && !u.in) { u.in = 1; enter(u.el, dir, Math.min(n++ * .03, .15)); }
      else if (!vis && u.in) { u.in = 0; leave(u.el, u.top + u.h <= st + 34 ? 1 : -1); }
      if (vis && !calm) { const k = Math.min(1, Math.max(0, (u.top + u.h - st - 40) / 120)); u.el.style.scale = k < 1 ? (.86 + .14 * k).toFixed(3) : ''; }
    }
    if (!calm) sc.style.setProperty('--vel', Math.max(-9, Math.min(9, vel * .35)).toFixed(2));
    raf = Math.abs(vel) > .1 ? requestAnimationFrame(tick) : 0;
    if (!raf) sc.style.setProperty('--vel', 0);
  };
  sc.addEventListener('scroll', () => { raf = raf || requestAnimationFrame(tick); }, { passive: true });
}

/* ---------- living liquid: the drip edges sway, pour in and let drops fall ---------- */
const pools = new Set();
function liquid(el, { pour, delay = 0, amp = 1 } = {}) {
  if (calm) return;
  let L = el._liq;
  if (!L) {
    const paths = $$(el, 'path'), d = paths[0].getAttribute('d'), toks = d.match(/[A-Z]|-?[\d.]+(?:e-?\d+)?/g), H = el.offsetHeight;
    L = el._liq = { el, paths, toks, H, W: el.offsetWidth, base: H * (el.dataset.n === 'Drip card' ? .72 : .8), p: 1, amp };
    if (el.dataset.n === 'Drip shape') { L.drop = document.createElement('i'); L.drop.className = 'drop'; L.drop.style.top = H - 8 + 'px'; el.append(L.drop); }
  }
  pools.add(L);
  if (pour) { L.p = 0; g.killTweensOf(L); g.to(L, { p: 1, duration: 1.9, delay, ease: 'elastic.out(1,.55)' }); }
  if (L.drop) g.fromTo(L.drop, { y: -14, scaleX: .4, scaleY: .3, opacity: 0 }, { keyframes: [{ opacity: 1, scaleX: 1, scaleY: 1.1, y: 0, duration: .7 }, { y: 170, scaleY: 1.5, duration: .75, ease: 'power2.in' }, { opacity: 0, scaleX: 2, scaleY: .2, duration: .14 }], repeat: -1, repeatDelay: 2.4, delay: delay + 1.9 });
}
let frame = 0;
function flow(now) {
  requestAnimationFrame(flow);
  if (++frame % 2 || document.hidden) return;
  const t = now / 1000;
  for (const L of pools) {
    if (!L.el.isConnected) { pools.delete(L); continue; }
    let out = '', isY = false, x = 0;
    for (const k of L.toks) {
      if (k >= 'A') { out += k + ' '; isY = false; continue; }
      let v = +k;
      if (!isY) x = v; else {
        const q = Math.max(0, (v - L.base) / (L.H - L.base)), lag = 1 + Math.sin(x * .035) * .1 * (1 - Math.min(1, L.p));
        v = v * Math.max(0, L.p * lag + (1 - lag) * 0) + L.amp * q * (Math.sin(t * 1.5 + x * .024) * 3.4 + Math.sin(t * .8 + x * .06) * 5 * q);
      }
      isY = !isY; out += v.toFixed(1) + ' ';
    }
    L.paths.forEach(p => p.setAttribute('d', out));
  }
}
if (!calm) requestAnimationFrame(flow);

/* surface wave for the coffee in the rewards cup and the rewards bar */
function wave(el, axis, amp, edge) {
  if (calm) return;
  const paths = $$(el, 'path'), toks = paths[0].getAttribute('d').match(/[A-Z]|-?[\d.]+(?:e-?\d+)?/g), t0 = performance.now();
  const step = () => {
    if (!el.isConnected) return; requestAnimationFrame(step);
    const t = (performance.now() - t0) / 1000; let isY = false, out = '', px = 0, buf = 0;
    for (const k of toks) {
      if (k >= 'A') { out += k + ' '; isY = false; continue; }
      if (!isY) { buf = +k; isY = true; continue; }
      let x = buf, y = +k; isY = false;
      if (axis === 'y' && y < edge) y += Math.sin(t * 2.2 + x * .06) * amp + Math.sin(t * 3.7 + x * .11) * amp * .4;
      if (axis === 'x' && x > edge) x += Math.sin(t * 2 + y * .09) * amp;
      out += x.toFixed(1) + ' ' + y.toFixed(1) + ' ';
    }
    paths.forEach(p => p.setAttribute('d', out));
  };
  step();
}

/* ---------- small effects ---------- */
function steam(img) {
  if (calm || $(img, '.steam')) return;
  const s = document.createElement('div'); s.className = 'steam'; s.innerHTML = '<i></i><i></i><i></i>'; img.append(s);
}
function sheen(el, t) {
  if (calm) return;
  let s = $(el, ':scope>.sheen'); if (!s) { s = document.createElement('div'); s.className = 'sheen'; s.innerHTML = '<i></i>'; el.append(s); }
  g.fromTo(s.firstChild, { xPercent: -160 }, { xPercent: 420, duration: 1.3, delay: t, ease: 'power2.inOut', repeat: -1, repeatDelay: 4.5 });
}
function tilt(el, k = 1) {
  if (calm || el._tilt) return; el._tilt = 1;
  const rx = g.quickTo(el, 'rotationX', { duration: .7 }), ry = g.quickTo(el, 'rotationY', { duration: .7 });
  const scr = el.closest('.screen');
  g.set(el, { transformPerspective: 900 });
  scr.addEventListener('pointermove', e => { const b = el.getBoundingClientRect(); ry(Math.max(-1, Math.min(1, (e.clientX - b.left - b.width / 2) / b.width)) * 16 * k); rx(Math.max(-1, Math.min(1, -(e.clientY - b.top - b.height / 2) / b.height)) * 14 * k); });
  scr.addEventListener('pointerleave', () => { rx(0); ry(0); });
}
function type(el, t = 0, each = .055) { if (calm || !el) return; g.fromTo(split(el), { opacity: 0, y: 8, filter: 'blur(5px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: .4, delay: t, stagger: each }); }
function count(el, to, { from = 0, dur = 1.5, t = 0, fmt = v => v } = {}) {
  const s = el.firstElementChild, o = { v: from }; el._v = to;
  if (calm) { s.textContent = fmt(to); return; }
  s.textContent = fmt(from); g.to(o, { v: to, duration: dur, delay: t, ease: 'power3.out', overwrite: false, onUpdate: () => { s.textContent = fmt(Math.round(o.v)); } });
}
const STAR = `<svg viewBox="0 0 26.3 25.1"><path fill="currentColor" d="${window.Render.star}"/></svg>`;
function burst(parent, x, y, { n = 16, star = false, colors = ['#ffe9cf', '#b0763c', '#5a3116', '#eccca6'], r = 130, z = 40 } = {}) {
  if (calm) return;
  for (let i = 0; i < n; i++) {
    const e = document.createElement('i'), a = Math.random() * 6.283, q = r * (.45 + Math.random() * .75), s = star ? 10 + Math.random() * 16 : 4 + Math.random() * 9;
    e.className = 'bit'; e.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px;color:${colors[i % colors.length]};z-index:${z};${star ? '' : 'background:currentColor;border-radius:50% 50% 50% 0'}`; if (star) e.innerHTML = STAR; parent.append(e);
    const dur = 1 + Math.random() * .8;
    g.to(e, { x: Math.cos(a) * q, duration: dur, ease: 'power3.out' }); g.to(e, { y: Math.sin(a) * q - 30, duration: dur * .4, ease: 'power3.out', overwrite: false }); g.to(e, { y: `+=${120 + Math.random() * 160}`, duration: dur * .7, delay: dur * .4, ease: 'power2.in', overwrite: false });
    g.to(e, { rotation: Math.random() * 720 - 360, scale: 0, duration: dur * 1.1, ease: 'power2.in', overwrite: false, onComplete: () => e.remove() });
  }
}

/* ---------- splash: the swirl really flows (WebGL) ---------- */
function swirl(host, src) {
  if (calm) return;
  const c = document.createElement('canvas'); c.width = 402; c.height = 874; c.className = 'gl';
  const gl = c.getContext('webgl', { alpha: false, antialias: false }); if (!gl) return;
  const im = new Image(); im.src = src; im.onload = () => {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 u;void main(){u=a*.5+.5;gl_Position=vec4(a,0,1);}'));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `precision mediump float;varying vec2 u;uniform sampler2D s;uniform float t;
      vec2 w(vec2 p,float k){p+=.075*k*vec2(sin(p.y*7.+t*.55),cos(p.x*6.-t*.45));p+=.05*k*vec2(sin(p.y*11.-t*.7+p.x*3.),cos(p.x*10.+t*.6));p+=.022*k*vec2(cos(p.y*21.+t),sin(p.x*19.-t*.9));return p;}
      void main(){vec2 q=vec2(u.x,1.-u.y);float in_=1.+2.2*exp(-t*1.1);vec2 c=q-vec2(.5,.48);float a=1.6*exp(-t*.9)*exp(-length(c)*2.5);c=mat2(cos(a),-sin(a),sin(a),cos(a))*c;q=w(c*.86+vec2(.5,.48),in_);vec3 k=texture2D(s,clamp(q,.01,.99)).rgb;k*=1.+.18*sin(q.x*9.+q.y*7.+t);gl_FragColor=vec4(k*smoothstep(0.,1.1,t),1);}`));
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return; gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    host.append(c); const U = gl.getUniformLocation(p, 't'), t0 = performance.now();
    (function f() { if (!c.isConnected) { gl.getExtension('WEBGL_lose_context')?.loseContext(); return; } gl.uniform1f(U, (performance.now() - t0) / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3); requestAnimationFrame(f); })();
  };
}

/* ---------- screen wipes: a wave of coffee rises, covers, and pours off the top ---------- */
function wipe(layer, W, H, mid) {
  const cols = ['#ffe9cf', '#a86a35', '#4e2a12', '#0f3a26'], o = { p: 0 }; let swapped = false;
  layer.innerHTML = `<svg width="${W}" height="${H}">${`<defs>${cols.map((c, i) => `<linearGradient id="wv${i}" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="${['#fffaf2', '#dc9f62', '#8a5128', '#2c8054'][i]}"/><stop offset=".22" stop-color="${c}"/><stop offset="1" stop-color="${['#e8c79c', '#6e3f1a', '#2b1407', '#071f14'][i]}"/></linearGradient>`).join('')}</defs>` + cols.map((c, i) => `<path fill="url(#wv${i})" stroke="#ffffff66" stroke-width="1.5"/>`).join('')}</svg><i class="wstar">${STAR}</i>`;
  g.fromTo($(layer, '.wstar'), { scale: 0, rotation: -260 }, { keyframes: [{ scale: 1, rotation: 0, duration: .5, ease: 'back.out(1.8)' }, { rotation: 200, scale: 0, y: -H * .5, duration: .5, ease: 'power2.in' }], delay: .5 });
  const ps = $$(layer, ':scope>svg>path'), t0 = performance.now(), E = g.parseEase('power2.inOut');
  const edge = (y, t, s) => { let d = ''; for (let x = 0; x <= W; x += W / 67) d += `${x.toFixed(0)} ${(y + Math.sin(x * .017 + t * 3 + s) * 26 + Math.sin(x * .041 - t * 4 + s * 2) * 13 + Math.pow(Math.max(0, Math.sin(x * .021 + s * 1.7)), 4) * -44).toFixed(1)} L`; return d.slice(0, -1); };
  for (let i = 0; i < 16; i++) window.FX.toss(Math.random() * W, H + 60, i % 2 ? 'ice' : 'bean', { vy: -900 - Math.random() * 700, g: 1300, s: i % 2 ? 40 + Math.random() * 50 : 26 + Math.random() * 40, wait: .12 + Math.random() * .5 });
  g.to(o, { p: 1, duration: 1.65, ease: 'none', onUpdate() {
    const t = (performance.now() - t0) / 1000;
    ps.forEach((p, i) => {
      const a = E(g.utils.clamp(0, 1, o.p * 2.35 - i * .16)), b = E(g.utils.clamp(0, 1, (o.p - .47) * 2.35 - (3 - i) * .1)), top = (H + 100) * (1 - a) - 60 * a, bot = (H + 100) * (1 - b) - 90 * b;
      if (a <= 0 || b >= 1) { p.setAttribute('d', ''); return; }
      const lower = edge(bot + (b === 0 ? 40 : 0), t, i + 2).split('L').map(s => s.trim()).reverse().join(' L');
      p.setAttribute('d', `M${edge(top, t, i)} L${lower}Z`);
    });
    if (!swapped && o.p > .5) { swapped = true; mid(); }
  }, onComplete() { layer.innerHTML = ''; } });
}

window.Motion = { calm, $, $$, named, starts, kids, enter, leave, role, choreograph, liquid, wave, steam, sheen, tilt, type, split, count, burst, swirl, wipe, STAR };
})();
