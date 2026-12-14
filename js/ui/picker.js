// Pantalla «¿Quién juega hoy?»: rejilla de personajes sobre un mapa del tesoro (SVG propio, igual en todos los temas).
// v1.4: el mapa básico de v1.2, sin filtros SVG a pantalla completa (grano y desenfoque cuestan mucha memoria en móviles).
// El mapa es marcado fijo sin datos del usuario (por eso innerHTML solo para él); nombres y fotos van con h()/textContent.
import { h } from '../util.js';
import { addProfile } from '../state.js';
import { classSummary, profileList } from './format.js';
import { ring } from './decor.js';

// Borde rasgado: puntos alrededor del rectángulo con desvío pseudoaleatorio fijo (mismo mapa siempre).
function torn(x0, y0, x1, y1, step = 14, amp = 5) {
  let seed = 7;
  const R = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280 - 0.5) * 2 * amp;
  const pts = [];
  for (let x = x0; x < x1; x += step) pts.push([x, y0 + R()]);
  for (let y = y0; y < y1; y += step) pts.push([x1 + R(), y]);
  for (let x = x1; x > x0; x -= step) pts.push([x, y1 + R()]);
  for (let y = y1; y > y0; y -= step) pts.push([x0 + R(), y]);
  return 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z';
}

const INK = '#5a3a1a';
const MAIN = 'M120 150C150 110 220 120 250 150 280 175 320 160 330 200 345 245 300 270 310 310 322 355 360 370 345 420 330 470 280 460 265 500 250 545 210 580 170 560 130 540 150 500 120 480 85 455 60 420 80 380 95 345 70 320 80 280 90 240 70 200 95 175 105 165 110 158 120 150Z';
const ISLES = [
  'M40 92C60 70 96 80 92 106 89 126 60 131 47 119 37 109 31 101 40 92Z',
  'M362 468C377 480 382 520 372 560 364 590 346 600 341 580 349 550 341 510 362 468Z',
  'M300 600C316 592 334 600 330 614 326 628 304 630 296 620 290 612 292 604 300 600Z',
];
const ISLETS = [[58, 616, 9, 5, 20], [378, 330, 6, 4, -30], [28, 440, 7, 4, 60], [204, 640, 8, 4, 0], [70, 138, 4, 3, 10], [330, 588, 3, 2, 0], [352, 300, 4, 2, 40]];
const coast = (d, c) => `<path d="${d}" fill="rgba(255,240,200,.28)" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>` +
  `<path d="${d}" transform="translate(${c[0]} ${c[1]}) scale(1.05) translate(${-c[0]} ${-c[1]})" fill="none" stroke="#7a5a30" stroke-width=".7" stroke-dasharray="2 3" opacity=".7"/>`;
const use = (id, pts) => pts.map(([x, y, s = 1]) => `<use href="#${id}" transform="translate(${x} ${y}) scale(${s})"/>`).join('');
const WAVE = 'M0 0q3-3 6 0t6 0';

const MAP = `<svg class="pk-map" viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs>
<radialGradient id="pkPaper" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#f2deae"/><stop offset=".6" stop-color="#e0c088"/><stop offset="1" stop-color="#b98a4a"/></radialGradient>
<radialGradient id="pkVig" cx=".5" cy=".5" r=".7"><stop offset=".55" stop-color="#2a1606" stop-opacity="0"/><stop offset="1" stop-color="#2a1606" stop-opacity=".55"/></radialGradient>
<radialGradient id="pkStain"><stop offset="0" stop-color="#8a5a20" stop-opacity=".16"/><stop offset="1" stop-color="#8a5a20" stop-opacity="0"/></radialGradient>
<g id="pk-mt"><path d="M-8 6L0-7 8 6" fill="#ecd7a6" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/><path d="M0-7l-2 5 2 2-1.5 6M-4 1l2 1" fill="none" stroke="${INK}" stroke-width=".6"/></g>
<g id="pk-tr"><path d="M0-7L4 1H-4z" fill="#a89a62" stroke="#4a3a1a" stroke-width=".7" stroke-linejoin="round"/><path d="M0-3.5L3 2H-3z" fill="#a89a62" stroke="#4a3a1a" stroke-width=".7" stroke-linejoin="round"/><path d="M0 2v2.5" stroke="#4a3a1a" stroke-width=".8"/></g>
<path id="pk-wv" d="${WAVE}" fill="none" stroke="#7a5a30" stroke-width=".8" stroke-linecap="round"/>
</defs>
<rect width="400" height="700" fill="#1e1208"/>
<path d="${torn(10, 10, 390, 690)}" fill="none" stroke="#5a3210" stroke-width="10" stroke-opacity=".35"/><path d="${torn(10, 10, 390, 690)}" fill="#5a3210"/>
<path d="${torn(12, 12, 388, 688)}" fill="url(#pkPaper)" stroke="#6a3c14" stroke-width="2"/>
<g fill="url(#pkStain)"><ellipse cx="300" cy="140" rx="40" ry="26"/><ellipse cx="90" cy="300" rx="30" ry="44"/><ellipse cx="250" cy="600" rx="50" ry="22"/><circle cx="340" cy="420" r="16"/></g>
<g fill="none" stroke="#6a4520"><rect x="26" y="26" width="348" height="648" stroke-width="1.6"/><rect x="31" y="31" width="338" height="638" stroke-width=".6"/></g>
<g fill="#6a4520">${[[26, 26, 1, 1], [374, 26, -1, 1], [26, 674, 1, -1], [374, 674, -1, -1]].map(([x, y, sx, sy]) =>
  `<g transform="translate(${x} ${y}) scale(${sx} ${sy})"><path d="M0 0l7 0 0 7z"/><path d="M9 3c6 0 8 4 5 6M3 9c0 6 4 8 6 5" fill="none" stroke="#6a4520" stroke-width=".8"/></g>`).join('')}</g>
<g>${use('pk-wv', [[60, 230], [52, 520], [330, 120], [362, 250], [300, 540], [140, 620], [230, 90], [40, 340], [250, 660]])}</g>
${coast(MAIN, [205, 350])}${ISLES.map((d, i) => coast(d, [[64, 103], [360, 535], [312, 613]][i])).join('')}
<g fill="rgba(255,240,200,.3)" stroke="${INK}" stroke-width="1">${ISLETS.map(([x, y, rx, ry, r]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${x} ${y})"/>`).join('')}</g>
<g>${use('pk-mt', [[190, 300, 1.2], [210, 292, 1.5], [228, 304, 1.1], [150, 400], [166, 394, 1.2], [280, 214], [64, 98, .7]])}</g>
<g>${use('pk-tr', [[140, 200], [150, 206], [132, 212], [260, 380], [272, 386], [254, 392], [200, 470], [212, 476], [108, 300], [300, 430], [364, 520]])}</g>
<g transform="translate(118 432)" stroke="${INK}" stroke-width=".9" fill="#ecd7a6"><path d="M0 0h12v-9h-12z"/><path d="M0-9v-3h3v2h2v-2h2v2h2v-2h3v3"/><path d="M5 0v-4a1 1 0 0 1 2 0v4"/></g>
<path d="M150 540C130 520 175 505 160 482 145 460 110 470 112 440 114 410 160 420 172 392 184 364 140 350 150 320 160 290 214 300 236 270 254 246 214 228 232 204" fill="none" stroke="#a3201b" stroke-width="2.2" stroke-dasharray="5 4" stroke-linecap="round"/>
<path d="M226 192l12 12M238 192l-12 12" stroke="#a3201b" stroke-width="3" stroke-linecap="round"/>
<g transform="translate(320 96)"><circle r="34" fill="rgba(255,244,214,.35)" stroke="${INK}" stroke-width="1.2"/><circle r="29" fill="none" stroke="${INK}" stroke-width=".5"/><circle r="12" fill="none" stroke="${INK}" stroke-width=".5" stroke-dasharray="1.5 1.5"/>
<g stroke="${INK}" stroke-width=".6" stroke-linejoin="round">${[0, 90, 180, 270].map(a => `<g transform="rotate(${a})"><path d="M0-30L4-4 0 0z" fill="#3a2410"/><path d="M0-30L-4-4 0 0z" fill="#f4e4bc"/></g>`).join('')}
${[45, 135, 225, 315].map(a => `<g transform="rotate(${a})"><path d="M0-19L2.6-2.6 0 0z" fill="#f4e4bc"/><path d="M0-19L-2.6-2.6 0 0z" fill="#8a5a20"/></g>`).join('')}</g>
<circle r="2" fill="#a3201b"/><text y="-37" text-anchor="middle" font-family="Georgia,serif" font-size="10" font-weight="700" fill="${INK}">N</text></g>
<g transform="translate(46 566)" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"><path d="M-4 22h52l-8 9H6z" fill="#8a5a2a"/><path d="M14 22V-6M32 22V0" stroke-width="1.1"/>
<path d="M14-4c9 3 9 19 0 22zM32 2c7 3 7 14 0 17z" fill="#f4e6c4"/><path d="M14-4c-8 4-9 18-1 22z" fill="#eadab0"/><path d="M14-6l8 2-8 2z" fill="#a3201b"/><path d="M48 22l8-6" /><path d="M-8 33q4-3 8 0t8 0M44 34q4-3 8 0t8 0" fill="none" stroke="#7a5a30" stroke-width=".8"/></g>
<g font-family="Georgia,serif" font-style="italic" font-size="12" fill="${INK}" opacity=".85"><text x="38" y="160">Isla del Cuervo</text><text x="262" y="500">Mar de Ámbar</text><text x="176" y="270" font-size="10">Picos del Alba</text></g>
<rect width="400" height="700" fill="url(#pkVig)"/>
</svg>`;

// Abre la pantalla. onPick(id) recibe el personaje elegido (o el recién creado); la pantalla se cierra antes.
// Devuelve false (y no abre nada) si no habría ningún botón: solo lectura sin personajes usables.
export function openPicker(ctx, onPick, { readOnly = false } = {}) {
  if (readOnly && !profileList(ctx.db).length) return false;
  document.getElementById('picker')?.remove();
  const behind = [...document.querySelectorAll('body > header, body > main, body > nav')];
  const close = id => { wrap.remove(); document.body.classList.remove('picking'); behind.forEach(el => { el.inert = false; }); onPick(id); };
  const tile = p => {
    const name = p.info?.nombre || 'Sin nombre';
    const face = p.photo ? h('img', { src: p.photo, alt: '' }) : h('span', { class: 'pk-ini', 'aria-hidden': 'true' }, [...name.trim()][0]?.toUpperCase() || '?');
    return h('button', { type: 'button', class: 'pk-it', 'aria-label': `${name}, ${classSummary(p)}`, onclick: () => close(p.id) },
      h('span', { class: 'pk-ring', dataset: { theme: p.theme || 'forja' } }, face, ring(p.theme)),
      h('span', { class: 'pk-name' }, name), h('small', { class: 'pk-cls' }, classSummary(p)));
  };
  const wrap = h('div', { id: 'picker', class: 'picker', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pk-title' },
    h('div', { class: 'pk-body' },
      h('h1', { id: 'pk-title' }, '¿Quién juega hoy?'),
      h('div', { class: 'pk-grid' }, ...profileList(ctx.db).map(tile),
        readOnly ? null : h('button', { type: 'button', class: 'pk-it pk-new', onclick: () => { addProfile(ctx.db, 'Nuevo personaje'); close(ctx.db.activeId); } },
          h('span', { class: 'pk-ring', 'aria-hidden': 'true' }, '+'), h('span', { class: 'pk-name' }, 'Nuevo')))));
  wrap.insertAdjacentHTML('afterbegin', MAP);
  behind.forEach(el => { el.inert = true; });
  document.body.classList.add('picking'); // lo de detrás deja de pintarse y animarse (memoria en móviles)
  document.body.append(wrap);
  wrap.querySelector('.pk-it')?.focus();
  return true;
}
