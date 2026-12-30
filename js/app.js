/* The app: navigation, state and what every tap does. */
(() => {
const g = window.gsap, M = window.Motion, R = window.Render, C = window.CATALOG;
const { $, $$, named, starts, kids, burst, enter, count, calm } = M;
const phone = $(document, '#phone'), views = $(document, '#views'), tabs = $(document, '#tabs'), fx = $(document, '#fx'), wipeLayer = $(document, '#wipe');
const HOME = 172926, MENU = 172130, SLEEK = 172277, SEARCH = 172049, PRODUCT = 171968, BASKET = 170996, EMPTY = 170947, ORDERS = 170314, REWARDS = 170085, ASK = 171820;
const CHECKOUT = { pickup: 170859, car: 170859, delivery: 170776, dine: 170688 };
const st = {
  name: 'Ayesha Khan', branch: 'DHA Phase 4', mode: 'pickup', basket: [], code: null, wallet: 8300, cups: 7, pay: 'wallet', otp: '482',
  prod: { key: 'Spanish Latte' }, ask: { text: 'Something cold, not too sweet, under Rs. 1,000', heard: ['Cold', 'Not too sweet', 'Under Rs. 1,000'] },
  top: 2000, gift: { amt: 2500, design: 0, printed: false }, order: null
};
let cur = null, sheet = null, stack = [], busy = 0, S = 1, VH = 874, mobile = false;
const rs = v => 'Rs. ' + Math.round(v).toLocaleString('en-US');
const wait = (t, f) => g.delayedCall(t, f);
const first = () => st.name.trim().split(/\s+/)[0] || 'friend';
const initials = () => st.name.trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase();
const later = (el, t, f) => wait(t, () => { if (el.isConnected && cur === el) f(); });

/* ---------- fit the 402pt design to the device ---------- */
function fit() {
  if (document.activeElement && document.activeElement.tagName === 'INPUT' && mobile) return;
  const W = innerWidth, H = innerHeight, wide = W >= 900 && H >= 480;
  mobile = W < 620 && W / H < .82 && matchMedia('(pointer: coarse)').matches;
  if (mobile) { S = W / 402; VH = H / S; } else { VH = 874; S = Math.min(1.12, (H - 44) / 894, (W - 26) / 402); }
  document.body.className = mobile ? 'mobile' : wide ? 'wide framed' : 'framed';
  const r = document.documentElement.style; r.setProperty('--s', S); r.setProperty('--vh', VH + 'px');
  phone.style.left = mobile ? 0 : (wide ? Math.max(W * .72 - 201 * S, W * .5) : (W - 402 * S) / 2) + 'px';
  phone.style.top = mobile ? 0 : (H - 874 * S) / 2 + 'px'; window.FX.size(VH);
}
const box = el => { const a = el.getBoundingClientRect(), p = phone.getBoundingClientRect(); return { x: (a.left - p.left) / S, y: (a.top - p.top) / S, w: a.width / S, h: a.height / S }; };

/* ---------- editing screen data before it is drawn ---------- */
const copy = id => JSON.parse(JSON.stringify(R.screens.get(id)));
function find(n, i) { if (n.i === i) return n; for (const k of n.k || []) { const r = find(k, i); if (r) return r; } }
const src = {}; const part = (screen, i) => JSON.parse(JSON.stringify(src[i] || (src[i] = find(R.screens.get(screen), i))));
const say = (n, s) => { if (n) n.S = [[s, n.S[0][1]]]; return n; };
const pic = (n, h) => { n.f = R.img(h); return n; };
const each = (n, f, up) => { f(n, up); (n.k || []).forEach(k => each(k, f, n)); };
const BRANCH = /^(DHA Phase [47]|Gulberg|Adda Plot|Askari 11)(, selected)?$/;
const AS_IS = new Set([169969, 170264, 169237, 169136]);
const WHERE = { pickup: ['Pickup from', () => st.branch], car: ['Car hop at', () => st.branch], dine: ['Dine in at', () => st.branch], delivery: ['Deliver to', () => 'Home'] };

function personalise(s) {
  each(s, (n, up) => {
    if (!n.S || (up && BRANCH.test(up.n || ''))) return;
    n.S.forEach(r => {
      let t = r[0];
      if (t === 'AK') t = initials();
      if (!AS_IS.has(s.i)) t = t.replace('DHA Phase 4', st.branch);
      r[0] = t.replace('Ayesha Khan', st.name || 'Your name').replace('Thank you, Ayesha', 'Thank you, ' + first()).replace('Rs. 8,300', rs(st.wallet))
        .replace('7 of 10', st.cups + ' of 10').replace('8 of 10. 2 more for a free one.', st.cups >= 10 ? 'Your free drink is ready.' : `${st.cups} of 10. ${10 - st.cups} more for a free one.`).replace('8 of 10', st.cups + ' of 10')
        .replace('3 more cups and your next drink is free.', st.cups >= 10 ? 'Your next drink is free.' : `${10 - st.cups} more cup${st.cups === 9 ? '' : 's'} and your next drink is free.`)
        .replace('3 cups to a free one', st.cups >= 10 ? 'Your free cup is ready' : `${10 - st.cups} cup${st.cups === 9 ? '' : 's'} to a free one`);
    });
  });
}

/* Short phones: close the biggest gaps first, so buttons stay on screen. */
function breathe(s) {
  if (s.sheet) return;
  const flow = s.k.filter(k => !/^(Order bar|Sheet)$/.test(k.n)), pinned = s.k.find(k => /^(Order bar|Sheet)$/.test(k.n));
  const bg = k => /light|Shade|fade|photo|Ambient|backdrop|emerald$|^Map|glow/i.test(k.n || '') || k.t === 'EL';
  if (pinned && pinned.n === 'Sheet') { const d = Math.max(0, (874 - VH) * .5 - 14); flow.forEach(k => { if (d && k.b[1] < 460 && !(k.b[1] > 40 && k.b[1] < 80)) k.b[1] -= d; }); s.b[3] = Math.min(s.b[3], 874); return; }
  if (s.tab || pinned || s.b[3] > 1010) return;
  const goal = mobile ? VH + 30 : 874; let need = s.b[3] - goal;
  const items = flow.filter(k => !bg(k)).sort((a, b) => a.b[1] - b.b[1]), gaps = []; let end = 0;
  items.forEach((k, i) => { if (i && k.b[1] - end > 16) gaps.push({ i, room: k.b[1] - end - 14 }); end = Math.max(end, k.b[1] + k.b[3]); });
  gaps.sort((a, b) => b.room - a.room);
  const move = (from, d) => { const y0 = items[from].b[1]; flow.forEach(k => { if (!bg(k) ? items.indexOf(k) >= from : k.b[1] > y0 - 40 && k.b[3] < 500) k.b[1] -= d; }); };
  if (need < 0) { if (gaps[0]) move(gaps[0].i, need); s.b[3] = goal; return; }
  for (const q of gaps) { if (need <= 0) break; const d = Math.min(need, q.room); move(q.i, d); need -= d; s.b[3] -= d; }
}

/* ---------- basket and totals ---------- */
const put = (name, o = {}) => {
  const c = C[name], line = { name, img: c.img, price: o.price || c.price, note: o.note || c.note, kind: c.kind, q: o.q || 1 };
  const same = st.basket.find(b => b.name === line.name && b.note === line.note && b.price === line.price);
  if (same) same.q += line.q; else st.basket.push(line);
};
const subtotal = () => st.basket.reduce((a, b) => a + b.price * b.q, 0);
const extras = () => { const e = []; if (st.code) e.push(['DRIP250', -Math.min(250, subtotal())]); if (st.mode === 'delivery') e.push(['Delivery', 100]); e.push(['GST', Math.round(subtotal() * .1)]); return e; };
const total = () => subtotal() + extras().reduce((a, e) => a + e[1], 0);

/* a short message gets a short bubble */
const bubble = (s, box, id) => { const t = find(s, id), b = find(s, box), n = st.ask.text.length; say(t, st.ask.text); if (n < 32) { const w = Math.round(38 + n * 8.1), r = b.b[0] + b.b[2]; b.b = [r - w, b.b[1] + (b.b[3] - 46) / 2, w, 46]; t.b = [18, 12, w - 30, 22]; } };
const COMPOSE = {
  [HOME](s) {
    const [a, b] = WHERE[st.mode]; say(find(s, 172946), a); say(find(s, 172947), b());
    const lvl = find(s, 173054); if (lvl) lvl.b[2] *= 1;
  },
  [BASKET](s) {
    const tpl = find(s, 171019), minus = part(PRODUCT, 172043), rows = [];
    st.basket.forEach((l, i) => {
      const n = JSON.parse(JSON.stringify(tpl)); n.b[1] = 214 + i * 142; n.n = 'Line ' + i;
      pic(n.k[0], l.img); n.k[0].b = l.kind === 'bakery' ? [12, 18, 92, 92] : /cap|flat|esp|cort/i.test(l.name) ? [10, 14, 98, 98] : [14, -14, 92, 128];
      say(n.k[1], l.name); say(n.k[2], l.note); say(n.k[3], rs(l.price * l.q));
      const q = n.k.find(k => /^Quantity/.test(k.n)); say(q.k.find(k => k.S), String(l.q));
      if (l.q > 1) { const m = JSON.parse(JSON.stringify(minus)); m.b[1] = 13; q.k[q.k.findIndex(k => k.n === 'icon/trash')] = m; }
      rows.push(n);
    });
    const dy = (st.basket.length - 2) * 142;
    s.k = s.k.filter(k => k.i !== 171019 && k.i !== 171036); s.k.forEach(k => { if (k.b[1] >= 500 && k.n !== 'Order bar') k.b[1] += dy; });
    const at = s.k.findIndex(k => k.i === 171053); s.k.splice(at, 0, ...rows);
    const bar = s.k.find(k => k.n === 'Order bar'); s.b[3] = Math.max(874, 548 + dy + 152 + 176); bar.b[1] = s.b[3] - 118; say(find(bar, 171084), rs(subtotal()));
    const [a, b] = WHERE[st.mode]; say(find(s, 171016), a); say(find(s, 171017), b()); pic(find(s, 171015), MODE_IMG[st.mode]);
  },
  [PRODUCT](s) {
    const c = C[st.prod.key]; if (st.prod.key !== 'Spanish Latte') { const p = find(s, 171990); pic(p, c.img); p.b = c.kind === 'hot' ? [52, 110, 298, 310] : [70, 66, 262, 370]; }
    say(find(s, 171991), c.name); say(find(s, 171992), c.desc + (/\.$/.test(c.desc) ? '' : '.')); say(find(s, 172002), rs(c.price)); say(find(s, 172007), rs(c.price + 150)); say(find(s, 172047), rs(c.price));
  },
  [ORDERS](s) { if (st.order && !st.order.latte) say(find(s, 170331), 'Making your order'); },
  170481(s) { if (st.order && !st.order.latte) say(find(s, 170501), 'Making your order'); },
  170550(s) {
    if (st.mode === 'dine') { say(find(s, 170569), `Order 1234 is with the barista. We bring it to your table.`); }
    if (st.mode === 'car') say(find(s, 170569), `Order 1234 is with the barista. We bring it to your car at ${st.branch}.`);
  },
  171378(s) { if (!st.asked) st.cups = Math.min(10, st.cups + 1); st.asked = true; },
  171496() { st.askOne = false; },
  171441(s) {
    st.asked = false; if (!st.askOne) return;
    const o = find(s, 171467); o.k = o.k.filter(k => ![171472, 171473, 171474].includes(k.i)); o.k.forEach(k => { if (k.b[1] >= 140 && k.b[1] < 420 && k.b[3] < 40) k.b[1] -= 58; });
    say(find(s, 171483), 'Rs. 949'); say(find(s, 171485), 'Rs. 95'); say(find(s, 171488), 'Rs. 1,044'); say(find(s, 171492), 'Rs. 1,044');
  },
  171635(s) {
    const hot = st.ask.heard.includes('Hot'); bubble(s, 171659, 171660);
    if (hot) { const t = find(s, 171662); pic(find(t, 171663), 'e987ddf2'); find(t, 171663).b = [222, 2, 138, 118]; say(find(t, 171664), 'Flat White'); say(find(t, 171665), 'Smooth and milky, with no syrup.'); say(find(t, 171666), 'From Rs. 780'); }
  },
  171695(s) {
    bubble(s, 171716, 171717); const tpl = find(s, 171723), at = s.k.indexOf(tpl); s.k = s.k.filter(k => !/^Heard/.test(k.n)); let x = 14, y = 286;
    st.ask.heard.forEach((h, i) => {
      const n = JSON.parse(JSON.stringify(tpl)), w = Math.round(h.length * 7.1) + 50; n.n = 'Heard: ' + h; if (x + w > 388) { x = 14; y += 52; } n.b = [x, y, w, 44]; x += w + 8;
      say(n.k.find(k => k.S), h); n.k.filter(k => !k.S).forEach(k => { k.b[0] += w - 82; }); s.k.splice(at + i, 0, n);
    });
  },
  169829(s) { say(find(s, 169847), rs(st.top)); say(find(s, 169848), 'Your balance will be ' + rs(st.wallet + st.top)); },
  169721(s) { giftText(s); }, 169677(s) { giftText(s); }, 169619(s) { giftText(s); }, 169530(s) { giftText(s); say(find(s, 169547), `On its way to ${(st.gift.to || 'Hamza').split(' ')[0]}`); if (st.gift.printed) say(find(s, 169548), `We are printing your ${rs(st.gift.amt)} card. We will tell you when it is opened.`); },
  169554(s) {
    giftText(s); say(find(s, 169584), 'To ' + (st.gift.to || 'Hamza Ali'));
    if (st.gift.printed) { say(find(s, 169592), 'Printed card'); say(find(s, 169593), 'Delivered to the address'); pic(find(s, 169591), '87e897a8'); say(find(s, 169614), rs(st.gift.amt + 100)); say(find(s, 169617), rs(st.gift.amt + 100)); }
  }
};
const MODE_IMG = { pickup: 'c73a3df8', delivery: '308c7a11', dine: '77a123cd', car: '04051737' };
const giftText = s => each(s, n => { if (n.S && !/^Rs\. [\d,]+(, selected)?$/.test((n.up || {}).n || '')) n.S.forEach(r => { r[0] = r[0].replace('Rs. 2,500', rs(st.gift.amt)).replace('Rs. 2,600', rs(st.gift.amt + 100)); }); });
for (const id of [170859, 170776, 170688]) COMPOSE[id] = s => {
  const sum = s.k.find(k => k.n === 'Summary'), lab = sum.k[0], val = sum.k[1], div = sum.k.find(k => k.n === 'Divider'), T = sum.k.slice(-2), J = JSON.stringify;
  const row = (a, b, y) => { const l = JSON.parse(J(lab)), v = JSON.parse(J(val)); l.b[1] = v.b[1] = y; say(l, a); say(v, b); return [l, v]; }, line = y => { const d = JSON.parse(J(div)); d.b[1] = y; return d; };
  let y = 20; const k = [];
  st.basket.forEach(b => { k.push(...row(`${b.q} × ${b.name}`, rs(b.price * b.q), y)); y += 32; }); k.push(line(y)); y += 14;
  extras().forEach(([a, v]) => { k.push(...row(a, (v < 0 ? '− ' : '') + rs(Math.abs(v)), y)); y += 32; }); k.push(line(y));
  T[0].b[1] = y + 20; T[1].b[1] = y + 16; say(T[1], rs(total())); sum.k = [...k, ...T]; sum.b[3] = y + 68;
  const bar = s.k.find(n => n.n === 'Order bar'); s.b[3] = sum.b[1] + sum.b[3] + 138; bar.b[1] = s.b[3] - 118; say(bar.k[0].k[1], rs(total()));
  const off = s.k.find(n => n.n === 'Offers'), want = part(st.code ? 170859 : 170776, st.code ? 170920 : 170831); want.b[1] = off.b[1]; s.k[s.k.indexOf(off)] = want;
  if (st.mode === 'car') { say(find(s, 170883), 'Car hop at ' + st.branch); say(find(s, 170884), 'We bring it to your car'); pic(find(s, 170882), MODE_IMG.car); }
};

/* ---------- drawing a screen ---------- */
const tap = (el, fn) => { if (!el) return; el._tap = fn; dress(el); };
function dress(el) {
  el.classList.add('tap'); el.style.pointerEvents = 'auto'; el.setAttribute('role', 'button'); el.tabIndex = 0;
  const t = el.classList.contains('t') ? el.textContent : (el.dataset.n || '').replace(/^Button: /, '').replace(', selected', ''); el.setAttribute('aria-label', t);
}
function draw(id) {
  const s = copy(id); COMPOSE[id]?.(s); personalise(s); breathe(s);
  const el = R.screen(id, s); el.id_ = id;
  $$(el, '.page>.n').forEach(k => { if (/^(Coffee and emerald|Soft backdrop|Shade)$/.test(k.dataset.n) && parseFloat(k.style.height) >= 870) k.style.height = '100%'; });
  strips(el); fields(el); $$(el, '[data-go]').forEach(dress);
  (SETUP[id] || (() => {}))(el); common(el); beans(el, s.b[3]); window.Glass.dress(el);
  return el;
}
/* coffee beans drift behind the glass, so it always has something to bend */
const BEANS = { [HOME]: [[236, 150, 50, .1], [-20, 196, 62, .22], [352, 236, 44, -.06], [30, 640, 46, .12], [338, 700, 58, .26], [178, 1046, 44, .1], [-14, 1370, 64, .2], [340, 1660, 52, .14]], 0: [[318, 96, 48, .12], [-22, 292, 62, .24], [354, 470, 50, .1], [26, 640, 40, .16], [300, 820, 58, .22]] };
function beans(el, H) {
  const page = $(el, '.page'); if (!page || calm || el.id_ === 173544 || el.id_ === 173521 || $(page, '[data-n="Map"]')) return; const first = kids(page).find(k => !k.classList.contains('light') && !k.classList.contains('photo') && !/Shade|fade|glow|shape|^VE|Fade/i.test(k.dataset.n || 'VE')); if (!first) return; const list = [];
  (BEANS[el.id_] || BEANS[0]).forEach(([x, y, s, k], i) => { if (y > H) return; const b = document.createElement('div'); b.className = 'drift' + (s > 56 ? ' far' : ''); b.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px;--t:${3.2 + i * .7}s;--d:${-i * 1.9}s`; b.innerHTML = '<i></i>'; first.before(b); list.push([b, k]); g.fromTo(b, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 1.4, delay: .3 + i * .1, ease: 'back.out(1.4)' }); });
  const sc = $(el, '.scroll'); sc.addEventListener('scroll', () => { list.forEach(([b, k]) => { b.style.translate = `0 ${(sc.scrollTop * k).toFixed(1)}px`; }); }, { passive: true });
  el.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const p = phone.getBoundingClientRect(), dx = (e.clientX - p.left) / p.width - .5, dy = (e.clientY - p.top) / p.height - .5; list.forEach(([b, k]) => g.to(b.firstChild, { x: dx * -160 * k, y: dy * -160 * k, duration: 1.2, overwrite: 'auto' })); });
}
/* rows that run off the edge become swipeable strips */
function strips(el) {
  const page = $(el, '.page'); if (!page) return;
  for (const re of [/^Category:/, /^Tab: /]) {
    const row = kids(page).filter(k => re.test(k.dataset.n || '')); if (!row.length) continue;
    const top = parseFloat(row[0].style.top), hs = document.createElement('div'); hs.className = 'hs'; hs.style.cssText = `top:${top - 16}px;height:${parseFloat(row[0].style.height) + 34}px`;
    row[0].before(hs); row.forEach(r => { r.style.top = '16px'; hs.append(r); });
    const last = row[row.length - 1], b = document.createElement('b'); b.style.left = parseFloat(last.style.left) + parseFloat(last.style.width) + 13 + 'px'; hs.append(b);
    let sx = 0, sl = 0, moved = 0, down = false;
    hs.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = hs.scrollLeft; moved = 0; });
    hs.addEventListener('pointermove', e => { if (!down) return; moved = Math.abs(e.clientX - sx); hs.scrollLeft = sl - (e.clientX - sx) / S; });
    for (const v of ['pointerup', 'pointerleave']) hs.addEventListener(v, () => { down = false; });
    hs.addEventListener('click', e => { if (moved > 6) e.stopPropagation(); }, true);
  }
}
/* fields hold real inputs */
const HINT = /^(Enter a code|1 to 9,999|Tell |Change |Add or change|name@|Search |23 August 2000$)/;
function fields(el) {
  $$(el, '[data-n$=" field"],[data-n="Ask input"],[data-n="Search address"]').forEach(f => {
    const ts = kids(f).filter(k => k.classList.contains('t') && !/^\d+ of \d+$/.test(k.textContent)), t = ts[ts.length - 1]; if (!t) return;
    const v = t.textContent, i = document.createElement('input'), hint = HINT.test(v); i.setAttribute('aria-label', f.dataset.n.replace(' field', '')); i.autocomplete = 'off'; i.spellcheck = false;
    if (hint) i.placeholder = v; else i.value = v;
    if (/number|Phone|amount|Table|Postcode/i.test(f.dataset.n) && !/plate/i.test(f.dataset.n)) i.inputMode = 'numeric';
    t.style.setProperty('--iw', parseFloat(f.style.width) - parseFloat(t.style.left || 18) - (f.dataset.n === 'Ask input' ? 74 : 16) + 'px'); t.style.pointerEvents = 'auto';
    if (hint) { i.style.setProperty('--ph', 1); t.style.opacity = t.style.opacity || .62; }
    t.firstElementChild.style.visibility = 'hidden'; t.append(i); f._in = i; f._tap = () => i.focus();
    i.addEventListener('focus', () => { g.fromTo(f, { boxShadow: '0 0 0 0 #ffe9cf00' }, { boxShadow: '0 0 0 2px #ffe9cfcc', duration: .4 }); t.style.opacity = 1; });
    i.addEventListener('blur', () => { g.to(f, { boxShadow: '0 0 0 0 #ffe9cf00', duration: .4 }); if (hint && !i.value) t.style.opacity = .62; fit(); });
    i.addEventListener('keydown', e => { if (e.key === 'Enter') { i.blur(); f._enter?.(i.value); } });
  });
}

/* ---------- moving between screens ---------- */
const TABS = [[HOME, 'Home'], [MENU, 'Menu'], [ORDERS, 'Orders'], [REWARDS, 'Rewards'], [ASK, 'Ask Drip']];
const TAB_OF = { [SLEEK]: 1, [SEARCH]: 1, 171891: 1, [EMPTY]: 0 };
const alias = id => id === 173080 ? HOME : id === BASKET && !st.basket.length ? EMPTY : id === 170859 ? CHECKOUT[st.mode] : id;
const isAsk = id => id >= 171115 && id <= 171820;
const isSetup = id => id >= 173202 && id <= 173544;

function kindOf(from, to, back) {
  if (!from) return 'none';
  if (to === 170550 || to === 170398 && from === 170776 || to === 171378 || to === 169530) return 'liquid';
  if (isSetup(from) && !isSetup(to) || !isSetup(from) && isSetup(to) || from === 173544) return 'liquid';
  if (to === 173249 || from === 173249 && to === 173309 || (from === 169677 && to === 169619) || (from === 169619 && to === 169677)) return 'fade';
  if (to === ASK && !isAsk(from)) return 'orb';
  if (isAsk(from) && !isAsk(to)) return 'down';
  if (to === SEARCH) return 'up'; if (from === SEARCH && to === MENU) return 'down';
  const a = TABS.findIndex(t => t[0] === from), b = TABS.findIndex(t => t[0] === to);
  if (a >= 0 && b >= 0) return 'tab';
  if (isAsk(from) && isAsk(to)) return 'melt';
  return back ? 'back' : 'push';
}
function go(to, o = {}) {
  if (to === 'BACK') { let p = stack.pop(); if (!p || p === cur?.id_) p = stack.pop() || HOME; return go(p, { ...o, back: true }); }
  to = +String(to).replace(/\D/g, '') || HOME;
  if (R.screens.get(to)?.sheet) return openSheet(to);
  to = alias(to); if (sheet) { closeSheet(() => { if (to !== cur?.id_ || o.force) go(to, o); else refresh(); }); return; }
  if (cur && to === cur.id_ && !o.force) return;
  if (performance.now() < busy) return;
  const old = cur, from = old?.id_, kind = o.kind || kindOf(from, to, o.back);
  busy = performance.now() + (kind === 'liquid' ? 1000 : 430);
  if (old && !o.back && !o.keep) { if (TABS.some(t => t[0] === to)) stack = to === HOME ? [] : [HOME]; else { stack.push(from); if (stack.length > 30) stack.shift(); } }
  document.activeElement?.blur?.(); toast();
  const swap = () => {
    const nu = draw(to); cur = nu; nu.scrollTo_ = o.at;
    const under = kind === 'back' || kind === 'down'; under ? views.prepend(nu) : views.append(nu);
    const T = calm ? .25 : kind === 'orb' ? .95 : .68, sc = $(nu, '.scroll'); if (o.at && sc) sc.scrollTop = o.at;
    const w = 402;
    if (calm && old) g.fromTo(nu, { opacity: 0 }, { opacity: 1, duration: .25 });
    else if (kind === 'push') { g.fromTo(nu, { x: w, rotationY: -24, transformPerspective: 1200, transformOrigin: '0 50%' }, { x: 0, rotationY: 0, duration: T + .12 }); g.to(old, { x: -130, scale: .9, opacity: .25, duration: T }); }
    else if (kind === 'back') { g.fromTo(nu, { x: -130, scale: .9, opacity: .3 }, { x: 0, scale: 1, opacity: 1, duration: T }); g.to(old, { x: w + 20, rotationY: -18, transformPerspective: 1200, transformOrigin: '0 50%', duration: T, ease: 'power3.inOut' }); }
    else if (kind === 'up') { g.fromTo(nu, { y: VH, borderRadius: 60 }, { y: 0, borderRadius: 0, duration: T + .1 }); g.to(old, { scale: .88, y: -40, opacity: .3, duration: T }); }
    else if (kind === 'down') { g.fromTo(nu, { scale: .88, opacity: .4 }, { scale: 1, opacity: 1, duration: T }); g.to(old, { y: VH + 20, scale: .94, borderRadius: 60, duration: T, ease: 'power3.in' }); }
    else if (kind === 'tab') { const d = TABS.findIndex(t => t[0] === to) > TABS.findIndex(t => t[0] === from) ? 1 : -1; g.fromTo(nu, { x: d * 150, scale: .94, opacity: 0 }, { x: 0, scale: 1, opacity: 1, duration: T }); g.to(old, { x: -d * 120, scale: 1.07, opacity: 0, duration: .45, ease: 'power2.in' }); }
    else if (kind === 'orb') { const y = VH - 64; g.fromTo(nu, { clipPath: `circle(30px at 201px ${y}px)` }, { clipPath: `circle(${VH * 1.15}px at 201px ${y}px)`, duration: T, ease: 'power3.inOut', onComplete: () => g.set(nu, { clearProps: 'clipPath' }) }); g.to(old, { scale: 1.12, opacity: .3, duration: T, transformOrigin: `201px ${y}px` }); }
    else if (kind === 'melt') { g.fromTo(nu, { opacity: 0, scale: 1.06, filter: 'blur(10px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: .55, onComplete: () => g.set(nu, { clearProps: 'filter' }) }); g.to(old, { scale: .92, opacity: 0, duration: .4, ease: 'power2.in' }); }
    else if (kind === 'hero') { g.fromTo(nu, { opacity: 0 }, { opacity: 1, duration: .45, ease: 'power1.out' }); g.to(old, { scale: 1.16, opacity: .2, duration: T }); }
    window.FX.scroller = () => sc ? sc.scrollTop : 0; if (kind !== 'liquid') window.FX.clear(); shrink(sc);
    M.choreograph(nu, kind === 'none' ? .1 : kind === 'liquid' ? .16 : kind === 'orb' ? .3 : .12, kind === 'fade');
    nu.after_?.(); showTabs(to, nu); mark(to);
    if (old) wait(kind === 'liquid' ? .02 : T + .16, () => drop(old)); 
  };
  if (kind === 'liquid' && !calm) { M.wipe(wipeLayer, 402, VH, swap); showTabs(0); } else swap();
}
function drop(el) { g.killTweensOf([el, ...el.querySelectorAll('*')]); el.remove(); }
function refresh(newName) {
  const old = cur, at = $(old, '.scroll')?.scrollTop || 0, nu = draw(alias(old.id_)); if (nu.id_ !== old.id_) { go(nu.id_, { back: true, force: true }); return; }
  cur = nu; views.append(nu); $(nu, '.scroll').scrollTop = at; M.choreograph(nu, 0, true); nu.after_?.();
  if (newName) { const e = $$(nu, '.page>.n').find(k => named(k, newName) || k.textContent.includes(newName)); if (e) enter(e, 1, .1); }
  g.fromTo(nu, { opacity: 0 }, { opacity: 1, duration: .28, onComplete: () => drop(old) });
}

/* tab bar: one instance, always alive */
function buildTabs() {
  tabs.innerHTML = R.tabbar(); const bar = tabs.firstElementChild; Object.assign(bar.style, { inset: 0 });
  $$(bar, ':scope>.n').forEach(k => { const t = TABS.find(x => x[1] === k.dataset.n); if (t) { k.dataset.go = t[0]; dress(k); } });
  window.Glass.dress(tabs); dragTabs();
}
let tabAt = -1, tabShown = false, tiny = false, lensX = 0;
/* like iOS: the bar draws back while you scroll down and returns when you scroll up */
function shrink(sc) { let l = 0; const set = v => { if (v === tiny) return; tiny = v; g.to(tabs, { scale: v ? .84 : 1, transformOrigin: '50% 86%', duration: .75, ease: v ? 'power3.out' : 'elastic.out(1,.7)', overwrite: false }); }; set(false); sc?.addEventListener('scroll', () => { const d = sc.scrollTop - l; l = sc.scrollTop; if (l < 40 || d < -6) set(false); else if (d > 6) set(true); }, { passive: true }); }
/* drag along the bar and the glass drop follows, stretching with speed */
function dragTabs() {
  const f = named(tabs, 'Active flower'), its = TABS.filter(t => t[0] !== ASK).map(([id, n]) => ({ id, el: named(tabs, n) })); its.forEach(i => { i.x = parseFloat(i.el.style.left) + 7 - 33; }); let x0 = null, b0 = 0, moved = false, lx = 0, on = null; tabs.style.touchAction = 'none';
  tabs.addEventListener('pointerdown', e => { x0 = lx = e.clientX; b0 = +g.getProperty(f, 'x'); moved = false; });
  addEventListener('pointermove', e => { if (x0 === null) return; const d = (e.clientX - x0) / S; if (!moved && Math.abs(d) < 8) return; if (!moved) { moved = true; g.to(f, { scale: 1.5, duration: .4, ease: 'back.out(2)', overwrite: false }); } const x = Math.max(-6, Math.min(294, b0 + d)), v = Math.min(.5, Math.abs(e.clientX - lx) / 34); lx = e.clientX; g.to(f, { x, scaleX: 1.5 + v, scaleY: 1.5 - v * .5, duration: .28, ease: 'power3.out', overwrite: true }); const near_ = its.reduce((a, i) => Math.abs(i.x - x) < Math.abs(a.x - x) ? i : a); if (near_ !== on) { on = near_; its.forEach(i => g.to($(i.el, '.im'), { scale: i === on ? 1.42 : 1, y: i === on ? -5 : 0, duration: .5, ease: 'back.out(2.4)' })); } });
  const up = () => { if (x0 === null) return; x0 = null; if (!moved) return; const t = on; on = null; its.forEach(i => g.to($(i.el, '.im'), { scale: 1, y: 0, duration: .6, ease: 'elastic.out(1,.5)' })); g.to(f, { x: t.x, scale: 1, duration: .9, ease: 'elastic.out(1,.6)', overwrite: true }); tabs._drag = performance.now(); if (cur.id_ !== t.id) { busy = 0; tabAt = its.indexOf(t); go(t.id); } }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
}
function showTabs(id, el) {
  const on = !!id && el.classList.contains('has-tab'), i = Math.max(0, TABS.findIndex(t => t[0] === id)), at = TAB_OF[id] ?? i;
  if (on !== tabShown) { tabShown = on; g.to(tabs, { y: on ? 0 : 150, duration: on ? 1 : .45, delay: on ? .25 : 0, ease: on ? 'elastic.out(1,.75)' : 'power2.in' }); }
  if (!on || at === tabAt) return;
  const f = named(tabs, 'Active flower'), item = named(tabs, TABS[at][1]), im = $(item, '.im'); tabAt = at;
  const x = parseFloat(item.style.left) + 7 - 33; g.to(f, { x, duration: .8, ease: 'elastic.out(1,.7)' }); g.fromTo(f, { rotation: 0, scale: .7 }, { rotation: 144, scale: 1, duration: 1, ease: 'back.out(1.8)', overwrite: false });
  g.fromTo(im, { y: 0, scale: 1 }, { keyframes: [{ y: -14, scale: 1.25, duration: .2, ease: 'power2.out' }, { y: 0, scale: 1, duration: .7, ease: 'elastic.out(1.2,.45)' }] });
}

/* bottom sheets */
function openSheet(id) {
  if (performance.now() < busy) return; busy = performance.now() + 350;
  const nu = draw(id), old = sheet; nu.style.zIndex = 30; nu.style.background = 'none'; phone.insertBefore(nu, fx); sheet = nu;
  const pin = $(nu, '.pin'), dim = $(nu, '.dim'), h = pin.offsetHeight + 60;
  if (old) { g.set(dim, { opacity: 1 }); $(old, '.dim').remove(); g.to($(old, '.pin'), { y: h * .5, opacity: 0, duration: .3, ease: 'power2.in', onComplete: () => drop(old) }); g.fromTo(pin, { y: 90, opacity: 0 }, { y: 0, opacity: 1, duration: .7 }); }
  else { g.fromTo(dim, { opacity: 0 }, { opacity: 1, duration: .5 }); g.fromTo(pin, { y: h }, { y: 0, duration: calm ? .2 : .95, ease: calm ? 'none' : 'elastic.out(1,.9)' }); g.set(cur, { transformOrigin: '50% 50%' }); g.to(cur, { scale: .92, y: 16, borderRadius: 38, duration: .8 }); }
  M.choreograph(nu, .06); tap(dim, () => closeSheet());
  let y0 = null, dy = 0; pin.style.touchAction = 'none';
  pin.addEventListener('pointerdown', e => { if (e.target.closest('input')) return; y0 = e.clientY; dy = 0; });
  pin.addEventListener('pointermove', e => { if (y0 === null) return; dy = Math.max(-14, (e.clientY - y0) / S); if (Math.abs(dy) > 5) g.set(pin, { y: dy }); });
  const up = () => { if (y0 === null) return; y0 = null; if (dy > 110) closeSheet(); else if (Math.abs(dy) > 5) g.to(pin, { y: 0, ease: 'elastic.out(1,.7)' }); };
  pin.addEventListener('pointerup', up); pin.addEventListener('pointerleave', up);
}
function closeSheet(then) {
  const s = sheet; if (!s) return then?.(); sheet = null;
  g.to($(s, '.pin'), { y: '+=720', duration: .42, ease: 'power2.in' }); g.to($(s, '.dim'), { opacity: 0, duration: .42 });
  g.to(cur, { scale: 1, y: 0, borderRadius: 0, duration: .6, delay: .1, onComplete: () => g.set(cur, { clearProps: 'transform,borderRadius' }) }); wait(.44, () => drop(s)); busy = 0; if (then) wait(.3, then);
}

/* ---------- feedback ---------- */
let toastEl = null;
function toast(text, o = {}) {
  if (toastEl) { const t = toastEl; toastEl = null; g.killTweensOf(t); g.to(t, { y: 60, opacity: 0, scale: .8, duration: .3, ease: 'power2.in', onComplete: () => t.remove() }); }
  if (!text) return; if (!mobile) return island(text, o);
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.innerHTML = (o.img ? `<img src="img/${o.img}.webp" alt="">` : '<b style="width:6px"></b>') + '<span></span>' + (o.act ? '<button></button>' : ''); $(t, 'span').textContent = text;
  if (o.act) { $(t, 'button').textContent = o.act; $(t, 'button').onclick = o.fn; }
  t.style.bottom = (tabShown ? 116 : named(cur, 'Order bar') ? 128 : 34) + 'px'; phone.insertBefore(t, fx); toastEl = t;
  g.fromTo(t, { y: 90, scale: .5, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .9, ease: 'elastic.out(1,.75)' });
  const im = $(t, 'img'); if (im) g.fromTo(im, { scale: 0, rotation: -120 }, { scale: 1, rotation: 0, duration: 1, delay: .12, ease: 'back.out(2)' });
  wait(o.t || 2.8, () => { if (toastEl === t) toast(); });
}
/* Dynamic Island: news opens out of the black pill */
let isT = null, isOrder = null; const isl = $(document, '#island');
function island(text, o = {}) {
  isT?.kill(); isl.innerHTML = (o.img ? `<img src="img/${o.img}.webp" alt="">` : `<b>${M.STAR}</b>`) + '<span></span>' + (o.act ? '<button></button>' : o.time ? `<em>${o.time}</em>` : ''); $(isl, 'span').textContent = text; if (o.act) { $(isl, 'button').textContent = o.act; $(isl, 'button').onclick = e => { e.stopPropagation(); fold(); o.fn(); }; }
  isl.className = 'open'; g.to(isl, { width: 372, height: 72, borderRadius: 36, duration: .75, ease: 'elastic.out(1,.72)' }); g.fromTo(isl.children, { opacity: 0, scale: .5, filter: 'blur(8px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: .5, delay: .1, stagger: .05, ease: 'back.out(1.8)' }); isT = wait(o.t || 3, fold);
}
function fold() {
  isT?.kill(); isl.className = isOrder ? 'live' : ''; isl.innerHTML = isOrder ? `<b>${M.STAR}</b><em>${isOrder}</em>` : ''; g.to(isl, { width: isOrder ? 196 : 124, height: 36, borderRadius: 18, duration: .7, ease: 'elastic.out(1,.75)' }); if (isOrder) g.fromTo(isl.children, { opacity: 0 }, { opacity: 1, duration: .4, delay: .15 });
}
const undesigned = what => toast(`${what} has no screen in the design yet`);

/* the picture leaves its card, arcs through the air and lands */
function fly(im, to, done) {
  if (calm || !im) return done?.();
  const a = box(im), i = document.createElement('div'), pic_ = $(im, 'img').src; i.className = 'fly'; i.innerHTML = `<img src="${pic_}" alt="">`;
  i.style.cssText = `left:${a.x}px;top:${a.y}px;width:${a.w}px;height:${a.h}px`; fx.append(i);
  const dx = to.x - (a.x + a.w / 2), dy = to.y - (a.y + a.h / 2), k = 34 / Math.max(a.w, a.h);
  g.fromTo(im, { scale: .3, opacity: 0 }, { scale: 1, opacity: 1, duration: .9, delay: .3, ease: 'elastic.out(1,.6)' });
  g.to(i, { motionPath: { path: [{ x: 0, y: 0 }, { x: dx * .3 + (dx > 0 ? -40 : 40), y: Math.min(dy, 0) * .7 - 110 }, { x: dx, y: dy }], curviness: 1.5 }, duration: .92, ease: 'power2.in' });
  g.to(i, { rotation: 400, scale: k, duration: .92, ease: 'power2.in', overwrite: false, onComplete: () => { i.remove(); burst(fx, to.x, to.y, { n: 14, r: 80 }); done?.(); } });
}
function addItem(name, btn, o = {}) {
  put(name, o); const c = C[name], host = btn && (btn.closest('[data-n="Your usual"]') || btn.parentElement), im = o.im || (host && ($$(host, '.im').find(i => !i.closest('[data-n^="Add"]')) || $(host, '.im')));
  if (btn) { g.fromTo(btn, { rotation: 0 }, { rotation: btn.offsetWidth < 60 ? 180 : 0, duration: .8, ease: 'back.out(2)' }); const b = box(btn); burst(fx, b.x + b.w / 2, b.y + b.h / 2, { n: 12, r: 70 }); }
  const bag = named(cur, 'Basket'), seen = bag && $(cur, '.scroll').scrollTop < 60, b = seen && box(bag), to = seen ? { x: b.x + b.w / 2, y: b.y + b.h / 2 } : { x: 44, y: VH - (tabShown ? 146 : 80) };
  fly(im, to, () => {
    if (seen) g.fromTo(bag, { scale: 1, rotation: 0 }, { keyframes: [{ scale: 1.3, rotation: -14, duration: .16 }, { scale: 1, rotation: 0, duration: .9, ease: 'elastic.out(1.2,.4)' }] });
    if (o.then) o.then(); else toast(`${name} added`, { img: c.img, act: 'Basket', fn: () => go(BASKET) });
  });
}
const nudge = el => g.fromTo(el, { rotation: 0, scale: 1 }, { keyframes: [{ rotation: -3, scale: 1.04, duration: .1 }, { rotation: 3, duration: .12 }, { rotation: 0, scale: 1, duration: .6, ease: 'elastic.out(1,.4)' }] });
function openProduct(name, im) {
  if (!C[name] || C[name].kind === 'bakery' || C[name].kind === 'deal') return false;
  if (performance.now() < busy || cur.id_ === PRODUCT) return true;
  const a = im && !calm && box(im), pSrc = im && $(im, 'img').src; st.prod = { key: name };
  if (!a) { go(PRODUCT); return true; }
  go(PRODUCT, { kind: 'hero' });
  const tgt = named(cur, 'pop image'); tgt._role = 'hold'; g.killTweensOf(tgt); g.set(tgt, { opacity: 0, x: 0, y: 0, scale: 1, rotation: 0 });
  const y = parseFloat(tgt.style.top) - (mobile ? 30 : 0), x = parseFloat(tgt.style.left), w = tgt.offsetWidth, h = tgt.offsetHeight, f = document.createElement('div');
  const photo = /Photo/.test(im.dataset.n); f.className = 'fly'; f.innerHTML = `<img src="${photo ? $(tgt, 'img').src : pSrc}" alt="">`; f.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;z-index:44`; fx.append(f);
  const k = Math.min(a.w / w, a.h / h);
  g.fromTo(f, { x: a.x + a.w / 2 - x - w / 2, y: a.y + a.h / 2 - y - h / 2, scale: k, rotation: 0 }, { keyframes: [{ x: 0, y: -26, scale: 1.06, rotation: -7, duration: .5, ease: 'power3.out' }, { y: 0, scale: 1, rotation: 0, duration: .55, ease: 'back.out(2)' }], onComplete: () => { g.set(tgt, { opacity: 1 }); f.remove(); if (window.Cup.is(tgt)) { const c = window.Cup.glass(tgt); c.y0 = 0; c.ag = 1; [-.05, .06, 0].forEach((at, i) => window.Cup.plop(c, { at, wait: i * .2, big: 1 + i * .15 })); } } });
  return true;
}

/* ---------- controls ---------- */
const CREAM = '#ffe9cf', INK = '#06110b', CHECK = '<svg width="16" height="16" style="left:14px;top:14px"><path d="M13.4 4 6 11.3 2.7 8" fill="none" stroke="#06110b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/* chips: single or multi select, the row makes room for the tick */
function chips(els, { multi, tick, pick, sel, none } = {}) {
  els = els.filter(Boolean); if (!els.length) return; const base = els.find(e => !/selected/.test(e.dataset.n)) || els[0];
  const gap = (() => { const r = els.filter(e => e.offsetTop === els[0].offsetTop || e.style.top === els[0].style.top); return r.length > 1 ? parseFloat(r[1].style.left) - parseFloat(r[0].style.left) - parseFloat(r[0].style.width) : 8; })();
  els.forEach(e => {
    const on = sel ? sel(e) : /selected/.test(e.dataset.n), was = /selected/.test(e.dataset.n), t = $(e, '.t');
    e._n = e.dataset.n.replace(', selected', ''); e._w0 = parseFloat(e.style.width) - (was && tick ? 21 : 0);
    e._bg = was ? base.style.background : e.style.background; Object.assign(t.style, { left: 0, right: '', width: '100%', textAlign: 'center' });
    kids(e).filter(k => k !== t).forEach(k => k.remove()); $$(e, '.gs').forEach(k => k.remove()); e.insertAdjacentHTML('afterbegin', '<i class="gs" style="box-shadow:inset 0 0 0 1px #ffffff47"></i>' + (tick ? `<i class="ck" style="position:absolute;inset:0;opacity:0">${CHECK}</i>` : ''));
    e._on = null; paint(e, on, true); tap(e, () => {
      if (multi) paint(e, !e._on); else { if (e._on && !none) { nudge(e); return; } els.forEach(o => paint(o, o === e && !e._on)); }
      flow(); pick?.(e._n, e._on, els.filter(o => o._on).map(o => o._n));
    });
  });
  function paint(e, on, now) {
    if (e._on === on) return; e._on = on; const t = $(e, '.t'), d = now ? 0 : .4, wd = e._w0 + (on && tick ? 21 : 0);
    e.style.background = on ? CREAM : (e._bg && !/255, ?233, ?207|ffe9cf/.test(e._bg) ? e._bg : '#ffffff14'); $(t, 'span').style.color = on ? INK : CREAM; $(e, '.gs').style.opacity = on ? 0 : 1; e.setAttribute('aria-pressed', on);
    e._w1 = wd; if (!now) g.to(e, { width: wd, duration: d, ease: 'back.out(1.6)', overwrite: false }); const pl = (on && tick ? 20 : 0) + 'px'; if (now) { t.style.paddingLeft = pl; e.style.width = wd + 'px'; } else g.to(t, { paddingLeft: pl, duration: d, overwrite: false });
    if (tick) g.to($(e, '.ck'), { opacity: on ? 1 : 0, duration: d }); if (!now) { g.fromTo(e, { scale: .86 }, { scale: 1, duration: .8, ease: 'elastic.out(1.2,.4)', overwrite: false }); if (on) { const b = box(e); burst(fx, b.x + b.w / 2, b.y + b.h / 2, { n: 7, r: 60 }); } }
  }
  function flow() {
    const rows = {}; els.forEach(e => (rows[e.style.top] ||= []).push(e));
    Object.values(rows).forEach(r => { let x = r[0]._l ??= parseFloat(r[0].style.left); r.forEach(e => { g.to(e, { left: x, duration: .45, ease: 'back.out(1.4)', overwrite: false }); x += e._w1 + gap; }); });
  }
}
/* two cards trade looks: fills, outlines and text colour */
function trade(a, b) {
  if (a === b) return; [a.style.background, b.style.background] = [b.style.background, a.style.background];
  const ga = $(a, ':scope>.gs'), gb = $(b, ':scope>.gs'); if (ga) b.prepend(ga); if (gb) a.prepend(gb);
  const va = $(a, ':scope>.v'), vb = $(b, ':scope>.v'); if (va && vb) [va.innerHTML, vb.innerHTML] = [vb.innerHTML, va.innerHTML];
  const ta = $$(a, ':scope>.t'), tb = $$(b, ':scope>.t'); ta.forEach((t, i) => { if (tb[i]) { const x = $(t, 'span').parentNode.style, y = $(tb[i], 'span').parentNode.style;[x.color, y.color] = [y.color, x.color]; } });
}
function options(els, on, pick) {
  els = els.filter(Boolean); let sel = on; if (!sel) return;
  els.forEach(e => tap(e, () => { if (e !== sel) { trade(sel, e); sel = e; } const v = $(e, ':scope>.v') || e; g.fromTo(v, { rotation: v === e ? 0 : -60, scale: .7 }, { rotation: 0, scale: 1, duration: 1, ease: 'elastic.out(1.1,.5)' }); const im = $(e, '.im'); if (im) g.fromTo(im, { y: 0, scale: 1 }, { keyframes: [{ y: -18, scale: 1.2, duration: .18 }, { y: 0, scale: 1, duration: .8, ease: 'bounce.out' }] }); const b = box(e); burst(fx, b.x + b.w / 2, b.y + b.h / 2, { n: 10, r: 80 }); pick?.(e); }));
}
/* a pill that slides under the choice */
function slider(box_, pill, items, pick, at = 0) {
  items.forEach((it, i) => { const hit = document.createElement('div'); hit.className = 'n'; hit.style.cssText = `left:${it.x}px;top:0;width:${it.w}px;height:100%`; hit.dataset.n = it.n; box_.append(hit); tap(hit, () => { if (i === at) return; at = i; move(); pick?.(it.n, i); }); });
  const move = (now) => { const it = items[at]; g.to(pill, { x: it.x0 - parseFloat(pill.style.left), duration: now ? 0 : .75, ease: 'elastic.out(1,.72)' }); if (!now) g.fromTo(pill, { scaleX: 1.25, scaleY: .86 }, { scaleX: 1, scaleY: 1, duration: .8, ease: 'elastic.out(1,.5)', overwrite: false }); items.forEach((o, i) => (o.t || []).forEach(t => { t.style.transition = 'color .3s'; t.style.color = i === at ? (o.on || INK) : CREAM; })); if (!now && it.im) g.fromTo(it.im, { y: -20, rotation: -14 }, { y: 0, rotation: 0, duration: .9, ease: 'bounce.out' }); };
  move(true);
}
function radios(rows, pick) {
  const list = rows.map(r => ({ r, d: starts(r, 'Radio') })).filter(x => x.d); if (!list.length) return; let sel = list.find(x => /selected/.test(x.d.dataset.n)) || list[0];
  list.forEach(x => tap(x.r, () => { if (x !== sel) { [sel.d.innerHTML, x.d.innerHTML] = [x.d.innerHTML, sel.d.innerHTML];[sel.d.style.background, x.d.style.background] = [x.d.style.background, sel.d.style.background]; sel = x; } g.fromTo(x.d, { scale: 0, rotation: -180 }, { scale: 1, rotation: 0, duration: .8, ease: 'back.out(2.6)' }); const ic = $(x.r, '[data-n$=" icon"] .im'); if (ic) g.fromTo(ic, { scale: .5, rotation: -30 }, { scale: 1, rotation: 0, duration: 1, ease: 'elastic.out(1.2,.4)' }); pick?.(x.r.dataset.n); }));
}
function toggle(el, pick) {
  if (!el) return; let on = true; const k = named(el, 'Knob');
  tap(el, () => { on = !on; g.to(k, { x: on ? 0 : -20, backgroundColor: on ? '#1e6b45' : CREAM, duration: .55, ease: 'back.out(2)' }); g.fromTo(k, { scaleX: 1.35 }, { scaleX: 1, duration: .6, overwrite: false }); g.to(el, { background: on ? CREAM : '#ffffff2e', duration: .3 }); pick?.(on); });
}
const txt = (t, s) => { if (!t) return; t._w = null; $(t, 'span').textContent = s; };
const roll = (t, s) => { if (!t || (t._next ?? t.textContent) === s) return; t._next = s; g.to($(t, 'span'), { yPercent: -70, opacity: 0, duration: .13, ease: 'power2.in', onComplete: () => { txt(t, t._next); const e = $(t, 'span'); e.style.display = 'inline-block'; g.fromTo(e, { yPercent: 80, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .5, ease: 'back.out(2)' }); } }); };
const textIn = (el, i = -1) => { const t = $$(el, '.t'); return t[i < 0 ? t.length + i : i]; };
const byId = (el, i) => $(el, `[data-i="${i}"]`);

/* wired on every screen that has them */
const IMAGE_OF = c => named(c, 'Product') || named(c, 'Spanish Latte') || named(c, 'Photo') || $$(c, '.im').find(i => !i.closest('[data-n^="Add"]'));
function common(el) {
  $$(el, '[data-n]').forEach(c => {
    const n = c.dataset.n; if (c._tap) return;
    if (/^Add /.test(n) && C[n.slice(4)] && !/^Button/.test(n) && c.offsetWidth !== 0 | 1 && !c.closest('[data-n="Order bar"]')) { if (named(c, 'Add')) tap(c, () => addItem(n.slice(4), named(c, 'Add'), { im: $(c, '.im') })); else tap(c, () => addItem(n.slice(4), c)); return; }
    if (C[n] && (named(c, 'Card shape') || named(c, 'Shape') || named(c, 'Photo') || c.style.height === '112px')) tap(c, () => { if (!openProduct(n, IMAGE_OF(c))) nudge(c); });
    if (n === 'Speak') tap(c, () => go(171750));
  });
  if (named(el, 'Add your usual')) tap(named(el, 'Add your usual'), () => { const h = named(named(el, 'Your usual'), 'Spanish Latte'); if (!calm && h._cup) [-.05, .05, 0].forEach((at, i) => window.Cup.plop(h._cup, { at, wait: i * .13, big: 1 + i * .15 })); addItem('Spanish Latte', named(el, 'Add your usual'), { then: () => go(BASKET) }); });
  const u = $(el, '[data-n="Your usual"]>[data-n="Spanish Latte"]'); if (u) tap(u, () => openProduct('Spanish Latte', u));
  if (named(el, 'Add deal')) tap(named(el, 'Add deal'), () => addItem('Drip Deal', named(el, 'Add deal'), {}));
  const askIn = named(el, 'Ask input'); if (askIn) { delete askIn.dataset.go; askIn._enter = ask; }
  const missing = { 'Skip': 0, 'Button: Get help': 'Help', 'Button: Call branch': 'Calling', 'Button: Directions': 'Directions', 'Call rider': 'Calling', 'Change photo': 'Changing the photo', 'Scan table code': 'Scanning', 'Button: Scan the code': 'Scanning', 'How gift cards work': 'This guide', 'How it works': 'This guide', 'My location': 0 };
  for (const [k, v] of Object.entries(missing)) { const c = named(el, k); if (c && v && !c._tap) tap(c, () => { nudge(c); undesigned(v); }); }
}
const cat = n => { if (/Breakfast|Kitchen/.test(n)) return undesigned(n); if (/Coffee/.test(n)) return cur.id_ === MENU ? glide(cur, 0) : go(MENU); if (cur.id_ === SLEEK || /Matcha/.test(n)) { const at = /Matcha/.test(n) ? 1010 : 0; if (cur.id_ === SLEEK) return at ? glide(cur, at) : go(MENU, { at: 1220 }); return go(SLEEK, { at: 560 }), wait(.5, () => glide(cur, 1010)); } if (cur.id_ === MENU) return glide(cur, 1220); go(MENU, { at: 700 }); wait(.5, () => glide(cur, 1220)); };
const glide = (el, y, d = 1.1) => { const s = $(el, '.scroll'), o = { v: s.scrollTop }; g.to(o, { v: Math.min(y, s.scrollHeight - s.clientHeight), duration: calm ? 0 : d, ease: 'power3.inOut', onUpdate: () => { s.scrollTop = o.v; } }); };

/* ---------- asking Drip ---------- */
function ask(text) {
  text = (text || '').trim(); if (!text) return; const t = text.toLowerCase(), h = [];
  if (/usual|same|order mine/.test(t)) return go(171496); if (/strawberr/.test(t)) return go(171239); if (/ (for|x) ?[2-9]|office|friends|everyone/.test(t)) return go(171299);
  if (/hot|warm|garam/.test(t)) h.push('Hot'); else if (/cold|iced|ice|thanda|cool|summer/.test(t)) h.push('Cold');
  if (/sweet|meetha|sugar/.test(t)) h.push(/not|less|kam|no |low/.test(t) ? 'Not too sweet' : 'Sweet'); if (/strong|kick|wake|tired/.test(t)) h.push('Strong'); if (/milk|creamy|latte/.test(t)) h.push('Milky'); if (/matcha|tea/.test(t)) h.push('Matcha');
  const p = t.match(/(\d[\d,]{2,})/); if (p) h.push('Under ' + rs(+p[1].replace(/,/g, '')));
  if (!h.length) return go(171194); st.ask = { text, heard: h.slice(0, 4) }; go(171695);
}
const orbPop = (el, x, y) => burst(el, x, y, { n: 12, star: true, colors: ['#78ffd6', '#5cc8ff', '#a082ff', '#ff78cd'], r: 170 });

/* ---------- one entry per screen that needs more than the shared motion ---------- */
const SETUP = {
  173544(el) {
    M.swirl(named(el, 'Coffee and emerald'), 'img/bg-splash.webp'); let done = false; const next = () => { if (done || cur !== el) return; done = true; busy = 0; go(173521); };
    tap($(el, '.page'), next); el.after_ = () => { wait(4.3, next); g.to(named(el, 'Drip logo'), { scale: 1.07, duration: 3.4, delay: 1.2, ease: 'sine.inOut', overwrite: false }); };
  },
  173521(el) { const p = $(el, '.photo'); el.after_ = () => { const m = e => { const b = phone.getBoundingClientRect(); g.to(p, { x: ((e.clientX - b.left) / b.width - .5) * -22, y: ((e.clientY - b.top) / b.height - .5) * -18, duration: 1.4, overwrite: false }); }; if (!calm) el.addEventListener('pointermove', m); }; },
  173461(el) {
    const NAMES = ['Iced', 'Strong', 'Sweet', 'Milky', 'Matcha', 'Baked'], items = NAMES.map(n => starts(el, n) && $$(el, '.page>.n').find(k => k.dataset.n?.replace(', selected', '') === n)), page = $(el, '.page');
    const tick = named(el, 'Tick').outerHTML, plain = $(items[1], '.gs').outerHTML, labels = NAMES.map(n => $$(page, ':scope>.t').find(t => t.textContent === n)), orb = named(el, 'AI orb'), cx = 201, cy = parseFloat(orb.style.top) + 58;
    const beams = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); beams.setAttribute('class', 'beam'); beams.setAttribute('width', 402); beams.setAttribute('height', 874); orb.before(beams);
    const picks = new Set(['Iced', 'Milky']); if (st.picks) { picks.clear(); st.picks.forEach(p => picks.add(p)); }
    const rec = p => p.has('Matcha') ? 'Matcha Latte' : p.has('Baked') && p.size === 1 ? 'Butter Croissant' : p.has('Strong') ? 'Flat White' : p.has('Sweet') && !p.has('Iced') ? 'Mocha Latte' : 'Spanish Latte';
    items.forEach((it, i) => {
      const n = NAMES[i]; it._role = 'hold'; $(it, '.gs').outerHTML = plain; named(it, 'Tick')?.remove(); const x = parseFloat(it.style.left) + 43, y = parseFloat(it.style.top) + 43;
      beams.insertAdjacentHTML('beforeend', `<path d="M${cx} ${cy} Q${(cx + x) / 2 + (y - cy) * .25} ${(cy + y) / 2 - (x - cx) * .25} ${x} ${y}" fill="none" stroke="#ffe9cf" stroke-width="2" stroke-linecap="round"/>`); const b = beams.lastChild; b.style.opacity = 0;
      const set = (on, now) => {
        $(it, '.on-ring')?.remove(); named(it, 'Tick')?.remove(); if (on) { it.insertAdjacentHTML('beforeend', '<i class="on-ring"></i>' + tick); g.fromTo(named(it, 'Tick'), { scale: 0, rotation: -160 }, { scale: 1, rotation: 0, duration: .8, delay: now ? 1.3 : 0, ease: 'back.out(2.6)' }); }
        const L = b.getTotalLength?.() || 200; g.fromTo(b, { opacity: .8, strokeDasharray: L, strokeDashoffset: on ? L : 0 }, { strokeDashoffset: on ? 0 : L, opacity: on ? .75 : 0, duration: on ? .8 : .35, delay: now ? 1.1 : 0 });
        if (!now) { g.fromTo(it, { scale: .8 }, { scale: 1, duration: 1, ease: 'elastic.out(1.2,.4)', overwrite: false }); if (on) { g.fromTo(orb, { scale: 1.16 }, { scale: 1, duration: .9, ease: 'elastic.out(1,.5)' }); burst(page, x, y, { n: 10, r: 80 }); } }
      };
      el.after_ = ((prev) => () => { prev?.(); g.fromTo(it, { x: cx - x, y: cy - y, scale: 0, rotation: -140, opacity: 0 }, { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, duration: 1.5, delay: .55 + i * .09, ease: 'elastic.out(1,.72)' }); g.set($(it, '.im>img'), { '--d': i }); $(it, '.im>img').style.animation = `bob ${3.6 + i * .3}s ease-in-out ${-i * .6}s infinite`; if (picks.has(n)) set(true, true); })(el.after_);
      const hit = () => { picks.has(n) ? picks.delete(n) : picks.add(n); set(picks.has(n)); write(); }; tap(it, hit); tap(labels[i], hit);
    });
    const btn = starts(el, 'Button: Continue'), t1 = byId(el, 173505), t2 = byId(el, 173506);
    const write = () => { const a = [...picks], n = a.length; roll(textIn(btn, 0), n ? `Continue with ${n} pick${n > 1 ? 's' : ''}` : 'Continue without a pick'); roll(t1, n ? (n > 2 ? `${a[0]}, ${a[1].toLowerCase()} and more?` : a.map((s, i) => i ? s.toLowerCase() : s).join(' and ') + '?') : 'Not sure yet?'); roll(t2, n ? `Your home will open with a ${rec(picks)}.` : 'Pick one, or skip and look around.'); st.picks = a; };
    if (st.picks) write();
  },
  173412(el) {
    const om = named(el, 'Order mode'), I = ['Pickup', 'Delivery', 'Dine in'].map(n => named(om, n)), pill = document.createElement('div'), a = I[0]; pill.className = 'n'; pill.dataset.n = 'Pill'; pill.style.cssText = `left:6px;top:6px;width:120px;height:80px;border-radius:26px;background:${a.style.background}`; const gs = $(a, '.gs'); if (gs) pill.append(gs); a.style.background = ''; om.prepend(pill);
    const K = ['pickup', 'delivery', 'dine'], head = byId(el, 173433), btn = starts(el, 'Button: Order'); slider(om, pill, I.map((e, i) => ({ n: e.dataset.n, x: 6 + i * 121, w: 120, x0: 6 + i * 121, im: $(e, '.im'), t: [], on: CREAM })), (n, i) => { st.mode = K[i]; roll(head, ['Pickup from', 'Deliver from', 'Dine in at'][i]); }, Math.max(0, K.indexOf(st.mode)));
    branches(named(el, 'Branches'), btn); tap(byId(el, 173434), () => near(el));
  },
  173364(el) { const f = named(el, 'Phone number field'); tap(starts(el, 'Button: Send'), () => { st.phone = f._in.value.trim() || '300 1234567'; st.otp = '482'; go(173309); }); f._enter = () => starts(el, 'Button: Send')._tap(); for (const n of ['Apple', 'Google']) $(el, `[data-n="Button: Continue with ${n}"]`); },
  173309(el) { pad(el, true); let t = 24; const l = byId(el, 173338); const tick = () => { if (!el.isConnected) return; t--; if (t > 0) { txt(l, `New code in 0:${String(t).padStart(2, '0')}`); wait(1, tick); } else { txt(l, 'Send a new code'); tap(l, () => { toast('New code sent'); }); } }; wait(1.4, tick); },
  173249(el) { pad(el, false); el.after_ = () => { const d = $$(el, '[data-n^="Digit"]'); g.fromTo(d, { x: 0 }, { keyframes: { x: [0, -16, 14, -11, 8, -5, 0] }, duration: .6, stagger: .018, ease: 'none' }); enter(byId(el, 173281), 1, .2); enter(starts(el, 'Button: Send'), 1, .3); }; },
  173202(el) { const f = named(el, 'Name field'); f._in.value = st.name; tap(starts(el, 'Button: Save'), () => { st.name = f._in.value.trim() || st.name; go(HOME); }); wheels(named(el, 'Birthday picker')); },
  [HOME](el) {
    if (st.mode === 'delivery' || st.mode !== 'pickup') { const p = named(named(el, 'Pickup branch'), 'Pin 3D'); $(p, 'img').src = `img/${MODE_IMG[st.mode]}.webp`; }
    $$(el, '[data-n^="Category:"]').forEach(c => { delete c.dataset.go; tap(c, () => { nudge(c); cat(c.dataset.n); }); });
    const all = $$(el, '.t[data-go="172130N"]').find(t => t.textContent === 'See all'); if (all) all.dataset.go = SLEEK;
    tap(byId(el, 173051), () => go(REWARDS)); tap(named(el, 'Rewards'), () => go(REWARDS)); const lv = named(el, 'Coffee level'); M.wave(lv, 'x', 5, 215); $(lv, 'svg').style.cssText += `transform-origin:0 50%;transform:scaleX(${st.cups / 7})`;
    const pct = byId(el, 173056);
    el.after_ = () => { const r = named(el, 'Rewards'); if (!calm) new IntersectionObserver((en, o) => { if (en[0].isIntersecting) { o.disconnect(); g.fromTo(lv, { scaleX: .05 }, { scaleX: 1, duration: 2.2, delay: .3, ease: 'elastic.out(1,.75)', transformOrigin: '0 50%' }); count(pct, st.cups, { t: .3, fmt: v => `${v} of 10 collected` }); } }).observe(r); };
  },
  172778(el) { modes(el); branches(named(el, 'Sheet'), starts(el, 'Button: Order')); tap(byId(el, 172910), () => near(el)); tap(starts(el, 'Button: Order'), () => settle(el._mode || 'pickup')); },
  172636(el) { modes(el); tap(starts(el, 'Button: Order'), () => settle('car')); tap(byId(el, 172768), () => openSheet(172778)); },
  172475(el) { modes(el); const b = starts(el, 'Button: Deliver'); radios([named(el, 'Home'), named(el, 'Office')], n => { st.to = n; roll(textIn(b), 'Deliver to ' + n); }); tap(b, () => settle('delivery')); tap(named(el, 'New address'), () => { const s = sheet; sheet = null; g.to(s, { opacity: 0, duration: .3, onComplete: () => drop(s) }); g.set(cur, { clearProps: 'transform,borderRadius' }); busy = 0; go(172406); }); },
  172406(el) {
    const p = named(el, 'pin image'); el.after_ = () => { g.killTweensOf(p); g.fromTo(p, { y: -260, scaleX: 1, scaleY: 1.4, rotation: 0, opacity: 1 }, { y: 0, scaleY: 1, duration: 1.3, delay: .7, ease: 'bounce.out' }); }; const c = named(el, 'Sheet'); chips(['Home', 'Office', 'Other'].map(n => $$(c, '.n').find(k => k.dataset.n?.replace(', selected', '') === n)), { tick: true });
    tap(named(el, 'My location'), () => { g.fromTo(named(el, 'Map'), { scale: 1.3 }, { scale: 1, duration: 1.6 }); g.fromTo(p, { y: -120 }, { y: 0, duration: 1.1, ease: 'bounce.out' }); });
    let x0, y0, mx = 0, my = 0, on = false; const map = named(el, 'Map'); map.style.pointerEvents = 'auto'; map.style.touchAction = 'none'; map.addEventListener('pointerdown', e => { on = true; x0 = e.clientX - mx; y0 = e.clientY - my; g.to(p, { y: -24, duration: .3 }); }); el.addEventListener('pointermove', e => { if (!on) return; mx = Math.max(-60, Math.min(60, e.clientX - x0)); my = Math.max(-40, Math.min(40, e.clientY - y0)); g.to(starts(map, 'Streets'), { x: mx, y: my, duration: .4 }); }); el.addEventListener('pointerup', () => { if (on) { on = false; g.to(p, { y: 0, duration: .7, ease: 'bounce.out' }); } });
    tap(starts(el, 'Button: Save'), () => { toast('Address saved'); st.mode = 'delivery'; go('BACK'); });
  },
  [MENU](el) {
    $$(el, '[data-n^="Category:"]').forEach(c => tap(c, () => { nudge(c); cat(c.dataset.n); }));
    const page = $(el, '.page'), cards = kids(page).filter(k => named(k, 'Card shape')), drinks = cards.filter(c => C[c.dataset.n].kind !== 'bakery'), slots = drinks.map(c => [parseFloat(c.style.left), parseFloat(c.style.top)]), below = kids(page).filter(k => parseFloat(k.style.top) >= 1250 && k.dataset.n !== 'Light').map(k => [k, parseFloat(k.style.top)]), H = parseFloat(page.style.height);
    chips(['All, selected', 'Hot', 'Iced'].map(n => named(el, n)), { pick: n => { const show = drinks.filter(c => n === 'All' || C[c.dataset.n].kind === n.toLowerCase()), up = (3 - Math.ceil(show.length / 2)) * 294; drinks.forEach(c => { if (!show.includes(c)) g.to(c, { scale: 0, opacity: 0, rotation: 12, duration: .35, ease: 'back.in(1.6)', onComplete: () => { c.style.display = 'none'; el._re(); } }); }); show.forEach((c, i) => { const hid = c.style.display === 'none'; g.killTweensOf(c); c.style.display = ''; g.to(c, { left: slots[i][0], top: slots[i][1], duration: .8, delay: .12 + i * .04, ease: 'back.out(1.2)', overwrite: false }); g.to(c, { opacity: 1, scale: 1, rotation: 0, duration: .6, delay: hid ? .2 : 0, ease: 'back.out(1.6)', overwrite: false }); }); below.forEach(([k, y]) => g.to(k, { top: y - up, duration: .8, overwrite: false })); page.style.height = H - up + 'px'; wait(1.1, () => el._re()); } });
  },
  [SLEEK](el) {
    const t = $$(el, '[data-n^="Tab: "]'), un = named(el, 'Underline'), sc = $(el, '.scroll'), hs = $(el, '.hs'), ph = $(el, '.photo') || byId(el, 172278); un.style.left = t[0].style.left; un.style.top = parseFloat(un.style.top) + 16 + 'px'; hs.append(un); const w0 = parseFloat(t[0].style.width);
    const mark_ = i => { g.to(un, { x: parseFloat(t[i].style.left) - parseFloat(t[0].style.left), scaleX: parseFloat(t[i].style.width) / w0, transformOrigin: '0 50%', duration: .7, ease: 'elastic.out(1,.8)' }); };
    t.forEach((c, i) => tap(c, () => { if (i < 2) mark_(i); if (i === 0) glide(el, 300); else cat(c.dataset.n); })); let last = 0; sc.addEventListener('scroll', () => { if (ph && !calm) ph.style.translate = `0 ${sc.scrollTop * .35}px`; const i = sc.scrollTop > 760 ? 1 : 0; if (i !== last) { last = i; mark_(i); } }, { passive: true });
    const a = named(el, 'Add Tiramisu Latte'); if (a) tap(a, () => { put('Tiramisu Latte'); const b = box(a); burst(fx, b.x + b.w / 2, b.y, { n: 24, r: 140 }); nudge(a); wait(.6, () => go(BASKET)); });
  },
  [SEARCH](el) {
    const page = $(el, '.page'), f = named(el, 'Search field'), i = f._in, head = byId(el, 172072), rows = kids(page).filter(k => k.style.height === '112px'), tpl = part(SEARCH, 172073), foot = named(el, 'Ask Drip card'); rows.forEach(r => r.classList.add('hit'));
    i.type = 'search'; i.style.webkitAppearance = 'none'; i.addEventListener('input', () => {
      const q = i.value.trim().toLowerCase(), hit = !q ? [] : Object.values(C).filter(c => c.kind !== 'deal' && (c.name + ' ' + c.kind + ' ' + (c.kind === 'bakery' ? 'food' : 'coffee drink')).toLowerCase().includes(q)).slice(0, 6); $$(page, '.hit').forEach(r => { g.killTweensOf(r); r.remove(); });
      const unit = hit.every(h => h.kind === 'bakery') ? 'bake' : hit.some(h => h.kind === 'bakery') ? 'thing' : 'drink'; roll(head, !q ? 'What are you after?' : hit.length ? `${hit.length} ${unit}${hit.length > 1 ? 's' : ''} with ${i.value.trim()}` : `Nothing called ${i.value.trim().slice(0, 14)}`);
      hit.forEach((c, k) => { const n = JSON.parse(JSON.stringify(tpl)); n.n = c.name; n.b[1] = 182 + k * 128; pic(n.k[0], c.img); say(n.k[1], c.name); say(n.k[2], c.desc.slice(0, 34)); say(n.k[3], rs(c.price)); n.k[4].n = 'Add ' + c.name; foot.insertAdjacentHTML('beforebegin', R.node(n, 402, 874)); const e = foot.previousElementSibling; e.classList.add('hit'); enter(e, 1, k * .05); });
      const y = 182 + hit.length * 128 + 16; g.to(foot, { top: y, duration: .6 }); page.style.height = Math.max(874, y + 220) + 'px'; common(el);
    });
  },
  [PRODUCT](el) {
    const c = C[st.prod.key], p = st.prod; Object.assign(p, { temp: c.kind === 'hot' ? 'Hot' : 'Iced', big: false, sweet: 1, fl: [], q: 1 });
    const bar = named(el, 'Order bar'), cost = textIn(starts(bar, 'Button')), pop = named(el, 'pop image'), sum = () => { roll(cost, rs((c.price + (p.big ? 150 : 0) + p.fl.length * 100) * p.q)); };
    if (c.kind === 'hot') M.steam(pop);
    const hi = named(el, 'Hot or iced'), T = $$(hi, '.t'); slider(hi, named(hi, 'Selected'), [{ n: 'Hot', x: 0, w: 187, x0: 4, t: [T[0]] }, { n: 'Iced', x: 187, w: 187, x0: 190, t: [T[1]] }], n => { p.temp = n; g.fromTo(pop, { rotation: 0 }, { keyframes: [{ rotation: n === 'Hot' ? -9 : 9, duration: .16 }, { rotation: 0, duration: 1, ease: 'elastic.out(1.2,.35)' }] }); if (n === 'Hot') M.steam(pop); else $(pop, '.steam')?.remove(); burst(el, 201, 300 - $(el, '.scroll').scrollTop, { n: 16, r: 190, star: n === 'Iced', colors: n === 'Iced' ? ['#e9f7ff', '#bfe3f5', '#ffffff'] : ['#d6a068', '#865228', '#ffe9cf'] }); }, p.temp === 'Hot' ? 0 : 1);
    options([starts(el, 'Regular'), named(el, 'Large')], starts(el, 'Regular'), e => { p.big = e.dataset.n === 'Large'; g.to(pop, { scale: p.big ? 1.08 : 1, duration: 1, ease: 'elastic.out(1.1,.45)' }); if (pop._cup) window.Cup.plop(pop._cup, { big: 1.4 }); sum(); });
    const h = named(el, 'Handle'), lv = named(el, 'Level'), lab = byId(el, 172009), stops = [22, 137, 256, 375], names = ['No sugar', 'Less sweet', 'Normal', 'Extra sweet'], y = h.style.top; let drag = false, x = 145;
    const place = (v, d) => { x = v; g.to(h, { left: v - 16, duration: d, ease: d ? 'elastic.out(1,.6)' : 'none', overwrite: false }); g.to(lv, { width: Math.max(8, v - 22), duration: d, ease: d ? 'elastic.out(1,.7)' : 'none' }); }; place(145, 0);
    const near_ = v => stops.reduce((b, s, i) => Math.abs(s + 8 - v) < Math.abs(stops[b] + 8 - v) ? i : b, 0), hit = document.createElement('div'); hit.className = 'n'; hit.style.cssText = `left:0;top:${parseFloat(y) - 12}px;width:402px;height:76px;touch-action:none;cursor:grab`; h.before(hit); h.style.pointerEvents = 'none'; const at = e => Math.max(30, Math.min(383, (e.clientX - phone.getBoundingClientRect().left) / S));
    const set = v => { const i = near_(v); if (i !== p.sweet) { p.sweet = i; roll(lab, names[i]); burst(h.parentNode, stops[i] + 8, parseFloat(y) + 16, { n: 7, r: 50 }); } return i; };
    hit.addEventListener('pointerdown', e => { drag = true; hit.setPointerCapture(e.pointerId); g.to(h, { scale: 1.35, duration: .3 }); place(at(e), .3); set(at(e)); }); hit.addEventListener('pointermove', e => { if (drag) { place(at(e), 0); set(at(e)); } }); const end = () => { if (!drag) return; drag = false; g.to(h, { scale: 1, duration: .5 }); place(stops[set(x)] + 8, .8); }; hit.addEventListener('pointerup', end); hit.addEventListener('pointercancel', end);
    chips(['Caramel', 'Hazelnut', 'Cinnamon', 'French vanilla', 'Irish', 'Butterscotch', 'Gingerbread'].map(n => named(el, n)), { multi: true, pick: (n, on, all) => { p.fl = all; sum(); if (on) g.fromTo(pop, { rotation: 0 }, { keyframes: [{ rotation: 5, duration: .12 }, { rotation: 0, duration: .8, ease: 'elastic.out(1.2,.4)' }] }); } });
    const q = named(bar, 'Quantity 1'), qt = $(q, '.t'); stepper(q, d => { p.q = Math.max(1, Math.min(12, p.q + d)); roll(qt, String(p.q)); sum(); });
    const ht = starts(el, 'Saved'); let loved = true; tap(ht, () => { loved = !loved; const ps = $$(ht, 'path'); ps.forEach(a => { if (a.classList.contains('pf')) a.style.opacity = loved ? 1 : 0; }); g.fromTo(ht, { scale: .5 }, { scale: 1, duration: 1, ease: 'elastic.out(1.3,.35)' }); if (loved) { const b = box(ht); burst(fx, b.x + 24, b.y + 24, { n: 16, r: 90 }); } toast(loved ? 'Saved to favourites' : 'Removed from favourites', { t: 1.5 }); });
    const bt = starts(bar, 'Button'); tap(bt, () => { put(p.key, { q: p.q, price: c.price + (p.big ? 150 : 0) + p.fl.length * 100, note: [p.temp, p.big ? 'large' : 'regular', names[p.sweet].toLowerCase(), ...p.fl.map(f => f.toLowerCase())].join(', ').slice(0, 34) }); const s = $(el, '.scroll'); if (s.scrollTop > 200) glide(el, 0, .4); wait(s.scrollTop > 200 ? .42 : 0, () => fly(pop, { x: 265, y: VH - 70 }, () => go(BASKET))); });
    if (st.prod.key !== 'Spanish Latte') delete el._x;
  },
  171820(el) { $$(el, '[data-n^="Prompt: "]').forEach(p => { const n = p.dataset.n.slice(8); delete p.dataset.go; tap(p, () => { orbPop($(el, '.page'), 201, 220); ask(n); }); }); el.after_ = () => later(el, .9, () => orbPop($(el, '.page'), 201, 220)); poke(el); },
  171750(el) {
    st.ask = { text: 'Something cold, not too sweet, under Rs. 1,000', heard: ['Cold', 'Not too sweet', 'Under Rs. 1,000'] }; const t = byId(el, 171778); t._role = 'hold'; el.after_ = () => { if (calm) { g.set(t, { opacity: 1 }); return; } g.set(t, { opacity: 1 }); g.fromTo(M.split(t), { opacity: .0, y: 16, filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: .5, stagger: .34, delay: .9 }); later(el, 5.6, () => go(171695)); };
    $$(el, '[data-n="Wave bar"]').forEach((b, i) => { b.style.animationDelay = `${-i * .137 % .9}s`; b.style.animationDuration = `${.7 + (i * 37 % 10) / 18}s`; });
  },
  171695(el) { $$(el, '[data-n^="Heard: "]').forEach(h => tap(h, () => { const n = h.dataset.n.slice(7); st.ask.heard = st.ask.heard.filter(x => x !== n); g.to(h, { scale: 0, opacity: 0, rotation: 20, duration: .35, ease: 'back.in(2)', onComplete: () => { h.style.visibility = 'hidden'; } }); })); $$(el, '[data-n^="Loading "]').forEach((l, i) => { l.style.animationDelay = i * .12 + 's'; }); el.after_ = () => later(el, 4.2, () => go(171635)); },
  171635(el) { const t = named(el, 'Top suggestion'), hot = st.ask.heard.includes('Hot'); tap(named(t, 'Add'), () => addItem(hot ? 'Flat White' : 'Iced Latte', named(t, 'Add'), { im: $(t, '.im') })); $$(el, '[data-n^="Refine: "]').forEach(c => tap(c, () => { const n = c.dataset.n.slice(8); nudge(c); if (n === 'Add food') return go(171496); st.ask.text = n; wait(.25, () => { st.ask.heard = [...st.ask.heard.filter(h => h !== n), n].slice(-4); go(171695); }); })); },
  171571(el) { $$(el, '[data-n^="Reply: "]').forEach(c => tap(c, () => { const n = c.dataset.n.slice(7), im = named(el, 'iced image'); nudge(c); g.fromTo(im, { rotation: 0, y: 0 }, { keyframes: [{ y: -30, rotation: -12, duration: .2 }, { y: 0, rotation: 0, duration: 1, ease: 'elastic.out(1.2,.4)' }] }); toast(`${n}: done`, { t: 1.6 }); if (/hot/.test(n)) M.steam(im); })); },
  171496(el) { const r = named(el, 'Reply: Remove croissant'), card = named(el, 'Order so far'), c = named(card, 'Butter Croissant'), sum = byId(el, 171562); tap(r, () => { if (c._gone) return; c._gone = 1; st.askOne = true; g.to(c, { x: 380, opacity: 0, rotation: 8, duration: .5, ease: 'power2.in' }); ['Pickup', 'Drip wallet'].forEach((n, i) => g.to(named(card, n), { top: 84 + i * 72, duration: .6, delay: .35 })); g.to(card, { height: 238, duration: .6, delay: .35 }); roll(sum, 'Rs. 949'); g.to(r, { scale: 0, opacity: 0, duration: .3 }); }); tap(named(el, 'Reply: Add another'), () => { toast('Say or type what to add', { t: 1.8 }); named(el, 'Ask input')._in.focus(); }); tap(named(card, 'Drip wallet'), () => undesigned('Changing payment here')); const pk = named(card, 'Pickup'); delete pk.dataset.go; tap(pk, () => openSheet(172778)); },
  171378(el) { celebrate(el, 201, 195, true); steps(named(el, 'Status')); named(el, 'Save as a shortcut') && tap(named(el, 'Save as a shortcut'), () => { nudge(named(el, 'Save as a shortcut')); toast('Saved. Just say “my morning order”'); }); },
  171441(el) { const b = named(el, 'Button: Place order'); tap(b, () => { st.wallet = Math.max(0, st.wallet - (st.askOne ? 1044 : 1704)); go(171378); }); },
  171299(el) { const b = starts(el, 'Button: Add all'); tap(b, () => { put('Cappuccino', { q: 2, note: 'For Sara and Ali' }); put('Iced Latte', { q: 2, note: 'For Hamza and Zoya' }); put('Americano', { note: 'For Omar' }); const rows = kids(named(el, 'Group order')).filter(k => k.classList.contains('n')); rows.forEach((r, i) => { const im = $(r, '.im'); if (im) wait(i * .09, () => fly(im, { x: 201, y: VH - 160 })); }); wait(calm ? .1 : 1.3, () => go(BASKET)); }); },
  171239(el) { tap(named(el, 'Reply: Tell me when it is back'), () => { nudge(named(el, 'Reply: Tell me when it is back')); toast('We will tell you when it is back', { img: 'c53d8950' }); }); const m = named(el, 'Reply: See all matcha'); delete m.dataset.go; tap(m, () => cat('Matcha')); },
  171115(el) {
    const card = named(el, 'Remembered'), rows = () => kids(card).filter(k => k.offsetHeight === 72 && !k._gone), out = r => { r._gone = 1; g.to(r, { x: 360, opacity: 0, rotation: 6, duration: .45, ease: 'power2.in', onComplete: () => { r.style.display = 'none'; } }); const l = rows(); l.forEach((o, i) => g.to(o, { top: 8 + i * 72, duration: .6, delay: .3 })); g.to(card, { height: Math.max(l.length, .01) * 72 + (l.length ? 16 : 0), opacity: l.length ? 1 : 0, duration: .6, delay: .3 }); };
    $$(el, '[data-n^="Forget: "]').forEach(f => tap(f, () => out(f.parentElement))); tap(named(el, 'Button: Forget everything'), () => { rows().forEach((r, i) => wait(i * .08, () => out(r))); toast('Forgotten'); }); toggle(starts(el, 'Switch'));
  },
  [BASKET](el) {
    const btot = byId(el, 171084); st.basket.forEach((l, i) => { const r = named(el, 'Line ' + i), q = starts(r, 'Quantity'), t = $(q, '.t'), price = kids(r).filter(k => k.classList.contains('t'))[2]; stepper(q, d => { l.q += d; if (l.q < 1) { st.basket.splice(st.basket.indexOf(l), 1); g.to(r, { x: -420, rotation: -10, opacity: 0, duration: .45, ease: 'power2.in', onComplete: () => refresh() }); return; } if (l.q === 2 && d > 0 || l.q === 1) { wait(.3, () => refresh()); } roll(t, String(l.q)); roll(price, rs(l.price * l.q)); roll(btot, rs(subtotal())); const im = $(r, '.im'); g.fromTo(im, { scale: 1, y: 0 }, { keyframes: [{ scale: 1.14, y: -12, duration: .14 }, { scale: 1, y: 0, duration: .7, ease: 'bounce.out' }] }); }); const ed = named(r, 'icon/edit'); if (l.kind === 'bakery' || l.kind === 'deal') ed.style.display = 'none'; else tap(ed, () => openProduct(l.name, $(r, '.im'))); });
    $$(el, '[data-n^="Add "]').forEach(c => { const n = c.dataset.n.slice(4) === 'Almond' ? 'Almond Croissant' : c.dataset.n.slice(4); if (!C[n]) return; tap(c, () => { const s = $(el, '.scroll'); put(n); fly($(c, '.im'), { x: 70, y: Math.min(VH - 180, 214 + st.basket.length * 142 - s.scrollTop - 100) }, () => refresh(n)); }); });
    tap(named(el, 'Pickup from'), () => openSheet(st.mode === 'delivery' ? 172475 : 172778)); $$(el, '[data-go="172778N"]').forEach(t => { delete t.dataset.go; t.style.pointerEvents = 'none'; });
  },
  [EMPTY](el) { const s = named(el, 'spill image'); el.after_ = () => { if (!calm) g.fromTo(s, { rotation: 0 }, { keyframes: [{ rotation: -7, duration: .3 }, { rotation: 6, duration: .4 }, { rotation: 0, duration: 1.4, ease: 'elastic.out(1,.3)' }], repeat: -1, repeatDelay: 2.4, delay: 2 }); }; tap(starts(el, 'Button: Add my usual'), () => { put('Spanish Latte'); burst(fx, 201, VH * .4, { n: 26, r: 190 }); wait(.35, () => go(BASKET, { keep: true })); }); },
  170859(el) { checkout(el); }, 170776(el) { checkout(el); }, 170688(el) { checkout(el); },
  170583(el) {
    const f = named(el, 'Enter a code field'), use = t => { st.code = true; const e = byId(el, 170669), b = box(e); burst(fx, b.x + b.w / 2, b.y + b.h / 2, { n: 26, r: 170, star: true }); wait(.45, () => closeSheet(() => { if (CHECKOUT[st.mode] === cur.id_) refresh(); })); };
    f._enter = v => { if (/^drip250$/i.test(v.trim())) use(); else { g.fromTo(f, { x: 0 }, { keyframes: { x: [0, -10, 9, -6, 4, 0] }, duration: .45 }); toast(v.trim() ? 'That code did not work' : 'Type a code first'); } }; tap(named(el, 'Button: Apply'), () => f._enter(f._in.value)); const u = byId(el, 170669); delete u.dataset.go; tap(u, use); tap(byId(el, 170676), () => { nudge(byId(el, 170676)); toast(st.cups >= 10 ? 'Your free cup is ready' : `${10 - st.cups} more cups to go`); }); const d = named(el, 'Button: Done'); delete d.dataset.go; tap(d, () => closeSheet(() => { if (CHECKOUT[st.mode] === cur.id_) refresh(); }));
  },
  170550(el) { celebrate(el, 201, parseFloat(named(el, 'Flower').style.top) + 98); },
  170481(el) { steps(named(el, 'Status')); tap(byId(el, 170531), () => undesigned('Cancelling')); tap(named(el, 'Counter code'), () => go(170030)); },
  170398(el) {
    steps(named(el, 'Sheet')); const path = $(byId(el, 170422), 'path'), bike = [named(byId(el, 170402).parentNode, 'scooter image')], map = named(el, 'Map'), fl = byId(el, 170424), sc = byId(el, 170425); const L = path.getTotalLength(), ox = 110, oy = 208, cx = 190, cy = 329; let best = 0, bd = 1e9; for (let i = 0; i <= 200; i++) { const q = path.getPointAtLength(L * i / 200), d = Math.hypot(q.x + ox - cx, q.y + oy - cy); if (d < bd) { bd = d; best = i / 200; } }
    const ghost = path.cloneNode(); ghost.setAttribute('stroke-opacity', .28); path.before(ghost); const o = { p: 0 }, put_ = () => { const q = path.getPointAtLength(L * o.p), q2 = path.getPointAtLength(Math.min(L, L * o.p + 2)); g.set([fl, sc], { x: q.x + ox - cx, y: q.y + oy - cy }); path.style.strokeDasharray = `${L * o.p} ${L}`; if (Math.abs(q2.x - q.x) > .3) sc.firstElementChild.style.transform = q2.x < q.x ? 'scaleX(-1)' : ''; };
    sc._role = fl._role = 'hold'; el.after_ = () => { if (calm) { o.p = best; put_(); return; } put_(); g.to(o, { p: best, duration: 3.4, delay: .9, ease: 'power2.inOut', onUpdate: put_ }); g.to(o, { p: Math.min(.94, best + .3), duration: 60, delay: 4.6, ease: 'none', onUpdate: put_, overwrite: false }); };
  },
  [ORDERS](el) { steps(named(el, 'Order in progress')); $$(el, '[data-n="Button: Order again"]').forEach((b, i) => tap(b, () => { if (i) { put('Cappuccino', { q: 2 }); put('Cookies'); } else { put('Spanish Latte'); put('Brownie'); } fly($(b.parentElement, '.im'), { x: 201, y: VH - 120 }, () => go(BASKET)); })); const d = $$(el, '[data-n="Button: Details"]')[1]; if (d) tap(d, () => undesigned('Order 1181')); },
  170264(el) { tap(starts(el, 'Button: Order again'), () => { put('Spanish Latte'); put('Brownie'); go(BASKET); }); },
  170213(el) {
    const s = $$(el, '.page>[data-n="Drip asterisk"]'), on = $(s[0], '.v').innerHTML, off = $(s[4], '.v').innerHTML, words = ['Not good', 'Could be better', 'It was fine', 'Really good', 'Loved it'], w = byId(el, 170243), im = named(el, 'iced image');
    s.forEach((e, i) => tap(e, () => { s.forEach((x, j) => { $(x, '.v').innerHTML = j <= i ? on : off; if (j <= i) g.fromTo(x, { scale: .4, rotation: -140 }, { scale: 1, rotation: 0, duration: .9, delay: j * .06, ease: 'elastic.out(1.1,.5)' }); }); roll(w, words[i]); g.fromTo(im, { y: 0, rotation: 0 }, { keyframes: i > 2 ? [{ y: -40, rotation: 14, duration: .25 }, { y: 0, rotation: 0, duration: .9, ease: 'bounce.out' }] : [{ rotation: -16, duration: .4 }, { rotation: 0, duration: 1.2, ease: 'elastic.out(1,.3)' }] }); if (i > 2) burst($(el, '.page'), parseFloat(e.style.left) + 27, parseFloat(e.style.top) + 27, { n: 18, star: true, r: 150 }); }));
    chips(['Taste, selected', 'Temperature', 'Ready on time, selected', 'Friendly team', 'Packaging'].map(n => named(el, n)), { multi: true, tick: true }); tap(starts(el, 'Button: Send'), () => { burst(fx, 201, VH * .5, { n: 34, star: true, r: 240 }); wait(.5, () => { go(ORDERS); wait(.5, () => toast('Thank you. The branch can see it now')); }); });
  },
  [REWARDS](el) {
    const cup = named(el, 'Filling cup'), cof = named(cup, 'Coffee'), d = $(named(cup, 'Cup'), 'path').getAttribute('d'), clip = document.createElement('div'); clip.className = 'clip'; clip.style.clipPath = `path('${d}')`; cof.before(clip); clip.append(cof); cof.style.top = parseFloat(cof.style.top) - (st.cups - 7) * 19 + 'px'; const extra = document.createElement('i'); extra.style.cssText = 'position:absolute;left:0;right:0;top:96%;height:200px;background:#4e2a12'; cof.append(extra); M.wave(cof, 'y', 4, 30);
    const s = $$(el, '.page>[data-n="Drip asterisk"]'), on = $(s[0], '.v').innerHTML, off = $(s[9], '.v').innerHTML; s.forEach((x, i) => { $(x, '.v').innerHTML = i < st.cups ? on : off; });
    el.after_ = () => { if (calm) return; const lid = named(cup, 'Lid'); g.fromTo(cof, { y: 170 }, { y: 0, duration: 2.6, delay: .5, ease: 'elastic.out(1,.6)' }); g.fromTo(lid, { y: -90, rotation: -24, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: 1, delay: 1.7, ease: 'bounce.out' }); count(byId(el, 170112), st.cups, { t: .5, dur: 1.8, fmt: v => `${v} of 10` }); const sp = $(cup, '[data-n="Drip asterisk"]'); g.fromTo(sp, { rotation: 0 }, { rotation: 360, duration: 14, ease: 'none', repeat: -1, delay: 2 }); };
    tap(cup, () => { g.fromTo(cup, { rotation: 0 }, { keyframes: [{ rotation: -8, duration: .14 }, { rotation: 0, duration: 1.2, ease: 'elastic.out(1.3,.3)' }] }); g.fromTo(cof, { y: -24 }, { y: 0, duration: 1.6, ease: 'elastic.out(1.2,.3)' }); burst($(el, '.page'), 109, 130, { n: 20, r: 120 }); });
  },
  170030(el) { const card = named(el, 'Code card'), b = $$(card, '[data-n="Bar"]'); el.after_ = () => { if (calm) return; g.fromTo(b, { scaleY: 0 }, { scaleY: 1, duration: .8, delay: .6, stagger: .022, ease: 'back.out(2)' }); const s = document.createElement('i'); s.className = 'scan'; s.style.top = '86px'; card.append(s); g.fromTo(s, { y: 0, opacity: 0 }, { y: 84, opacity: 1, duration: 1.5, delay: 1.5, repeat: -1, yoyo: true, ease: 'sine.inOut' }); }; M.tilt(card, .6); },
  169889(el) { const n = byId(el, 169910); el.after_ = () => count(n, st.wallet, { from: st.was ?? 0, t: .4, dur: 1.8, fmt: rs }); st.was = undefined; },
  169829(el) {
    const A = [1000, 2000, 5000, 8000], els = A.map(a => $$(el, '.page>.n').find(k => k.dataset.n?.replace(', selected', '') === rs(a))), big = byId(el, 169847), sub = byId(el, 169848), b = starts(el, 'Button: Add'), set = v => { const from = st.top; st.top = v; count(big, v, { from, dur: .9, fmt: rs }); roll(sub, 'Your balance will be ' + rs(st.wallet + v)); roll(textIn(b), 'Add ' + rs(v)); }; st.top = 2000; txt(big, rs(2000)); txt(sub, 'Your balance will be ' + rs(st.wallet + 2000));
    options(els, els[1], e => set(A[els.indexOf(e)])); const f = starts(el, 'Or type'), inp = $(el, '[data-n="Or type an amount field"]')._in; inp.addEventListener('input', () => { const v = Math.max(0, Math.min(9999, +inp.value.replace(/\D/g, ''))); inp.value = v || ''; if (v) set(v); }); radios(kids(named(el, 'Pay with'))); tap(b, () => { st.was = st.wallet; st.wallet += st.top; burst(fx, 201, 200, { n: 30, star: true, r: 200 }); wait(.4, () => go(169889, { back: true })); });
  },
  169721(el) {
    const card = starts(el, 'Gift card'), ds = [1, 2, 3, 4].map(i => starts(el, 'Design ' + i)), im = $(card, '[data-n="splash image"] img'), shade = named(card, 'Shade'), tint = document.createElement('div'); tint.style.cssText = 'position:absolute;inset:0;transition:background .3s;border-radius:inherit'; shade.before(tint); const wear = i => { tint.style.background = named(ds[i], 'Tint')?.style.background || 'none'; im.style.objectPosition = `50% ${[50, 80, 20, 62][i]}%`; }; wear(st.gift.design); if (st.gift.design) trade(ds[0], ds[st.gift.design]);
    options(ds, ds[st.gift.design], e => { st.gift.design = ds.indexOf(e); g.fromTo(card, { rotationY: 0 }, { rotationY: 360, duration: 1.2, ease: 'back.out(1.1)', transformPerspective: 900, onComplete: () => g.set(card, { rotationY: 0 }) }); wait(.18, () => wear(st.gift.design)); });
    const A = { 'Rs. 1,000': 1000, 'Rs. 2,500': 2500, 'Rs. 5,000': 5000 }, face = $$(card, '.t').pop(), els = ['Rs. 1,000', 'Rs. 2,500', 'Rs. 5,000', 'Other'].map(n => $$(el, '.page>.n').find(k => k.dataset.n?.replace(', selected', '') === n)); els.slice(0, 3).forEach(e => txt($(e, '.t'), e.dataset.n.replace(', selected', ''))); chips(els, { sel: e => (A[e.dataset.n.replace(', selected', '')] || 0) === st.gift.amt || (e.dataset.n === 'Other' && !Object.values(A).includes(st.gift.amt)), pick: n => { const from = st.gift.amt, v = A[n] || 3000; st.gift.amt = v; count(face, v, { from, dur: .9, fmt: rs }); const gi = named(card, 'gift image'); g.fromTo(gi, { y: 0, rotation: 0 }, { keyframes: [{ y: -34, rotation: -16, duration: .2 }, { y: 0, rotation: 0, duration: .8, ease: 'bounce.out' }] }); } });
    const f = named(el, 'Message field'), c = textIn(f, 1) || $$(f, '.t').find(t => /of 120/.test(t.textContent)), inp = f._in; inp.maxLength = 120; inp.addEventListener('input', () => txt(c, `${inp.value.length} of 120`));
  },
  169677(el) { who(el, false); }, 169619(el) { who(el, true); },
  169554(el) { radios(kids($$(el, '[data-n="Pay with"]').pop())); const card = starts(el, 'Gift card'), t = named(el, 'To'); tap(starts(t, 'To '), () => go('BACK')); tap(starts(el, 'Button: Pay'), () => { st.wallet = Math.max(0, st.wallet - st.gift.amt - (st.gift.printed ? 100 : 0)); g.to(card, { y: -420, rotationY: 540, scale: .4, duration: .9, ease: 'power2.in' }); wait(calm ? 0 : .55, () => go(169530)); }); },
  169530(el) { celebrate(el, 201, parseFloat(named(el, 'Flower').style.top) + 105); },
  169496(el) { const f = named(el, 'Card number field'), c = byId(el, 169521), i = f._in, im = named(el, 'pcard image'); i.inputMode = 'numeric'; i.addEventListener('input', () => { const d = i.value.replace(/\D/g, '').slice(0, 19); i.value = d.replace(/(.{4})/g, '$1 ').trim(); txt(c, `${d.length} of 19 digits`); g.fromTo(im, { rotation: -6 }, { rotation: 0, duration: .6, ease: 'elastic.out(1,.4)' }); }); tap(starts(el, 'Button: Add to wallet'), () => { if (i.value.replace(/\D/g, '').length < 19) { g.fromTo(f, { x: 0 }, { keyframes: { x: [0, -12, 10, -7, 4, 0] }, duration: .5 }); toast('The card number has 19 digits'); return; } st.was = st.wallet; st.wallet += 5000; g.to(im, { y: 260, scale: .2, rotation: 200, opacity: 0, duration: .6, ease: 'power2.in' }); wait(.5, () => go(169889)); }); },
  169385(el) { toggle(starts(el, 'Switch'), on => toast(on ? 'Order updates are on' : 'Order updates are off', { t: 1.6 })); const a = named(el, 'Avatar'); tap(a, () => { g.fromTo(named(a, 'Flower'), { rotation: 0 }, { rotation: 216, duration: 1.4, ease: 'elastic.out(1,.5)' }); }); },
  169342(el) { const f = named(el, 'Name field'); f._in.value = st.name; f._in.addEventListener('input', () => { const p = f._in.value.trim().split(/\s+/).map(w => w[0] || '').slice(0, 2).join('').toUpperCase(); txt($(named(el, 'Avatar'), '.t'), p); }); tap(starts(el, 'Button: Save'), () => { st.name = f._in.value.trim() || st.name; go('BACK'); wait(.6, () => toast('Details saved', { t: 1.6 })); }); },
  169286(el) { const a = [starts(named(el, 'Home'), 'Used by'), starts(named(el, 'Office'), 'Use by')]; let on = 0; a.forEach((e, i) => tap(e, () => { if (i === on) return; trade(a[on], e); txt($(a[on], '.t'), 'Use by default'); txt($(e, '.t'), 'Used by default'); const w = e.style.width; e.style.width = a[on].style.width; a[on].style.width = w; on = i; g.fromTo(e, { scale: .7 }, { scale: 1, duration: .9, ease: 'elastic.out(1.2,.4)' }); })); },
  169237(el) { for (const n of ['Privacy', 'Refunds and cancelling']) tap(named(el, n), () => go(169186)); },
  169186(el) { const n = ['Areas, selected', 'Times', 'Wrong order', 'Cancel'], card = ['Where we deliver', 'How long it takes', 'If something is wrong', 'Picking up']; chips(n.map(x => named(el, x)), { pick: x => { const i = n.findIndex(k => k.startsWith(x)), c = named(el, card[i]); glide(el, Math.max(0, parseFloat(c.style.top) - 260), .6); g.fromTo(c, { scale: 1 }, { keyframes: [{ scale: 1.05, duration: .2 }, { scale: 1, duration: .9, ease: 'elastic.out(1.2,.4)' }] }); } }); },
  169136(el) { chips(['I order elsewhere', 'Too many messages', 'App problems', 'New number', 'Other'].map(n => named(el, n)), { multi: true }); },
};

/* ---------- pieces shared by the entries above ---------- */
function stepper(q, f) { const w = q.offsetWidth || parseFloat(q.style.width); [[-1, 0], [1, 1]].forEach(([d, s]) => { const h = document.createElement('div'); h.className = 'n'; h.dataset.n = d < 0 ? 'Fewer' : 'More'; h.style.cssText = `top:0;height:100%;width:${w / 2}px;left:${s * w / 2}px`; q.append(h); tap(h, () => { const ic = kids(q).filter(k => /^icon/.test(k.dataset.n || '')).sort((a, b) => parseFloat(a.style.left) - parseFloat(b.style.left))[s]; g.fromTo(ic, { scale: .4, rotation: d * 90 }, { scale: 1, rotation: 0, duration: .6, ease: 'back.out(3)' }); f(d); }); }); }
function branches(host, btn) {
  const names = ['DHA Phase 4', 'DHA Phase 7', 'Gulberg', 'Adda Plot', 'Askari 11'], els = names.map(n => kids(host).find(k => k.dataset.n?.replace(', selected', '') === n)); let pick = st.branch;
  chips(els, { tick: true, sel: e => e.dataset.n.replace(', selected', '') === st.branch, pick: n => { st.branch = n; roll(textIn(btn), 'Order from ' + n); } }); host._els = els; // the widths follow the tick, so lay the row out once
  const rows = {}; els.forEach(e => (rows[e.style.top] ||= []).push(e)); Object.values(rows).forEach(r => { let x = r[0]._l = parseFloat(r[0].style.left); r.forEach(e => { g.set(e, { left: x }); x += e._w1 + 8; }); });
}
function near(el) { const h = named(el, 'Branches') || named(el, 'Sheet'); toast('Nearest branch: DHA Phase 4', { img: '3645688a', t: 1.8 }); const a = h._els?.[0]; if (a && !a._on) a._tap(); else if (a) nudge(a); }
function modes(el) {
  const now = kids(named(el, 'Sheet')).find(k => /^(Pickup|Delivery|Dine in|Car hop), selected$/.test(k.dataset.n || '')); let sel = now;
  const other = { 'Pickup': 172778, 'Delivery': 172475, 'Car hop': 172636 };
  kids(named(el, 'Sheet')).filter(k => /^(Pickup|Delivery|Dine in|Car hop)(, selected)?$/.test(k.dataset.n || '')).forEach(k => { const n = k.dataset.n.replace(', selected', ''); delete k.dataset.go; tap(k, () => { if (n === 'Dine in' || (n === 'Pickup' && el.id_ === 172778)) { if (el.id_ !== 172778) { openSheet(172778); wait(.4, () => { const d = sheet && kids(named(sheet, 'Sheet')).find(x => x.dataset.n === 'Dine in'); d?._tap(); }); return; } if (k !== sel) { trade(sel, k); sel = k; } el._mode = n === 'Dine in' ? 'dine' : 'pickup'; roll(byId(el, 172909), n === 'Dine in' ? 'Dine in at' : 'Pickup from'); pop_(k); return; } if (other[n] !== el.id_) openSheet(other[n]); else pop_(k); }); });
  const pop_ = k => { g.fromTo($(k, '.v'), { rotation: -72, scale: .7 }, { rotation: 0, scale: 1, duration: 1, ease: 'elastic.out(1,.5)' }); g.fromTo($(k, '.im'), { y: -22 }, { y: 0, duration: .8, ease: 'bounce.out' }); };
}
function settle(mode) { const was = st.mode; st.mode = mode; if (was !== mode) st.code = null; closeSheet(() => { const c = cur.id_; if ([170859, 170776, 170688].includes(c)) { ensureCode(); if (CHECKOUT[mode] !== c) go(CHECKOUT[mode], { keep: true, force: true, kind: 'melt' }); else refresh(); } else if (c === HOME || c === BASKET || isAsk(c)) refresh(); else go(HOME); }); }
const ensureCode = () => { if (st.code === null) st.code = st.mode === 'pickup' || st.mode === 'car'; };
function checkout(el) {
  const w = named(el, 'Where'), row = kids(w)[0]; if (row) { delete row.dataset.go; tap(row, () => openSheet({ delivery: 172475, car: 172636 }[st.mode] || 172778)); }
  chips([starts(w, 'When it is ready'), named(w, 'Pick a time')], { tick: true, pick: n => { if (n === 'Pick a time') undesigned('The time picker'); } });
  radios(kids(named(el, 'Payment')), n => { st.pay = /wallet/.test(n) ? 'wallet' : /card/.test(n) ? 'card' : 'cash'; }); st.pay = 'wallet';
  const o = named(el, 'Offers'), rm = $$(o, '.t').find(t => t.textContent === 'Remove'); if (rm) { rm.style.pointerEvents = 'auto'; tap(rm, () => { st.code = false; g.to(o, { x: 60, opacity: 0, duration: .3, ease: 'power2.in', onComplete: () => refresh() }); }); }
  const bt = starts(named(el, 'Order bar'), 'Button'); delete bt.dataset.go; tap(bt, () => { const t = total(); if (st.pay === 'wallet' && t > st.wallet) return toast('Your wallet is short. Add money or pay by card', { img: '1239062d' }); if (st.pay === 'wallet') st.wallet -= t; st.order = { total: t, latte: st.basket.some(b => /Latte/.test(b.name)) }; st.cups = Math.min(10, st.cups + 1); const m = st.mode; st.basket = []; st.code = null; go(m === 'delivery' ? 170398 : 170550); });
}
function pad(el, live) {
  const D = [1, 2, 3, 4, 5, 6].map(i => named(el, 'Digit ' + i)), tpl = $(D[0], '.t').outerHTML, ring = D.map((d, i) => $(d, '.gs').style.boxShadow), hi = 'inset 0 0 0 1.5px #ffe9cf', lo = 'inset 0 0 0 1px #ffffff4d', show = (now) => { D.forEach((d, i) => { const c = st.otp[i] || '', t = $(d, '.t'); if ((t?.textContent || '') !== c) { t?.remove(); if (c) { d.insertAdjacentHTML('beforeend', tpl); const n = $(d, '.t'); $(n, 'span').textContent = c; if (!now) g.fromTo(n, { y: 34, scale: .3, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .6, ease: 'back.out(2.4)' }); } } if (live) $(d, '.gs').style.boxShadow = i === st.otp.length ? hi : lo; }); };
  if (live) show(true);
  $$(el, '[data-n^="Key "]').forEach(k => { delete k.dataset.go; const c = k.dataset.n.slice(4); tap(k, () => { g.fromTo(k, { backgroundColor: '#ffe9cf66' }, { backgroundColor: '#ffe9cf00', duration: .6, onComplete: () => { k.style.backgroundColor = ''; } }); if (!live) { st.otp = c === '<' ? '48291' : c; go(173309, { keep: true }); return; } if (c === '<') { st.otp = st.otp.slice(0, -1); show(); return; } if (st.otp.length >= 6) return; st.otp += c; show(); if (st.otp.length === 6) { g.fromTo(D, { y: 0 }, { keyframes: [{ y: -12, duration: .14 }, { y: 0, duration: .5, ease: 'bounce.out' }], stagger: .05, delay: .1 }); wait(.75, () => { if (cur === el) go(st.otp === '482913' ? 173249 : 173202, { keep: true }); }); } }); });
  const back = starts(el, 'Button: Send a new'); if (back) { delete back.dataset.go; tap(back, () => { st.otp = ''; go(173309, { keep: true }); }); } const ch = $$(el, '.t').find(t => t.textContent === 'Change'); tap(ch, () => go(173364, { back: true })); const to = $$(el, '.t').find(t => /^Sent to/.test(t.textContent)); if (st.phone) txt(to, 'Sent to +92 ' + st.phone);
}
function wheels(p) {
  $$(p, '.t').forEach(t => t.remove()); const Mo = 'January February March April May June July August September October November December'.split(' '), cols = [[Array.from({ length: 31 }, (_, i) => i + 1), 22, 20, 92], [Mo, 7, 122, 118], [Array.from({ length: 77 }, (_, i) => 1940 + i), 60, 252, 104]];
  cols.forEach(([v, at, x, w], c) => { const d = document.createElement('div'); d.className = 'wheel'; d.style.cssText = `left:${x}px;width:${w}px`; d.innerHTML = v.map(i => `<b>${i}</b>`).join(''); p.append(d); const b = [...d.children], lay = () => { const m = d.scrollTop; b.forEach((e, i) => { const k = (i * 36 - m) / 36, a = Math.abs(k); if (a > 4) return; e.style.transform = `perspective(300px) rotateX(${(-k * 22).toFixed(1)}deg) scale(${(1 - Math.min(a, 3) * .06).toFixed(3)})`; e.style.opacity = Math.max(.12, 1 - a * .36).toFixed(2); }); }; d.addEventListener('scroll', lay, { passive: true }); d.addEventListener('click', e => { const i = b.indexOf(e.target); if (i >= 0) d.scrollTo({ top: i * 36, behavior: 'smooth' }); });
    requestAnimationFrame(() => { if (calm) { d.scrollTop = at * 36; lay(); return; } d.style.scrollSnapType = 'none'; const o = { v: Math.max(0, at - 9) * 36 }; g.to(o, { v: at * 36, duration: 1.7 + c * .25, delay: .5, ease: 'power3.out', onUpdate: () => { d.scrollTop = o.v; }, onComplete: () => { d.style.scrollSnapType = ''; } }); lay(); }); });
}
function who(el, printed) {
  st.gift.printed = printed; const t = named(el, 'Card type'), T = $$(t, ':scope>.t'), I = $$(t, ':scope>.im'); delete t.dataset.go;
  slider(t, named(t, 'Selected'), [{ n: 'Digital', x: 0, w: 187, x0: 5, t: [T[0], T[1]], im: I[0] }, { n: 'Printed', x: 187, w: 187, x0: 189, t: [T[2], T[3]], im: I[1] }], (n, i) => wait(.32, () => go(i ? 169619 : 169677, { keep: true })), printed ? 1 : 0);
  const f = named(el, 'Their name field'); if (st.gift.to) f._in.value = st.gift.to; tap(starts(el, 'Button: Review'), () => { st.gift.to = f._in.value.trim() || 'Hamza Ali'; go(169554); });
}
function steps(host) {
  const p = named(host, 'Progress'), s = named(host, 'Drip asterisk'); if (!p) return; const live = document.createElement('i'); live.className = 'live'; if (s) { live.style.cssText = `position:absolute;left:${parseFloat(s.style.left) + 1}px;top:${parseFloat(s.style.top) + 1}px;width:12px;height:12px;border-radius:50%`; s.before(live); g.fromTo(s, { rotation: 0 }, { rotation: 360, duration: 5, ease: 'none', repeat: calm ? 0 : -1, overwrite: false }); }
  const m = named(host, 'machine image'); if (m && !calm) { M.steam(m); g.to(m, { rotation: 1.6, duration: .09, repeat: -1, yoyo: true, ease: 'sine.inOut', overwrite: false }); }
}
function celebrate(el, x, y, ai) { if (el.id_ !== 169530 && !mobile) { isOrder = '9:53'; wait(2.2, () => island(ai || st.order?.latte ? 'Making your latte' : 'Making your order', { img: '831c4b4f', time: '9:53', t: 3.4 })); } el.after_ = ((p) => () => { p?.(); const pg = $(el, '.page'), c = ai ? ['#78ffd6', '#5cc8ff', '#a082ff', '#ff78cd', '#ffe9cf'] : undefined; later(el, .95, () => { burst(pg, x, y, { n: 34, star: true, r: 260, colors: c }); burst(pg, x, y, { n: 22, r: 200 }); }); later(el, 1.6, () => burst(pg, x, y, { n: 20, star: true, r: 320, colors: c })); const f = named(el, 'Flower'); if (f && !calm && !ai) g.to($(f, 'svg'), { rotation: 360, duration: 24, repeat: -1, ease: 'none', transformOrigin: '50% 50%' }); })(el.after_); }
function poke(el) { const o = $$(el, '.page>[data-n="AI orb"]')[0]; if (o) tap(o, () => { g.fromTo(o, { scale: .84 }, { scale: 1, duration: 1.2, ease: 'elastic.out(1.3,.35)' }); orbPop($(el, '.page'), parseFloat(o.style.left) + o.offsetWidth / 2, parseFloat(o.style.top) + o.offsetHeight / 2); wait(.45, () => go(171750)); }); }

/* ---------- taps ---------- */
phone.addEventListener('click', e => {
  if (tabs._drag && performance.now() - tabs._drag < 300) return;
  if (e.target.closest('input,.toast button')) return;
  for (let n = e.target; n && n !== phone; n = n.parentElement) {
    if (n._tap) { n._tap(e); return; }
    if (n.dataset?.go) { const id = n.dataset.go; if (/AFTER/.test(id)) return; if (+id.replace(/\D/g, '') === 172130 && n.textContent === 'Cancel') return go(MENU, { back: true }); return go(id, /Close/.test(n.dataset.n || '') ? { keep: true } : {}); }
  }
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[role=button]')) { e.preventDefault(); e.target.click(); } if (e.key === 'Escape' && sheet) closeSheet(); });

/* ---------- the list of flows beside the phone ---------- */
const FLOWS = ['Welcome', 'Sign in', 'Home', 'Menu', 'Ask Drip', 'Basket', 'Orders', 'Rewards', 'Wallet and gifts', 'Profile'];
function jump(id) {
  busy = 0; if (sheet) { drop(sheet); sheet = null; g.set(cur, { clearProps: 'transform,borderRadius' }); }
  const fill = () => { if (!st.basket.length) { put('Spanish Latte'); put('Butter Croissant'); } };
  if ([BASKET, 170859, 170776, 170688, 170583].includes(id)) fill(); if (id === EMPTY) st.basket = []; if (id === 170859) st.mode = 'pickup'; if (id === 170776 || id === 170398) st.mode = 'delivery'; if (id === 170688) st.mode = 'dine'; if (CHECKOUT[st.mode] === id || id === 170583) { st.code = null; ensureCode(); } if (id === 173309) st.otp = '482'; if (id === 170550 && !st.order) { st.order = { latte: true }; st.cups = 8; }
  if (R.screens.get(id).sheet) { const b = id === 170583 ? CHECKOUT[st.mode] : id === 169039 ? 169385 : HOME; const open = () => { busy = 0; openSheet(id); mark(id); }; if (cur.id_ === b) open(); else { go(b); wait(kindOf(cur?.id_, b) === 'liquid' ? 1.6 : .8, open); } return; }
  go(id, { kind: id === 173544 ? 'liquid' : undefined, force: true });
}
function mark(id) { const n = $(document, '#flows'); if (!n.firstChild) return; $$(n, 'p button').forEach(b => b.classList.toggle('on', +b.dataset.id === id || (id === HOME && +b.dataset.id === 173080 && false))); const f = $(n, 'p button.on')?.closest('li'); if (f && !f.classList.contains('on')) { $$(n, 'li').forEach(l => l.classList.toggle('on', l === f)); } }
function desk() {
  const n = $(document, '#flows'), logo = R.node(R.screens.get(173544).k.find(k => k.n === 'Drip logo'), 402, 874), tmp = document.createElement('div'); tmp.innerHTML = logo; const sv = $(tmp, 'svg'); sv.setAttribute('viewBox', '0 0 224 123');
  n.innerHTML = `${sv.outerHTML}<h1>Tap through the phone, or open any screen from here.</h1><ol>${FLOWS.map((f, i) => `<li><button>${f}</button><div><p>${[...R.screens.values()].filter(s => +s.n.slice(0, 2) === i + 1 && s.i !== 173080).map(s => `<button data-id="${s.i}">${s.n.replace(/^[\d.]+B? /, '').replace(', full scroll', '').replace(', sleek option', ' with photos')}</button>`).join('')}</p></div></li>`).join('')}</ol>`;
  n.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.id) return jump(+b.dataset.id); const li = b.parentElement, was = li.classList.contains('on'); $$(n, 'li').forEach(l => l.classList.toggle('on', l === li && !was)); });
  g.fromTo([$(n, 'svg'), $(n, 'h1'), ...$$(n, 'li')], { x: -60, opacity: 0 }, { x: 0, opacity: 1, duration: 1, stagger: .05, delay: .5, clearProps: 'transform' });
}

/* ---------- start ---------- */
function clock() { const d = new Date(); $(document, '.status time').textContent = `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`; }
fit(); addEventListener('resize', fit);
clock(); setInterval(clock, 5000); phone.insertBefore(window.FX.canvas, wipeLayer.nextSibling); buildTabs(); g.set(tabs, { y: 150 }); desk();
if (!mobile) g.fromTo(phone, { y: 80, opacity: 0, scale: S * .94 }, { y: 0, opacity: 1, scale: S, duration: 1.4, onComplete: () => g.set(phone, { clearProps: 'transform,opacity' }) });
Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]).then(() => {
  /* if the page is updated while open, come back to the same screen and basket */
  const hot = window.claude?.hot, start = d => { if (d && d.id) { Object.assign(st, d.st); stack = d.stack || []; go(d.id); } else go(173544); };
  hot?.snapshot?.(() => ({ id: cur?.id_, stack, st: { ...st, otp: '' } }));
  if (hot?.ready) hot.ready(start); else start(hot?.data);
});
window.App = { st, go, jump, get cur() { return cur; }, get sheet() { return sheet; } };
})();
