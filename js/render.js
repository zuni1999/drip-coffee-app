/* Turns the Figma data in design.js into live DOM.
   Every layer becomes its own element, so motion.js can move any of them. */
(() => {
const { dict, screens, status, tabbar } = window.DESIGN;
const cache = new Map();
const J = i => { if (!cache.has(i)) cache.set(i, JSON.parse(dict[i])); return cache.get(i); };
let uid = 0;
const r1 = v => Math.round(v * 100) / 100;

/* Figma stores gradients as a transform from box space to gradient space. */
function cssGradient(p, w, h) {
  const [a, b, c] = p.t, dx = a / w, dy = b / h, g = Math.hypot(dx, dy) || 1e-6;
  const ux = dx / g, uy = dy / g, L = Math.abs(w * ux) + Math.abs(h * uy), tc = a / 2 + b / 2 + c;
  const ang = Math.atan2(ux, -uy) * 180 / Math.PI;
  return `linear-gradient(${r1(ang)}deg,${p.s.map(([t, col]) => `${col} ${r1((.5 + (t - tc) / (g * L)) * 100)}%`).join(',')})`;
}
function svgGradient(p, w, h, id) {
  const [a, b, c] = p.t, dx = a / w, dy = b / h, g2 = dx * dx + dy * dy || 1e-9, tc = a / 2 + b / 2 + c;
  const x1 = w / 2 - dx / g2 * tc, y1 = h / 2 - dy / g2 * tc;
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x1 + dx / g2)}" y2="${r1(y1 + dy / g2)}">` +
    p.s.map(([t, col]) => `<stop offset="${t}" stop-color="${col.slice(0, 7)}"${col.length > 7 ? ` stop-opacity="${r1(parseInt(col.slice(7), 16) / 255)}"` : ''}/>`).join('') + '</linearGradient>';
}
const bg = (paints, w, h) => [...paints].reverse().filter(p => !p.h).map(p => typeof p === 'string' ? `linear-gradient(${p},${p})` : cssGradient(p, w, h)).join(',');

const FONT = { RR: 'r', SR: 'g', SM: 'm', SS: 'b' };
const fontOf = new Map();
function run(i) {
  if (!fontOf.has(i)) {
    const [f, size, lh, ls, fill, deco] = dict[i].split('^');
    const col = JSON.parse(fill)[0] || '#ffe9cf';
    fontOf.set(i, { cls: 't' + FONT[f.slice(0, 2)], lh: +lh, css: `font-size:${r1(+size)}px;line-height:${+lh ? lh + 'px' : 1.25};letter-spacing:${ls}px;color:${typeof col === 'string' ? col : '#ffe9cf'};${deco === 'U' ? 'text-decoration:underline;text-underline-offset:3px;' : deco === 'S' ? 'text-decoration:line-through;' : ''}` });
  }
  return fontOf.get(i);
}
const esc = s => window.Render.text(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>');

/* A solid ellipse with a big layer blur is drawn as a radial gradient: same look, no filter cost. */
function softLight(n, x, y, w, h, col, blur) {
  const s = blur / 2, base = col.slice(0, 7), a0 = col.length > 7 ? parseInt(col.slice(7), 16) / 255 : 1, R = (w + h) / 4, ext = R + s * 2.2, k = ext / R;
  const erf = z => { const t = 1 / (1 + .3275911 * Math.abs(z)); const v = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-z * z); return z < 0 ? -v : v; };
  const stops = []; for (let i = 0; i <= 10; i++) { const r = i / 10 * ext, a = a0 * .5 * (1 - erf((r - R) / (s * 1.414))); stops.push(`${base}${Math.round(Math.max(0, i === 10 ? 0 : a) * 255).toString(16).padStart(2, '0')} ${i * 10}%`); }
  const W = w * k, H = h * k;
  return `<div class="n light" data-n="${n.n || 'Light'}" style="left:${r1(x - (W - w) / 2)}px;top:${r1(y - (H - h) / 2)}px;width:${r1(W)}px;height:${r1(H)}px;opacity:${n.o ?? 1};background:radial-gradient(closest-side,${stops.join(',')})"></div>`;
}
const FIX = { 'Coffee and emerald': ['bg-splash', 0, 0, 402, 874], 'Ambient coffee swirl': ['bg-home', 0, 0, 402, 764], 'Soft backdrop': ['bg-taste', 0, 0, 402, 874],
  'Drip Tiramisu Latte, real photo': ['05c15aef', 0, 0, 402, 611], 'Tiramisu Latte, real photo': ['27f1f828', 0, 0, 402, 380] };
const BLUR = /^(Sheet|Order bar|Liquid bar)$/;

function node(n, pw, ph) {
  let [x, y, w, h] = n.b; const name = n.n || '';
  const attr = `data-i="${n.i}"${name ? ` data-n="${name.replace(/"/g, '&quot;')}"` : ''}${n.g ? ` data-go="${n.g}"` : ''}`;
  let st = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;`;
  if (n.o !== undefined) st += `opacity:${n.o};`;
  if (n.r) st += `left:0;top:0;transform-origin:0 0;transform:matrix(${n.r[0]},${n.r[3]},${n.r[1]},${n.r[4]},${n.r[2]},${n.r[5]});`;
  if (FIX[name]) { const [f, X, Y, W, H] = FIX[name]; return `<div class="n photo" ${attr} style="left:${X}px;top:${Y}px;width:${W}px;height:${H}px"><img src="img/${f}.webp" alt="" style="object-fit:cover"></div>`; }

  if (n.t === 'TE') {
    const nowrap = n.A[2] === 'W', al = n.A[0], cx = x + w / 2;
    st = `top:${y}px;`;
    if (!nowrap) st += `left:${r1(x - 1)}px;width:${w + 3}px;text-align:${{ C: 'center', R: 'right' }[al] || 'left'};`;
    else if (al === 'C' || Math.abs(cx - pw / 2) <= 2.5) st += `left:${r1(cx - 300)}px;width:600px;text-align:center;`;
    else if (x + w >= pw - 34 && x > pw * .5) st += `right:${r1(pw - x - w)}px;text-align:right;`;
    else st += `left:${x}px;`;
    if (n.o !== undefined) st += `opacity:${n.o};`;
    const f = run(n.S[0][1]), lines = Math.max(1, n.S.map(s => s[0]).join('').split('\n').length);
    const lh = f.lh ? '' : `line-height:${r1(h / (nowrap ? lines : Math.max(1, Math.round(h / 22))))}px;`;
    return `<div class="n t ${f.cls}${nowrap ? ' nw' : ''}" ${attr} style="${st}${f.css}${lh}"><span>${n.S.map((s, i) => i ? `<span style="${run(s[1]).css}">${esc(s[0])}</span>` : esc(s[0])).join('')}</span></div>`;
  }

  const F = n.f !== undefined ? J(n.f) : [], S = n.s !== undefined ? J(n.s) : [], E = n.e !== undefined ? J(n.e) : [];
  const img = F.find(p => p.h), shape = n.p !== undefined || n.q !== undefined;
  const lb = E.find(e => e[0] === 'LB');
  if (n.t === 'EL' && lb && typeof F[0] === 'string') return softLight(n, x, y, w, h, F[0], lb[1]);
  let inner = '', cls = 'n';
  const ds = E.filter(e => e[0] === 'DS'), is = E.filter(e => e[0] === 'IS'), glass = E.find(e => e[0] === 'G' || e[0] === 'BB');
  const lg = !!glass && n.t !== 'TE' && !(typeof F[0] === 'string' && /^#ffe9cf$/i.test(F[0])); if (lg) cls += ' lg';
  if (lb) st += `filter:blur(${lb[1] / 2}px);`;

  if (shape) {
    cls += ' v';
    const id = 'g' + (++uid); let defs = '', body = '';
    const d = i => dict[i].split('|');
    const paint = (p, k) => { if (typeof p === 'string') return `="${p.slice(0, 7)}"${p.length > 7 ? ` ${k}-opacity="${r1(parseInt(p.slice(7), 16) / 255)}"` : ''}`; const gid = id + k[0] + (defs.length); defs += svgGradient(p, w || 1, h || 1, gid); return `="url(#${gid})"`; };
    if (n.p !== undefined) for (const p of F) if (!p.h) { const a = paint(p, 'fill'); body += d(n.p).map(s => `<path class="pf" fill${a} ${s[0] === '!' ? 'fill-rule="evenodd" ' : ''}d="${s.replace('!', '')}"/>`).join(''); }
    if (S.length && n.p !== undefined && n.q === undefined) for (const p of S) { const a = paint(p, 'stroke'); body += d(n.p).map(s => `<path class="ps" fill="none" stroke${a} stroke-width="${Array.isArray(n.w) ? 1 : n.w}" stroke-linecap="${n.cp === 'N' ? 'butt' : 'round'}" stroke-linejoin="round" ${n.d ? `stroke-dasharray="${n.d.join(' ')}" ` : ''}d="${s.replace('!', '')}"/>`).join(''); }
    if (n.q !== undefined) for (const p of S) { const a = paint(p, 'fill'); body += d(n.q).map(s => `<path fill${a} d="${s.replace('!', '')}"/>`).join(''); }
    if (ds.length && !lg) st += `filter:${ds.map(e => `drop-shadow(${e[2]}px ${e[3]}px ${e[1] / 2}px ${e[5]})`).join(' ')};`;
    if (img && n.p !== undefined) inner += `<div class="clip" style="clip-path:path('${dict[n.p].replace('!', '')}')"><img src="img/${img.h}.webp" alt="" style="object-fit:cover"></div>`;
    if (lg) inner += `<i class="lens" data-p="${n.p}" data-d="${glass[1]}"></i>`;
    inner += `<svg width="${Math.max(w, 1)}" height="${Math.max(h, 1)}" aria-hidden="true">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;
  } else {
    if (n.t === 'EL') st += 'border-radius:50%;';
    else if (n.R) st += `border-radius:${Array.isArray(n.R) ? n.R.map(v => v + 'px').join(' ') : n.R + 'px'};`;
    const back = bg(F, w || 1, h || 1);
    if (lg) inner += `<i class="lens" data-r="${Array.isArray(n.R) ? n.R[0] : n.R || 0}" data-d="${glass[1]}"></i><i class="rim"></i>`;
    if (back && !lg) st += `background:${back};`;
    if (n.c) st += 'overflow:hidden;';
    if (img && ds.length) st += `filter:drop-shadow(${ds[0][2]}px ${ds[0][3]}px ${ds[0][1] / 2}px ${ds[0][5]});`;
    else if (ds.length || is.length) st += `box-shadow:${[...ds.map(e => `${e[2]}px ${e[3]}px ${e[1]}px ${e[4]}px ${e[5]}`), ...is.map(e => `inset ${e[2]}px ${e[3]}px ${e[1]}px ${e[5]}`)].join(',')};`;
    if (img) {
      cls += ' im';
      const splash = name === 'splash image';
      if (splash) st = `left:0;top:0;width:${pw}px;height:${ph}px;`;
      inner += `<img src="img/${img.h}.webp" alt="" draggable="false" style="object-fit:${img.m === 'FIT' ? 'contain' : 'cover'};opacity:${img.o}">`;
    }
    if (S.length) {
      const bw = Array.isArray(n.w) ? n.w : [n.w, n.w, n.w, n.w], solid = S.every(p => typeof p === 'string');
      if (n.d && solid) st += `border:${n.w}px dashed ${S[0]};box-sizing:border-box;`;
      else if (solid) inner += `<i class="gs" style="box-shadow:inset 0 0 0 ${n.w}px ${S[0]}"></i>`;
      else inner += `<i class="gs m" style="padding:${bw.map(v => v + 'px').join(' ')};background:${bg(S, w, h)}"></i>`;
    }
  }
  return `<div class="${cls}" ${attr} style="${st}">${inner}${(n.k || []).map(c => node(c, w, h)).join('')}</div>`;
}

window.Render = {
  text: s => s,
  star: dict[tabbar.k.find(k => k.n === 'Ask Drip').k.find(k => k.n === 'Drip asterisk').k[0].p],
  img(h, m = 'FIT') { dict.push(JSON.stringify([{ h, m, o: 1 }])); return dict.length - 1; },
  screens: new Map(screens.map(s => [s.i, s])),
  node,
  status: () => node(status, 402, 874),
  tabbar: () => node({ ...tabbar, b: [0, 0, 402, 96] }, 402, 96),
  screen(id, s = this.screens.get(id)) {
    const el = document.createElement('section');
    el.className = 'screen' + (s.sheet ? ' is-sheet' : '') + (s.tab ? ' has-tab' : ''); el.dataset.id = id; el.dataset.name = s.n;
    const H = s.b[3], pinned = [], flow = [];
    for (const c of s.k) (/^(Order bar|Sheet)$/.test(c.n) ? pinned : flow).push(c);
    if (s.sheet) {
      const sh = s.k[0], b = sh.b;
      el.innerHTML = `<div class="dim"></div><div class="pin" style="height:${b[3]}px;bottom:${-(b[1] + b[3] - H)}px">${node({ ...sh, b: [0, 0, b[2], b[3]] }, 402, H)}</div>`;
    } else {
      const fill = s.f !== undefined ? J(s.f)[0] : '#020f0a';
      el.style.background = typeof fill === 'string' ? fill : cssGradient(fill, 402, H);
      el.innerHTML = `<div class="scroll"><div class="page" style="height:${H}px">${flow.map(c => node(c, 402, H)).join('')}</div></div>` +
        pinned.map(c => `<div class="pin" style="height:${c.b[3]}px;bottom:${-(c.b[1] + c.b[3] - H)}px">${node({ ...c, b: [0, 0, c.b[2], c.b[3]] }, 402, H)}</div>`).join('');
    }
    return el;
  }
};
})();
