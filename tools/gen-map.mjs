// Genera assets/map.svg (mapa antiguo de «¿Quién juega hoy?»). Dibujo original, semilla fija: siempre el mismo mapa.
// Uso: node tools/gen-map.mjs   ·   El título está en TITLE (cámbialo aquí y vuelve a generar, o edítalo en el .svg).
import { writeFileSync } from 'node:fs';

const TITLE = 'FAERÛN';
const SUB = 'Carta de las tierras conocidas';
const W = 400, H = 700;
const INK = '#4a2c12', INK2 = '#6a4520', RED = '#9a1d14', SEA = '#56604a';
const SERIF = "'Palatino Linotype','Book Antiqua',Palatino,Georgia,serif";

let seed = 20261213;
const R = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rr = (a, b) => a + R() * (b - a);
const f = n => +n.toFixed(1);
const P = pts => 'M' + pts.map(p => f(p[0]) + ' ' + f(p[1])).join('L');

// Costa fractal: subdivide cada lado y desplaza el punto medio en perpendicular.
function fractal(pts, iters, amp) {
  let p = pts;
  for (let k = 0; k < iters; k++, amp *= .55) {
    const out = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, d = rr(-1, 1) * amp * Math.min(1, len / 30);
      out.push(a, [(a[0] + b[0]) / 2 - dy / len * d, (a[1] + b[1]) / 2 + dx / len * d]);
    }
    p = out;
  }
  return p;
}
const closed = pts => P(pts) + 'Z';
// Curva suave por puntos (Catmull-Rom → Bézier).
function smooth(p) {
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] ?? p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] ?? p2;
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}
const wiggle = (pts, amp, n = 3) => pts.flatMap((p, i) => i === pts.length - 1 ? [p] : Array.from({ length: n }, (_, k) => {
  const q = pts[i + 1], t = k / n;
  return [p[0] + (q[0] - p[0]) * t + (k ? rr(-amp, amp) : 0), p[1] + (q[1] - p[1]) * t + (k ? rr(-amp, amp) : 0)];
}));
const blob = (cx, cy, rx, ry, n = 9, j = .3) => Array.from({ length: n }, (_, i) => {
  const a = i / n * Math.PI * 2, k = 1 + rr(-j, j);
  return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
});

// ---------- papel ----------
function torn(x0, y0, x1, y1) {
  const pts = [], step = 5;
  const edge = (n, at) => { for (let i = 0; i < n; i++) pts.push(at(i)); };
  let bite = 0;
  const off = () => { if (bite <= 0 && R() < .03) bite = Math.floor(rr(3, 7)); const b = bite-- > 0 ? rr(4, 10) : 0; return rr(-2.6, 2.6) + b; };
  edge(Math.floor((x1 - x0) / step), i => [x0 + i * step, y0 + off()]);
  edge(Math.floor((y1 - y0) / step), i => [x1 - off(), y0 + i * step]);
  edge(Math.floor((x1 - x0) / step), i => [x1 - i * step, y1 - off()]);
  edge(Math.floor((y1 - y0) / step), i => [x0 + off(), y1 - i * step]);
  return closed(pts);
}
const PAPER = torn(8, 8, 392, 692);

// ---------- geografía (inventada) ----------
const MAIN = fractal([[36, 214], [62, 196], [98, 204], [126, 186], [160, 194], [190, 176], [208, 150], [224, 158], [228, 184], [258, 190], [288, 212], [300, 244],
  [284, 268], [304, 292], [318, 326], [300, 352], [312, 384], [292, 412], [302, 444], [280, 472], [262, 494], [252, 528], [228, 552], [220, 590], [204, 626], [186, 646],
  [168, 622], [154, 592], [132, 578], [106, 588], [80, 572], [58, 548], [44, 512], [36, 474], [50, 446], [40, 406], [32, 366], [38, 326], [50, 296], [36, 258]], 4, 9);
const ISLES = [
  [[338, 214], [356, 206], [366, 222], [358, 240], [340, 238]], [[330, 300], [350, 292], [362, 312], [356, 336], [338, 330]],
  [[322, 470], [344, 456], [364, 472], [360, 498], [336, 502], [320, 488]],
  [[52, 622], [74, 612], [92, 624], [84, 644], [60, 646]], [[256, 610], [270, 604], [278, 618], [266, 628]], [[40, 146], [62, 140], [72, 154], [56, 166], [40, 160]],
].map(p => closed(fractal(p, 3, 5)));
const ISLETS = [[352, 262, 4], [372, 356, 3], [316, 420, 3.5], [374, 440, 2.5], [300, 520, 3], [118, 610, 3], [34, 590, 2.5], [140, 128, 3], [96, 136, 2.5], [306, 164, 3], [290, 640, 3], [236, 640, 2.4]]
  .map(([x, y, r]) => closed(blob(x, y, r, r * .7, 7, .35))).join('');
// (los islotes llevan anillos más finos)
const LAKE = closed(fractal(blob(118, 452, 18, 11, 8, .2), 2, 3));
const LAKE2 = closed(fractal(blob(214, 300, 10, 6, 7, .2), 2, 2));

// ---------- símbolos ----------
// Montaña: cara izquierda clara, derecha sombreada con rayado, como en los grabados.
const mountain = (id, w, peaks, shade) => `<g id="${id}"><path d="M${-w} 0${peaks}L${w} 0z" fill="#f0dfb2"/><path d="${shade}" fill="#b08850" opacity=".55"/>` +
  `<path d="M${-w} 0${peaks}L${w} 0" fill="none" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"/>` +
  `<path d="${shade}" fill="none" stroke="${INK}" stroke-width=".35" stroke-dasharray=".1 1.6" stroke-linecap="round"/>` +
  `<path d="M${-w + 2} -.6h${2 * w - 4}" stroke="${INK}" stroke-width=".4" opacity=".5"/></g>`;
// Grano y fibras del papel como patrón en mosaico: sin filtros SVG (feTurbulence/blur a pantalla completa tumbaban el navegador del móvil).
// RNG propio para no alterar la semilla del resto del mapa.
const GRAIN = (() => {
  let z = 7; const g = () => (z = (z * 16807) % 2147483647) / 2147483647; const d = [];
  for (let i = 0; i < 70; i++) d.push(`<circle cx="${f(g() * 48)}" cy="${f(g() * 48)}" r="${(.15 + g() * .5).toFixed(2)}" fill="#5a3410" opacity="${(.08 + g() * .22).toFixed(2)}"/>`);
  for (let i = 0; i < 8; i++) d.push(`<path d="M${f(g() * 48)} ${f(g() * 48)}l${f(6 + g() * 10)} ${f(g() * 1.6 - .8)}" stroke="#6a4018" stroke-width=".25" opacity=".18"/>`);
  return `<pattern id="grain" width="48" height="48" patternUnits="userSpaceOnUse">${d.join('')}</pattern>`;
})();
const DEFS = `
<radialGradient id="pp" cx=".48" cy=".42" r=".78"><stop offset="0" stop-color="#f3e2b6"/><stop offset=".55" stop-color="#e4c891"/><stop offset=".85" stop-color="#cfa767"/><stop offset="1" stop-color="#a67638"/></radialGradient>
<radialGradient id="vig" cx=".5" cy=".5" r=".72"><stop offset=".6" stop-color="#2a1404" stop-opacity="0"/><stop offset="1" stop-color="#2a1404" stop-opacity=".5"/></radialGradient>
<radialGradient id="stain" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#9a6a2a" stop-opacity="0"/><stop offset=".7" stop-color="#9a6a2a" stop-opacity=".12"/><stop offset=".92" stop-color="#7a4a1a" stop-opacity=".32"/><stop offset="1" stop-color="#7a4a1a" stop-opacity="0"/></radialGradient>
<linearGradient id="rib" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6e6bd"/><stop offset=".5" stop-color="#e6cb8e"/><stop offset="1" stop-color="#c49a58"/></linearGradient>
<linearGradient id="ribD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c29a5c"/><stop offset="1" stop-color="#8a6230"/></linearGradient>
<linearGradient id="leaf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8b84a"/><stop offset=".5" stop-color="#b8862a"/><stop offset="1" stop-color="#7a5212"/></linearGradient>
${GRAIN}
<radialGradient id="blot"><stop offset="0" stop-color="#8a5a20" stop-opacity=".9"/><stop offset=".6" stop-color="#8a5a20" stop-opacity=".45"/><stop offset="1" stop-color="#8a5a20" stop-opacity="0"/></radialGradient>
<radialGradient id="grn"><stop offset="0" stop-color="#6a8a3a"/><stop offset=".6" stop-color="#6a8a3a" stop-opacity=".6"/><stop offset="1" stop-color="#6a8a3a" stop-opacity="0"/></radialGradient>
<radialGradient id="brn"><stop offset="0" stop-color="#8a5a2a"/><stop offset=".6" stop-color="#8a5a2a" stop-opacity=".6"/><stop offset="1" stop-color="#8a5a2a" stop-opacity="0"/></radialGradient>
<clipPath id="paper"><path d="${PAPER}"/></clipPath>
<path id="coast" d="${closed(MAIN)}"/>
<path id="isl" d="${ISLES.join('')}"/><path id="islt" d="${ISLETS}"/>
${mountain('m1', 11, 'L-4 -12L-1 -9L3 -18', 'M3 -18L11 0H4L2.4 -6L4 -11z')}${mountain('m2', 9, 'L0 -13', 'M0 -13L9 0H2.6L1.4 -5z')}${mountain('m3', 13, 'L-6 -14L-3 -16L2 -22L6 -12', 'M2 -22L6 -12L13 0H5L3 -8L4.4 -14z')}
<g id="hl"><path d="M-6 0q6-7 12 0" fill="none" stroke="${INK}" stroke-width=".7"/><path d="M1-3.5l3 3" stroke="${INK}" stroke-width=".45"/></g>
<g id="t1"><path d="M0 0v2.4" stroke="${INK}" stroke-width=".8"/><path d="M-3.4 .4c-1.6-.4-1.6-3 0-3.4-.4-2.2 2-3.4 3.4-2.2 1.4-1.2 3.8 0 3.4 2.2 1.6.4 1.6 3 0 3.4z" fill="#b5a866" stroke="${INK}" stroke-width=".6"/><path d="M.6-2.6c1 .2 1.6 1 1.4 2" fill="none" stroke="${INK}" stroke-width=".4"/></g>
<g id="t2"><path d="M0 0v2" stroke="${INK}" stroke-width=".8"/><path d="M0-8L3 -3H1.6L3.6 .6H-3.6L-1.6-3H-3z" fill="#8d9460" stroke="${INK}" stroke-width=".55" stroke-linejoin="round"/></g>
<g id="hs"><path d="M-3 0v-4h6v4z" fill="#efdcae" stroke="${INK}" stroke-width=".55"/><path d="M-4-3.6L0-7l4 3.4z" fill="#a8452a" stroke="${INK}" stroke-width=".55" stroke-linejoin="round"/><path d="M-.6 0v-2h1.2v2" fill="${INK}"/></g>
<g id="wv"><path d="M-6 0q1.5-2.4 3 0t3 0 3 0 3 0" fill="none" stroke="${SEA}" stroke-width=".75" stroke-linecap="round"/></g>
<g id="rf"><path d="M-1.6 0h3.2M0-1.6v3.2" stroke="${INK}" stroke-width=".6"/></g>
<path id="arcT" d="M70 86Q200 46 330 86"/>
<path id="seaN" d="M84 156Q140 136 198 150"/>
<path id="seaS" d="M246 672Q290 650 360 660"/>
<path id="rgD" d="M56 238Q140 214 222 240"/>`;

// ---------- capas ----------
const out = [];
const add = s => out.push(s);

// fondo carbonizado, papel, quemado y textura
add(`<rect width="${W}" height="${H}" fill="#140a04"/>`);
add(`<path d="${PAPER}" fill="#3a1c06" opacity=".6" transform="translate(200 350) scale(1.016) translate(-200 -350)"/>`);
add(`<path d="${PAPER}" fill="#3a1c06" transform="translate(200 350) scale(1.007) translate(-200 -350)"/>`);
add(`<path d="${PAPER}" fill="url(#pp)"/>`);
add(`<g clip-path="url(#paper)">`);

// rumbos desde la rosa (debajo de la tierra)
const CR = [318, 590];
add(`<g stroke="${INK2}" stroke-width=".4" opacity=".42">${Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return `<path d="M${CR[0]} ${CR[1]}L${f(CR[0] + Math.cos(a) * 700)} ${f(CR[1] + Math.sin(a) * 700)}"${i % 2 ? ' stroke-dasharray="3 3"' : ''}/>`; }).join('')}</g>`);
// segundo nudo de rumbos (mar del norte)
add(`<g stroke="${INK2}" stroke-width=".35" opacity=".28">${Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2 + .2; return `<path d="M60 118L${f(60 + Math.cos(a) * 500)} ${f(118 + Math.sin(a) * 500)}"/>`; }).join('')}</g>`);

// olas sueltas
add(Array.from({ length: 40 }, () => { let x, y; do { x = rr(30, 372); y = rr(105, 672); } while (insideLand(x, y)); return `<use href="#wv" x="${f(x)}" y="${f(y)}" transform="rotate(${f(rr(-6, 6))} ${f(x)} ${f(y)})" opacity="${f(rr(.45, .85) * 100) / 100}"/>`; }).join(''));

// líneas de costa sombreadas (varios trazos paralelos) y tierra
for (const [id, k] of [['coast', 1], ['isl', .8], ['islt', .5]]) {
  add(`<use href="#${id}" fill="none" stroke="${SEA}" stroke-width="${26 * k}" stroke-linejoin="round" opacity=".08"/>`);
  for (const [w, o] of [[18 * k, .28], [12 * k, .38], [6.4 * k, .55]]) add(`<use href="#${id}" fill="none" stroke="${SEA}" stroke-width="${w}" stroke-linejoin="round" opacity="${o}"/><use href="#${id}" fill="none" stroke="#e6cf9c" stroke-width="${f(w - 1.6)}" stroke-linejoin="round"/>`);
  add(`<use href="#${id}" fill="#ead6a2" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`);
  add(`<use href="#${id}" fill="none" stroke="#a88648" stroke-width="5" stroke-linejoin="round" opacity=".28" clip-path="url(#${id}C)"/>`);
}
add(`<clipPath id="coastC"><use href="#coast"/></clipPath><clipPath id="islC"><use href="#isl"/></clipPath><clipPath id="isltC"><use href="#islt"/></clipPath>`);
// lavado de color a mano en la tierra
add(`<g clip-path="url(#coastC)" opacity=".26"><ellipse cx="110" cy="330" rx="66" ry="76" fill="url(#grn)"/><ellipse cx="180" cy="545" rx="56" ry="36" fill="url(#grn)"/><ellipse cx="150" cy="225" rx="76" ry="32" fill="url(#brn)"/><ellipse cx="270" cy="390" rx="32" ry="66" fill="url(#brn)"/></g>`);

// arrecifes
add(Array.from({ length: 26 }, () => { const c = [[350, 280], [326, 440], [372, 410], [40, 600], [372, 520], [150, 116]][Math.floor(R() * 6)]; return `<use href="#rf" x="${f(c[0] + rr(-14, 14))}" y="${f(c[1] + rr(-12, 12))}" opacity=".7"/>`; }).join(''));
add(`<g fill="${INK}" opacity=".55">${Array.from({ length: 30 }, () => { const c = [[350, 280], [326, 440], [40, 600], [372, 520]][Math.floor(R() * 4)]; return `<circle cx="${f(c[0] + rr(-16, 16))}" cy="${f(c[1] + rr(-14, 14))}" r=".7"/>`; }).join('')}</g>`);

// lagos
for (const d of [LAKE, LAKE2]) add(`<path d="${d}" fill="#cfc59a" stroke="${INK}" stroke-width="1"/><path d="${d}" fill="none" stroke="${SEA}" stroke-width="3" opacity=".35" clip-path="url(#coastC)" transform="translate(0 0)"/>`);
add(`<g stroke="${SEA}" stroke-width=".5" fill="none" opacity=".7"><path d="M106 449h10M114 455h12M122 449h6M207 299h8M210 303h6"/></g>`);

// ríos con afluentes (se estrechan hacia la fuente)
const river = (pts, w) => `<path d="${smooth(wiggle(pts, 3, 3))}" fill="none" stroke="#4a5a52" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>`;
add(river([[160, 248], [148, 270], [126, 282], [104, 300], [84, 318], [60, 312], [40, 318]], 1.6));
add(river([[118, 252], [122, 270], [126, 282]], .9));
add(river([[262, 366], [246, 392], [232, 420], [222, 452], [210, 486], [214, 520], [234, 548]], 1.8));
add(river([[290, 410], [268, 430], [244, 438], [226, 446]], 1));
add(river([[180, 410], [196, 430], [208, 450], [214, 466]], .9));
add(river([[118, 464], [110, 490], [94, 510], [76, 530], [62, 548]], 1.3));
add(river([[216, 306], [214, 330], [226, 356], [246, 392]], .9));

// colinas, montañas (ordenadas por y), bosques
const ridge = (pts, n, ids, s0, s1) => Array.from({ length: n }, (_, i) => {
  const t = i / (n - 1), seg = Math.min(pts.length - 2, Math.floor(t * (pts.length - 1))), u = t * (pts.length - 1) - seg;
  const a = pts[seg], b = pts[seg + 1];
  return [a[0] + (b[0] - a[0]) * u + rr(-6, 6), a[1] + (b[1] - a[1]) * u + rr(-5, 5), ids[Math.floor(R() * ids.length)], rr(s0, s1)];
});
const mts = [
  ...ridge([[78, 236], [120, 222], [160, 230], [200, 246]], 15, ['m1', 'm3', 'm2'], .9, 1.35),
  ...ridge([[92, 252], [140, 246], [178, 256]], 8, ['m2', 'm1'], .7, 1),
  ...ridge([[262, 318], [276, 360], [270, 404], [282, 440]], 10, ['m1', 'm2', 'm3'], .8, 1.2),
  ...ridge([[184, 588], [196, 610]], 3, ['m2'], .6, .8),
  ...[[346, 316, 'm2', .6], [348, 474, 'm1', .6], [66, 632, 'm2', .55]],
].sort((a, b) => a[1] - b[1]);
add(`<g>${ridge([[70, 262], [130, 270], [196, 268]], 9, ['hl'], 1, 1.4).concat(ridge([[250, 300], [252, 450]], 7, ['hl'], 1, 1.3)).map(([x, y, id, s]) => `<use href="#${id}" transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"/>`).join('')}</g>`);
add(`<g>${mts.map(([x, y, id, s]) => `<use href="#${id}" transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"/>`).join('')}</g>`);
const forest = (cx, cy, rx, ry, n, kind) => Array.from({ length: n }, () => {
  let x, y; do { const a = R() * Math.PI * 2, r = Math.sqrt(R()); x = cx + Math.cos(a) * rx * r; y = cy + Math.sin(a) * ry * r; } while (!insideLand(x, y)); return [x, y, kind ?? (R() < .55 ? 't1' : 't2'), rr(.8, 1.15)];
});
const trees = [...forest(92, 340, 40, 46, 60), ...forest(176, 548, 34, 18, 32), ...forest(232, 214, 20, 10, 12, 't2'), ...forest(150, 400, 22, 14, 14),
  ...forest(70, 470, 18, 22, 14, 't1'), ...forest(266, 476, 12, 10, 8), ...forest(340, 486, 10, 8, 0)].sort((a, b) => a[1] - b[1]);
add(`<g>${trees.map(([x, y, id, s]) => `<use href="#${id}" transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"/>`).join('')}</g>`);
// árboles en las islas
add(`<g>${[[346, 486], [334, 490], [354, 222], [64, 630], [76, 628], [56, 154]].map(([x, y]) => `<use href="#t2" transform="translate(${x} ${y}) scale(.8)"/>`).join('')}</g>`);

// caminos y puente
add(`<g fill="none" stroke="#7a5228" stroke-width="1" stroke-dasharray="1.6 2.2" stroke-linecap="round" opacity=".9">
<path d="${smooth([[232, 196], [214, 236], [196, 280], [178, 330], [172, 390], [176, 440], [172, 482]])}"/>
<path d="${smooth([[172, 482], [146, 500], [118, 520], [96, 540]])}"/>
<path d="${smooth([[172, 482], [200, 470], [222, 448], [250, 438], [276, 456]])}"/></g>`);
add(`<g transform="translate(222 448) rotate(-28)"><path d="M-6 1.5q6-5 12 0" fill="#efdcae" stroke="${INK}" stroke-width=".8"/><path d="M-6.5-1.6h13M-6.5 1.6h13" stroke="${INK}" stroke-width=".7"/><path d="M-4-1.6v-1.4M0-1.6v-1.4M4-1.6v-1.4" stroke="${INK}" stroke-width=".5"/></g>`);

// asentamientos
add(`<g stroke="${INK}" stroke-width=".7" stroke-linejoin="round">
<g transform="translate(232 190)"><path d="M-16 6h32l-3-4h-26z" fill="#b39a68"/><path d="M-12 2V-10h24V2z" fill="#efdcae"/><path d="M-12-10v-2.4h3v1.6h3v-1.6h3v1.6h3v-1.6h3v1.6h3v-1.6h3v1.6h3v-1.6h3v2.4" fill="#efdcae"/>
<path d="M-17 2V-16h7V2zM10 2V-16h7V2z" fill="#e6d0a0"/><path d="M-18-16l4.5-7 4.5 7zM9-16l4.5-7 4.5 7z" fill="#a8452a"/><path d="M-4 2v-8h8V2z" fill="#efdcae"/><path d="M-4-6l4-6 4 6z" fill="#a8452a"/>
<path d="M-2.2 2v-3a2.2 2.2 0 0 1 4.4 0v3" fill="${INK}"/><path d="M-13.5-23v-6M13.5-23v-6M0-12v-6"/><path d="M-13.5-29l5 1.6-5 1.6zM13.5-29l5 1.6-5 1.6zM0-18l5 1.6-5 1.6z" fill="${RED}" stroke-width=".4"/>
<path d="M-14-11h1.2M14-11h-1.2M-14-6h1.2M14-6h-1.2M-8-5h2M6-5h2" stroke-width="1"/></g>
<g transform="translate(212 150)"><path d="M-5 4h10l-1.4-3H-3.6z" fill="#b39a68"/><path d="M-3.4 1l.8-22h5.2l.8 22z" fill="#efdcae"/><path d="M-4.6-21l4.6-10 4.6 10z" fill="#5a6a8a"/><path d="M0-31v-5" /><path d="M0-36l5 1.5-5 1.5z" fill="${RED}" stroke-width=".4"/><path d="M-.8-15h1.6v3h-1.6zM-.8-6h1.6v3h-1.6z" fill="${INK}"/><path d="M-3-21h6" stroke-width="1"/></g>
<g transform="translate(92 548)"><path d="M-14 4h28l-2-3h-24z" fill="#c8b07c"/><path d="M-11 1h22l-1.6-2.4h-18.8z" fill="#d8c290"/>
<path d="M-9-1.4v-14h3v14zM-3-1.4v-9h3v9zM3-1.4v-16h3v16z" fill="#efdcae"/><path d="M8-1.4v-5h2.6v5z" fill="#efdcae"/><path d="M-9-15.4l1-1.4 1 1 1-.6M-3-10.4l1.4-1 1.6 1.2M3-17.4l1-1.2 1 1.2 1-.8M8-6.4l1.3-1.2 1.3 1.2" fill="none"/>
<path d="M-12 4l3-2 2 2zM12 4l4-3 1 3z" fill="#b39a68"/><path d="M-16-20l12-4 4 2-12 4z" fill="#d8c290" transform="rotate(14)"/></g>
<g transform="translate(150 236)"><path d="M-12 4q2-12 12-13 10 1 12 13z" fill="#d6c08c"/><path d="M-4 4v-4a4 4 0 0 1 8 0v4z" fill="#22140a"/><path d="M-9-2l3-2M6-4l3 2M-2-8l2-1" stroke-width=".5"/></g>
</g>`);
// pueblo (casitas e iglesia)
add(`<g>${[[-10, 2], [-3, -4], [4, 2], [10, -3], [-7, 9], [2, 9], [12, 6], [-14, -3]].map(([x, y]) => `<use href="#hs" transform="translate(${172 + x} ${482 + y}) scale(${f(rr(.85, 1.1))})"/>`).join('')}
<g transform="translate(176 470)" stroke="${INK}" stroke-width=".6"><path d="M-3 4V-4h6v8z" fill="#efdcae"/><path d="M-1.6-4V-10h3.2v6z" fill="#efdcae"/><path d="M-2.2-10L0-16l2.2 6z" fill="#a8452a"/><path d="M0-16v-3M-1-18h2"/></g></g>`);

// nombres
const label = (x, y, t, s = 9, extra = '') => `<text x="${x}" y="${y}" font-size="${s}"${extra}>${t}</text>`;
add(`<g font-family="${SERIF}" font-style="italic" fill="${INK}" text-anchor="middle" stroke="#efdcae" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke">
${label(232, 210, 'Rocanegra', 9.5)}${label(232, 140, 'Torre del Arcano', 7.5)}${label(176, 500, 'Valdeoro', 9.5)}${label(92, 564, 'Templo Olvidado', 8)}${label(150, 254, 'Cueva del Wyrm', 7.5)}
${label(118, 476, 'Lago Espejo', 7.5)}${label(352, 516, 'Islas Quebradas', 7.5)}${label(70, 606, 'Isla del Cuervo', 7.5)}${label(58, 136, 'Roca Gris', 7)}
</g>
<g font-family="${SERIF}" fill="${INK}" text-anchor="middle" letter-spacing="2.6" opacity=".9" stroke="#efdcae" stroke-width="2.2" stroke-linejoin="round" paint-order="stroke">
<text font-size="8" letter-spacing="1.8"><textPath href="#rgD" startOffset="50%">MONTES DEL DRAGÓN</textPath></text>
${label(96, 392, 'BOSQUE UMBRÍO', 8, ' transform="rotate(-8 96 392)"')}${label(286, 300, 'LOS DIENTES', 6.5, ' transform="rotate(76 286 300)"')}${label(176, 572, 'VALLE ÁMBAR', 6.5)}
</g>
<g font-family="${SERIF}" font-style="italic" fill="${SEA}" text-anchor="middle" letter-spacing="1.5" font-size="11">
<text><textPath href="#seaN" startOffset="50%">Mar de las Brumas</textPath></text><text x="346" y="272" font-size="10">Mar Sin</text><text x="346" y="285" font-size="10">Retorno</text>
<text font-size="9.5"><textPath href="#seaS" startOffset="50%">Golfo de Sal</textPath></text></g>`);

// ruta roja y ✕
add(`<path d="${smooth([[232, 202], [246, 232], [238, 262], [256, 296], [244, 332], [226, 358], [212, 396], [194, 430], [186, 466], [196, 500], [214, 520], [206, 552], [196, 580], [190, 606]])}" fill="none" stroke="${RED}" stroke-width="1.8" stroke-dasharray="4.5 3.5" stroke-linecap="round"/>`);
add(`<g transform="translate(190 614)" stroke-linecap="round"><path d="M-6-6l12 12M6-6L-6 6" stroke="#efdcae" stroke-width="5"/><path d="M-6-6l12 12M6-6L-6 6" stroke="${RED}" stroke-width="2.8"/></g>`);

// barcos
const ship = (x, y, s, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})" stroke="${INK}" stroke-width=".7" stroke-linejoin="round">
<path d="M-22 4h42l-6 9H-14z" fill="#8a5a2a"/><path d="M-22 4l-4-4h5zM20 4l5-6" fill="#8a5a2a"/><path d="M-18 7.5h34M-17 10h30" stroke-width=".45"/><path d="M-14 7.5v2.5M-8 7.5v2.5M-2 7.5v2.5M4 7.5v2.5M10 7.5v2.5" stroke-width=".4"/>
<path d="M-8 4V-28M6 4V-22M16 2V-14" stroke-width=".9"/>
<path d="M-8-26c8 2 9 9 0 12zM-8-13c10 2 11 10 0 14zM6-20c7 2 8 8 0 10zM6-9c8 2 9 8 0 11zM16-12c5 1.6 6 6 0 8z" fill="#f4e6c4"/>
<path d="M-8-26c-7 3-7 10-1 12M-8-13c-8 3-8 11-1 14" fill="#e4d2a6"/><path d="M20 4L32-6M-22 0l-8-6" stroke-width=".5"/>
<path d="M-8-28l8 2.4-8 2.4zM6-22l6 1.8-6 1.8z" fill="${RED}" stroke-width=".4"/>
<path d="M-30 13q4-3 8 0t8 0 8 0 8 0 8 0 8 0" fill="none" stroke="${SEA}" stroke-width=".9"/></g>`;
add(ship(334, 120, .9, true));
add(ship(48, 590, .62, false));

// serpiente marina (jorobas con escamas)
add(`<g transform="translate(64 108)" stroke="${INK}" stroke-width=".8" stroke-linejoin="round">
${[[0, 0, 9], [20, 2, 8], [38, 4, 6.5]].map(([x, y, r]) => `<path d="M${x - r} ${y}a${r} ${r * 1.1} 0 0 1 ${2 * r} 0z" fill="#8a8a5a"/><path d="M${x - r * .5} ${y - r * .6}l1 1.2M${x} ${y - r * .9}l1 1.2M${x + r * .5} ${y - r * .6}l1 1.2" stroke-width=".5"/><path d="M${x - r - 4} ${y}q2-2 4 0M${x + r} ${y}q2-2 4 0" fill="none" stroke="${SEA}"/>`).join('')}
<path d="M-12 1c-4-8-4-16 3-22 6-4 13-2 15 2l-3 2c-2-2-6-3-9 0-3 4-2 10 1 18z" fill="#8a8a5a"/><path d="M6-19l6 2-2 3-6-1z" fill="#8a8a5a"/><path d="M8-16l3 1" stroke="${RED}" stroke-width=".6"/>
<circle cx="1" cy="-18" r="1" fill="${INK}"/><path d="M-10-20c-6-2-8-8-5-12 1 4 3 5 5 4-1-4 1-7 4-8 0 4 1 6 3 6l-1 5z" fill="#6a6a42" stroke-width=".5"/><path d="M-10-24l-2-4M-7-24l-1-4" stroke-width=".35"/><path d="M48 4c4-1 7-5 5-9 3 2 3 7-1 10z" fill="#8a8a5a"/><path d="M-10-4c2 1 4 1 6 0M-10-9c2 1 4 1 6 0M-9-14c2 1 4 1 5 0" fill="none" stroke-width=".4"/></g>`);
// kraken (tentáculos con ventosas)
// Tentáculo: sube por fuera (c1, c2 → punta) y baja por dentro hasta la base; se estrecha hacia la punta.
const tent = (x, y, c1, c2, tip, w) => `<path d="M${x - w} ${y}C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${tip[0]} ${tip[1]}C${f(c2[0] + w * .7)} ${f(c2[1] + w * .5)} ${f(c1[0] + w * 1.4)} ${c1[1]} ${x + w} ${y}z" fill="#8a6a5a" stroke="${INK}" stroke-width=".7" stroke-linejoin="round"/>`;
add(`<g transform="translate(280 552)">
${tent(-16, 8, [-24, -8], [-2, -24], [-10, -30], 3.2)}${tent(0, 8, [0, -14], [22, -18], [14, -34], 3.6)}${tent(16, 8, [12, -4], [28, -2], [26, -16], 2.6)}
<g fill="#efdcae" opacity=".9"><circle cx="-14" cy="-6" r=".8"/><circle cx="-10" cy="-14" r=".8"/><circle cx="-6" cy="-21" r=".7"/><circle cx="6" cy="-10" r=".8"/><circle cx="11" cy="-18" r=".8"/><circle cx="14" cy="-26" r=".7"/><circle cx="20" cy="-4" r=".6"/></g>
<path d="M-26 9q3-3 6 0t6 0 6 0 6 0 6 0 6 0 6 0" fill="none" stroke="${SEA}" stroke-width=".9"/></g>`);
// otro monstruo: ballena con chorro
add(`<g transform="translate(350 156)" stroke="${INK}" stroke-width=".7" stroke-linejoin="round"><path d="M-14 4c0-8 8-12 18-10 6 1 9 4 10 8l6-5-1 7 3 4c-6 0-8-2-10-3-4 4-12 5-18 4-5-1-8-3-8-5z" fill="#9a8c6a"/><path d="M-10 6c6 2 14 1 20-3" fill="none" stroke-width=".4"/><path d="M-8 8.5c5 1 11 .5 16-2" fill="none" stroke-width=".35"/>
<circle cx="-8" cy="-1" r=".9" fill="${INK}"/><path d="M-13 3q3 2 7 1M-4 0l1 3M0-1l1 3" fill="none" stroke-width=".5"/><path d="M-6-8c-1-4-4-6-6-6M-6-8c0-4 2-6 5-7M-6-8v-6" fill="none" stroke="${SEA}" stroke-width=".8"/>
<path d="M-18 8q3-2 6 0t6 0 6 0 6 0 6 0" fill="none" stroke="${SEA}" stroke-width=".8"/></g>`);
add(`<rect width="${W}" height="${H}" fill="url(#grain)"/>`);
// manchas, foxing y aro de café
add(`<g fill="url(#blot)" opacity=".22"><ellipse cx="320" cy="140" rx="48" ry="30"/><ellipse cx="78" cy="330" rx="34" ry="52"/><ellipse cx="250" cy="610" rx="56" ry="24"/><circle cx="350" cy="430" r="20"/><ellipse cx="140" cy="60" rx="40" ry="16"/></g>`);
add(`<g>${Array.from({ length: 46 }, () => { const x = rr(20, 380), y = rr(20, 680), r = rr(.6, 3.4); return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#7a4a16" opacity="${f(rr(.12, .38) * 100) / 100}"/>`; }).join('')}</g>`);
add(`<g fill="none" stroke="#6a3a10"><circle cx="112" cy="604" r="31" stroke-width="2.6" opacity=".26" stroke-dasharray="70 6 40 12 60 8"/><circle cx="113.5" cy="603" r="29" stroke-width="1" opacity=".22"/><circle cx="110" cy="606" r="33" stroke-width=".8" opacity=".14" stroke-dasharray="30 20 50 14"/></g><circle cx="112" cy="604" r="30" fill="url(#stain)" opacity=".7"/>`);

add('</g>'); // fin del recorte del papel

// rosa de los vientos
const rose = (() => {
  const pt = (a, l, w, dark, light) => `<g transform="rotate(${a})"><path d="M0-${l}L${w}-${w}L0 0z" fill="${dark}"/><path d="M0-${l}L-${w}-${w}L0 0z" fill="${light}"/></g>`;
  const ticks = Array.from({ length: 64 }, (_, i) => { const a = i / 64 * Math.PI * 2, r1 = i % 4 ? 37 : 35; return `M${f(Math.cos(a) * r1)} ${f(Math.sin(a) * r1)}L${f(Math.cos(a) * 39)} ${f(Math.sin(a) * 39)}`; }).join('');
  return `<g transform="translate(${CR[0]} ${CR[1]})" stroke="${INK}" stroke-width=".5" stroke-linejoin="round">
<circle r="44" fill="#efdcae" opacity=".55" stroke="none"/><circle r="41" fill="none" stroke-width="1.1"/><circle r="39" fill="none"/><path d="${ticks}" fill="none" stroke-width=".45"/><circle r="34" fill="none"/>
<circle r="22" fill="none" stroke-dasharray="1.2 1.4"/>
${[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map(a => pt(a, 20, 2.4, '#6a4520', '#efdcae')).join('')}
${[45, 135, 225, 315].map(a => pt(a, 27, 3.6, '#5a6a8a', '#efdcae')).join('')}
${[0, 90, 180, 270].map(a => pt(a, 34, 5, '#2a1608', '#f4e6c4')).join('')}
<circle r="4" fill="#d8a040"/><circle r="1.6" fill="${RED}"/>
<g transform="translate(0 -44)" fill="${INK}" stroke="none"><path d="M0-20C4-15 4.6-8 1.4-1.6H-1.4C-4.6-8-4-15 0-20z"/><path d="M-1.6-2.6C-3-7-7-9.6-9.6-7.6-11.4-6-10.6-3-8.4-3.2-9.4-4.6-8.6-6.2-7-5.8-4.6-5.2-3.6-3.4-3.4-1.2z"/><path d="M1.6-2.6C3-7 7-9.6 9.6-7.6 11.4-6 10.6-3 8.4-3.2 9.4-4.6 8.6-6.2 7-5.8 4.6-5.2 3.6-3.4 3.4-1.2z"/><path d="M-5-1.8h10V.6H-5z"/><path d="M-1.4.6h2.8L2.6 4C1.2 5.4-1.2 5.4-2.6 4z"/><path d="M0-17.4V-4" stroke="#efdcae" stroke-width=".5"/></g>
<g font-family="${SERIF}" font-weight="700" fill="${INK}" stroke="none" text-anchor="middle" font-size="9"><text x="49" y="3">E</text><text x="0" y="55">S</text><text x="-49" y="3">O</text></g></g>`;
})();
add(rose);

// escala
add(`<g transform="translate(36 664)" stroke="${INK}" stroke-width=".6"><path d="M0 0h80v4H0z" fill="#efdcae"/>${[0, 20, 40, 60].map((x, i) => `<path d="M${x} 0h${10}v${i % 2 ? 4 : 2}h-10z" fill="${INK}"/><path d="M${x + 10} 2h10v2h-10z" fill="${INK}"/>`).join('')}
<g font-family="${SERIF}" font-style="italic" font-size="6.5" fill="${INK}" stroke="none"><text x="0" y="-3">0</text><text x="38" y="-3">50</text><text x="74" y="-3">100</text><text x="88" y="4.5" font-size="7">leguas</text></g></g>`);

// borde: doble línea con escala alternada y esquinas
const bx = 20, by = 20, bw = W - 40, bh = H - 40;
const chk = (x0, y0, x1, y1) => { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 12); return Array.from({ length: n }, (_, i) => i % 2 ? '' : `M${f(x0 + (x1 - x0) * i / n)} ${f(y0 + (y1 - y0) * i / n)}L${f(x0 + (x1 - x0) * (i + 1) / n)} ${f(y0 + (y1 - y0) * (i + 1) / n)}`).join(''); };
add(`<g fill="none" stroke="${INK}"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" stroke-width="1.6"/><rect x="${bx + 5}" y="${by + 5}" width="${bw - 10}" height="${bh - 10}" stroke-width=".6"/>
<path d="${chk(bx + 2.5, by + 2.5, bx + bw - 2.5, by + 2.5)}${chk(bx + 2.5, by + bh - 2.5, bx + bw - 2.5, by + bh - 2.5)}${chk(bx + 2.5, by + 2.5, bx + 2.5, by + bh - 2.5)}${chk(bx + bw - 2.5, by + 2.5, bx + bw - 2.5, by + bh - 2.5)}" stroke-width="3.2" opacity=".75"/></g>`);
add(`<g fill="${INK}" stroke="${INK}">${[[bx, by, 1, 1], [bx + bw, by, -1, 1], [bx, by + bh, 1, -1], [bx + bw, by + bh, -1, -1]].map(([x, y, sx, sy]) =>
  `<g transform="translate(${x} ${y}) scale(${sx} ${sy})"><path d="M-3-3h14v3.2H.2V11H-3z" stroke="none"/><circle cx="7" cy="7" r="2.6" fill="#b8862a" stroke-width=".6"/>
<path d="M12 4c6 0 10 3 9 7-1 3-5 3-6 0M4 12c0 6 3 10 7 9 3-1 3-5 0-6" fill="none" stroke-width=".8"/><path d="M14 2c8-2 14 0 18 4M2 14c-2 8 0 14 4 18" fill="none" stroke-width=".6"/></g>`).join('')}</g>`);

// título: cartela con cinta y letra capital iluminada
add(`<g>
<path d="M58 54c-8 0-14 6-18 14l14 2-6 10c10 0 18-4 24-10z" fill="url(#ribD)" stroke="${INK}" stroke-width=".8"/>
<path d="M342 54c8 0 14 6 18 14l-14 2 6 10c-10 0-18-4-24-10z" fill="url(#ribD)" stroke="${INK}" stroke-width=".8"/>
<path d="M66 38Q200 4 334 38L338 80Q200 46 62 80z" fill="url(#rib)" stroke="${INK}" stroke-width="1.1"/>
<path d="M70 42Q200 10 330 42M66 76Q200 42 334 76" fill="none" stroke="${INK}" stroke-width=".45"/>
<path d="M62 80L54 70 66 38M338 80L346 70 334 38" fill="#a8803e" stroke="${INK}" stroke-width=".7"/>
<g fill="none" stroke="${INK}" stroke-width=".8"><path d="M200 18c-10-10-26-10-30 0M200 18c10-10 26-10 30 0"/><path d="M170 18c-4-6 2-10 6-7M230 18c4-6-2-10-6-7"/><circle cx="200" cy="16" r="2.4" fill="#b8862a"/></g>
<g font-family="${SERIF}" font-weight="700" text-anchor="middle">
<text font-size="34" letter-spacing="7" fill="none" stroke="#f6e8c4" stroke-width="3.2" stroke-linejoin="round"><textPath href="#arcT" startOffset="50%">${TITLE}</textPath></text>
<text font-size="34" letter-spacing="7" fill="${INK}" stroke="url(#leaf)" stroke-width=".8"><textPath href="#arcT" startOffset="50%">${TITLE}</textPath></text></g>
<text x="200" y="96" font-family="${SERIF}" font-style="italic" font-size="8.5" letter-spacing="1" fill="${INK}" text-anchor="middle" stroke="#efdcae" stroke-width="2" paint-order="stroke">— ${SUB} —</text>
</g>`);

// viñeta y borde quemado encima de todo
add(`<g clip-path="url(#paper)"><rect width="${W}" height="${H}" fill="url(#vig)"/><path d="${PAPER}" fill="none" stroke="#2a1204" stroke-width="12" opacity=".25"/><path d="${PAPER}" fill="none" stroke="#2a1204" stroke-width="6" opacity=".55"/><path d="${PAPER}" fill="none" stroke="#7a4210" stroke-width="30" opacity=".1"/><path d="${PAPER}" fill="none" stroke="#7a4210" stroke-width="20" opacity=".12"/>
<g stroke-linecap="round"><path d="M200 22V678M22 233H378M22 466H378" stroke="#6a4520" stroke-width="7" opacity=".05"/><path d="M200 22V678M22 233H378M22 466H378" stroke="#5a3814" stroke-width=".9" opacity=".2"/><path d="M201.2 22V678M22 234.2H378M22 467.2H378" stroke="#fff6dc" stroke-width=".8" opacity=".35"/>
<path d="M40 120L150 60M260 560L370 640M300 300L360 250" stroke="#5a3814" stroke-width=".5" opacity=".15"/></g></g>`);

// ¿punto en tierra? (para no poner olas en tierra ni árboles en el mar): ray casting sobre la costa principal e islas
function insideLand(x, y) {
  const polys = [MAIN];
  return polys.some(poly => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; })
    || Math.hypot(x - 200, y - 50) < 150 && y < 100; // ni olas bajo el título
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMin slice">
<!-- Mapa original de MyRPG generado por tools/gen-map.mjs. Título: «${TITLE}» (cámbialo en el generador o aquí abajo). -->
<defs>${DEFS}</defs>
${out.join('\n')}
</svg>
`;
writeFileSync(new URL('../assets/map.svg', import.meta.url), svg);
console.log('assets/map.svg', (svg.length / 1024).toFixed(1), 'KB');
