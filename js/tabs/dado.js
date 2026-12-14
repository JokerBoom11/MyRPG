// Pestaña Dado: dado grande con material por tema, fila de dados, modificador e historial.
// El SVG es marcado propio sin datos del usuario (por eso se usa innerHTML solo ahí).
import { h } from '../util.js';
import { rollWith, pushHistory, cryptoRng } from '../dice.js';
import { keypad } from '../ui/stat.js';
import { statView, rollText, natural, signed } from '../ui/format.js';

const THEMES = ['forja', 'infernal', 'arcano', 'celestial', 'runa', 'obsidiana', 'dragon', 'muerte'];
const SIDES = [4, 6, 8, 10, 12, 20, 100];
const QUICK = [['init', 'Iniciativa'], ['fort', 'Fort.'], ['ref', 'Ref.'], ['vol', 'Vol.']];

// Geometría en una caja 100×100: contorno, caras visibles y centro del número.
const polar = (deg, r) => [50 + r * Math.cos(deg * Math.PI / 180), 50 + r * Math.sin(deg * Math.PI / 180)];
const d10 = (() => {
  const T = [50, 4], R = [94, 50], B = [50, 96], L = [6, 50], FL = [26, 60], FR = [74, 60], FB = [50, 74];
  return { outline: [T, R, B, L], faces: [[T, FR, FB, FL], [T, FL, L], [T, R, FR], [L, FL, FB, B], [FR, R, B, FB]], text: [50, 45] };
})();
const SHAPES = {
  20: (() => {
    const T = [50, 4], UR = [89.8, 27], LR = [89.8, 73], B = [50, 96], LL = [10.2, 73], UL = [10.2, 27], A = [50, 24], Bv = [75, 66], C = [25, 66];
    return { outline: [T, UR, LR, B, LL, UL],
      faces: [[A, Bv, C], [T, UL, A], [T, A, UR], [UL, C, A], [A, Bv, UR], [UR, Bv, LR], [LR, Bv, B], [C, Bv, B], [LL, C, B], [UL, LL, C]], text: [50, 53] };
  })(),
  4: (() => {
    const T = [50, 5], R = [95, 88], L = [5, 88], t = [50, 36], r = [73, 77], l = [27, 77];
    return { outline: [T, R, L], faces: [[t, r, l], [T, t, l, L], [T, R, r, t], [L, l, r, R]], text: [50, 63] };
  })(),
  6: (() => {
    const a = [8, 28], b = [72, 28], c = [72, 92], d = [8, 92], e = [28, 8], f = [92, 8], g = [92, 72];
    return { outline: [a, e, f, g, c, d], faces: [[a, b, c, d], [a, e, f, b], [b, f, g, c]], text: [40, 60] };
  })(),
  8: (() => {
    const T = [50, 4], R = [93, 50], B = [50, 96], L = [7, 50], FL = [24, 66], FR = [76, 66];
    return { outline: [T, R, B, L], faces: [[T, FR, FL], [T, FL, L], [T, R, FR], [L, FL, B], [FL, FR, B], [FR, R, B]], text: [50, 47] };
  })(),
  10: d10,
  12: (() => {
    const O = Array.from({ length: 10 }, (_, j) => polar(-90 + 36 * j, 47));
    const I = Array.from({ length: 5 }, (_, i) => polar(-90 + 72 * i, 25));
    return { outline: O, faces: [I, ...I.map((p, i) => [p, O[2 * i], O[2 * i + 1], O[(2 * i + 2) % 10], I[(i + 1) % 5]])], text: [50, 52] };
  })(),
  100: d10,
};

const pts = list => list.map(p => p.map(n => +n.toFixed(1)).join(',')).join(' ');
// Luz desde arriba a la izquierda: >0 cara iluminada, <0 en sombra.
const shade = face => {
  const cx = face.reduce((s, p) => s + p[0], 0) / face.length - 50, cy = face.reduce((s, p) => s + p[1], 0) / face.length - 50;
  return (cx * -0.55 + cy * -0.83) / 45;
};

// Decoración por tema dentro del dado (recortada a su contorno).
const DECOR = {
  forja: `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M16 30l8 6-3 7 8 5M72 18l-4 9 6 5-2 8M28 80l7-6 6 3 5-7M82 60l-7 4 2 7M48 9l-2 8 4 4" stroke="#ff5a0a" stroke-width="2.6" opacity=".5"/><path d="M16 30l8 6-3 7 8 5M72 18l-4 9 6 5-2 8M28 80l7-6 6 3 5-7M82 60l-7 4 2 7M48 9l-2 8 4 4" stroke="#ffd36b" stroke-width=".8"/></g>`,
  infernal: `<path d="M0 0H100V20c-4 0-5 3-8 3-2 0-2 10-5 10s-3-10-5-10h-9c-3 0-2 16-5 16s-3-16-5-16H52c-2 0-2 6-4 6s-2-6-4-6H33c-3 0-2 12-5 12s-3-12-5-12H12c-3 0-3 4-6 4S3 20 0 20z" fill="url(#dz-blood)"/><g fill="#c3120f"><ellipse cx="72.5" cy="40" rx="2.2" ry="2.8"/><ellipse cx="28" cy="36" rx="2" ry="2.6"/><ellipse cx="87" cy="34" rx="1.6" ry="2.1"/></g><g fill="#ffb0a8" opacity=".6"><ellipse cx="71.8" cy="39" rx=".7" ry="1"/><ellipse cx="27.3" cy="35" rx=".6" ry=".9"/></g><path d="M8 8c10-3 24-2 30 1M60 6c9-2 20-1 28 2" stroke="#ff8a80" stroke-width=".8" fill="none" opacity=".45"/>`,
  arcano: `<circle cx="50" cy="54" r="36" fill="url(#dz-arcglow)"/><path d="M18 28L44 56M62 16l9 32M28 84l24-20M84 70L64 58" stroke="#f0e0ff" stroke-width=".5" opacity=".4" fill="none"/><g fill="#fff"><path d="M24 40l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/><path d="M78 34l.8 2.4 2.4.8-2.4.8-.8 2.4-.8-2.4-2.4-.8 2.4-.8z"/><path d="M66 82l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/></g>`,
  celestial: `<path d="M16 30L30 22 44 14M60 86l14-10 10-14" stroke="#cfe0ff" stroke-width=".4" opacity=".45" fill="none"/><g fill="#fff"><circle cx="16" cy="30" r="1.1"/><circle cx="30" cy="22" r=".8"/><circle cx="44" cy="14" r="1.2"/><circle cx="60" cy="86" r="1"/><circle cx="74" cy="76" r=".8"/><circle cx="84" cy="62" r="1.2"/><circle cx="80" cy="30" r=".6"/><circle cx="22" cy="72" r=".7"/><circle cx="36" cy="88" r=".5"/><circle cx="68" cy="12" r=".5"/><circle cx="12" cy="52" r=".5"/><circle cx="90" cy="46" r=".6"/></g><path d="M78 20l1.1 4.4 4.4 1.1-4.4 1.1-1.1 4.4-1.1-4.4-4.4-1.1 4.4-1.1z" fill="#fff" opacity=".9"/>`,
  runa: `<rect width="100" height="100" fill="#000" filter="url(#dz-grain)"/><g fill="none" stroke-linecap="round"><path d="M20 40v13M20 40l5 3-5 3 5 7M80 38v13M76 41l8 8M84 41l-8 8" stroke="#2fd0a0" stroke-width="2.4" opacity=".35"/><path d="M20 40v13M20 40l5 3-5 3 5 7M80 38v13M76 41l8 8M84 41l-8 8" stroke="#bfffe8" stroke-width=".8"/></g><path d="M0 100V80c6-6 10-2 14-5 4-5 9-3 12 1 4-4 9-5 12 0 3-3 8-2 10 2 5-4 9-3 12 1 4-5 10-4 13 0 4-3 9-2 11 1 3-2 5-1 6 0V100z" fill="url(#dz-moss)" filter="url(#dz-fuzz)"/><g fill="#3f8a4a" filter="url(#dz-fuzz)"><circle cx="12" cy="28" r="4"/><circle cx="88" cy="26" r="3.4"/><circle cx="50" cy="6" r="3"/></g><g fill="#eaff9a"><circle cx="30" cy="84" r=".8"/><circle cx="66" cy="88" r=".7"/></g>`,
  obsidiana: `<path d="M-10 42L42 -10H56L-10 56z" fill="#fff" opacity=".28"/><path d="M-10 64L64 -10H68L-10 68z" fill="#fff" opacity=".18"/><path d="M36 110L110 36V46L46 110z" fill="#fff" opacity=".12"/>`,
  // Dracónico: escamas de dragón con brillo de oro y vetas de brasa
  dragon: `<rect width="100" height="100" fill="url(#dz-scales)"/><circle cx="50" cy="100" r="48" fill="url(#dz-ember)"/><path d="M14 62l9 4 4 10M86 40l-8 6-2 9M40 86l8-5 8 3" stroke="#ff7a1a" stroke-width="1.2" fill="none" opacity=".55"/><path d="M-10 40L40 -10H50L-10 50z" fill="#ffd890" opacity=".16"/>`,
  // Muerte: hueso con poros, grietas finas y un resplandor verde desde abajo
  muerte: `<circle cx="50" cy="104" r="46" fill="url(#dz-toxic)"/><g fill="#6a604a" opacity=".45"><circle cx="22" cy="34" r=".9"/><circle cx="27" cy="38" r=".6"/><circle cx="74" cy="28" r=".8"/><circle cx="70" cy="70" r=".7"/><circle cx="30" cy="74" r=".9"/><circle cx="80" cy="56" r=".6"/><circle cx="58" cy="16" r=".7"/></g><path d="M18 22l6 6-2 5 5 4M80 74l-5-3-1-6-5-2M60 88l-3-5 3-4" stroke="#4a4232" stroke-width=".6" fill="none" opacity=".6"/><path d="M-10 36L36 -10H44L-10 44z" fill="#fff" opacity=".22"/>`,
};

let clipN = 0;
// Marcado SVG de un dado. detail=false en los iconos pequeños.
function dieSvg(sides, detail) {
  const s = SHAPES[sides], id = `dz-clip-${++clipN}`, out = pts(s.outline);
  const base = THEMES.map(t => `<polygon class="dz dz-${t}" points="${out}" fill="url(#dz-m-${t})"/>`).join('');
  const faces = s.faces.map(f => {
    const k = shade(f);
    return `<polygon points="${pts(f)}" class="${k > 0 ? 'fl' : 'fd'}" fill-opacity="${(Math.abs(k) * (k > 0 ? 0.34 : 0.5)).toFixed(2)}"/>`;
  }).join('');
  const decor = detail ? `<g clip-path="url(#${id})">${THEMES.map(t => `<g class="dz dz-${t}">${DECOR[t]}</g>`).join('')}<circle cx="30" cy="24" r="22" fill="url(#dz-spec)" class="spec"/></g>` : '';
  const edges = s.faces.map(f => `<polygon points="${pts(f)}"/>`).join('');
  return `<svg class="die-svg" viewBox="-2 -2 104 104" aria-hidden="true" focusable="false"><clipPath id="${id}"><polygon points="${out}"/></clipPath>${base}<g class="facets">${faces}</g>${decor}<g class="die-edge">${edges}</g><polygon class="die-rim" points="${out}"/></svg>`;
}

// Gradientes y filtros compartidos (una vez por render de la pestaña).
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<radialGradient id="dz-m-forja" cx=".5" cy=".9" r=".95"><stop offset="0" stop-color="#ffb02e"/><stop offset=".28" stop-color="#d8400a"/><stop offset=".62" stop-color="#5a1606"/><stop offset="1" stop-color="#1e0904"/></radialGradient>
<linearGradient id="dz-m-infernal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a0a08"/><stop offset=".55" stop-color="#2a0303"/><stop offset="1" stop-color="#120101"/></linearGradient>
<linearGradient id="dz-m-arcano" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6d0ff"/><stop offset=".4" stop-color="#9b5cff"/><stop offset="1" stop-color="#2e0a66"/></linearGradient>
<radialGradient id="dz-m-celestial" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="#3a5aa8"/><stop offset=".6" stop-color="#16224a"/><stop offset="1" stop-color="#070b1c"/></radialGradient>
<linearGradient id="dz-m-runa" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#a3a89c"/><stop offset=".6" stop-color="#626a60"/><stop offset="1" stop-color="#343a31"/></linearGradient>
<linearGradient id="dz-m-obsidiana" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2b8"/><stop offset=".3" stop-color="#f0c45a"/><stop offset=".55" stop-color="#b07a1e"/><stop offset=".75" stop-color="#e8b44a"/><stop offset="1" stop-color="#6a420e"/></linearGradient>
<radialGradient id="dz-m-dragon" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#b8281a"/><stop offset=".45" stop-color="#5a0a06"/><stop offset="1" stop-color="#160201"/></radialGradient>
<linearGradient id="dz-m-muerte" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fbf6e4"/><stop offset=".45" stop-color="#ddd3b4"/><stop offset=".8" stop-color="#a89d7e"/><stop offset="1" stop-color="#6e6650"/></linearGradient>
<pattern id="dz-scales" width="10" height="8" patternUnits="userSpaceOnUse"><path d="M0 4a5 4 0 0 0 10 0M-5 8a5 4 0 0 0 10 0M5 8a5 4 0 0 0 10 0M-5 0a5 4 0 0 0 10 0M5 0a5 4 0 0 0 10 0" fill="none" stroke="#ff9a4a" stroke-width=".6" opacity=".38"/><path d="M1.5 5.2a3.6 2.6 0 0 0 7 0" fill="none" stroke="#ffd890" stroke-width=".35" opacity=".25"/></pattern>
<radialGradient id="dz-ember"><stop offset="0" stop-color="#ff7a1a" stop-opacity=".55"/><stop offset="1" stop-color="#ff3a00" stop-opacity="0"/></radialGradient>
<radialGradient id="dz-toxic"><stop offset="0" stop-color="#7dff5a" stop-opacity=".38"/><stop offset="1" stop-color="#7dff5a" stop-opacity="0"/></radialGradient>
<linearGradient id="dz-blood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a0000"/><stop offset=".6" stop-color="#9a0a08"/><stop offset="1" stop-color="#d81812"/></linearGradient>
<radialGradient id="dz-arcglow"><stop offset="0" stop-color="#f6ecff" stop-opacity=".75"/><stop offset=".45" stop-color="#b47cff" stop-opacity=".35"/><stop offset="1" stop-color="#b47cff" stop-opacity="0"/></radialGradient>
<linearGradient id="dz-moss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fbf6a"/><stop offset=".5" stop-color="#3f8a4a"/><stop offset="1" stop-color="#1d4a26"/></linearGradient>
<radialGradient id="dz-spec"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<filter id="dz-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.3 0 0 0 -.5"/></filter>
<filter id="dz-fuzz" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".35" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>
</defs></svg>`;

// Llamas del boceto v5 (detrás del dado de Forja).
const FLAMES = `<svg viewBox="0 0 190 46" preserveAspectRatio="none" aria-hidden="true"><defs>
<linearGradient id="dz-fo" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#b81800"/><stop offset=".45" stop-color="#ff5a0a" stop-opacity=".9"/><stop offset="1" stop-color="#ff9a1f" stop-opacity="0"/></linearGradient>
<linearGradient id="dz-fm" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff7a12"/><stop offset=".6" stop-color="#ffb02e" stop-opacity=".9"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></linearGradient></defs>
<path d="M0 46C6 34 10 30 14 18c4 10 2 14 8 6 2 10 10 14 6 22 6-14 12-16 14-30 6 12 4 20 12 14 0 10 6 12 4 16 6-10 10-12 10-26 8 14 8 22 14 16 2 8-2 12 0 14 6-10 12-12 12-26 6 10 10 18 10 26 4-8 8-10 10-18 5 8 4 14 8 18 4-10 8-12 8-22 7 10 8 18 10 22 2-6 6-8 6-14 4 6 5 10 4 14z" fill="url(#dz-fo)"/>
<path d="M10 46c4-8 6-12 8-20 4 8 4 12 8 8 0 6 4 8 2 12 4-8 8-10 8-20 6 10 6 16 10 20 2-6 6-10 6-18 6 10 6 14 6 18 4-8 8-10 8-20 6 10 6 16 8 20 4-6 6-8 6-14 6 8 6 10 6 14 4-8 6-10 6-18 6 8 6 14 6 18 2-4 4-6 4-10 4 4 4 8 4 10z" fill="url(#dz-fm)"/></svg>`;
const STAR = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0l1.6 8.4L20 10l-8.4 1.6L10 20l-1.6-8.4L0 10l8.4-1.6z" fill="currentColor"/></svg>';
// Grietas de la pifia (encima del dado, sin girar).
const CRACK = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M12 30l10 6 2 8 9 3M24 44l-6 6M88 34l-9 5-2 7-8 2M79 39l4 7M30 88l6-8 8-1 3-6M36 80l-6-2M74 84l-4-8-7-2" stroke="#120a06" stroke-width="2.4"/><path d="M12 30l10 6 2 8 9 3M88 34l-9 5-2 7-8 2M30 88l6-8 8-1 3-6M74 84l-4-8-7-2" stroke="#fff" stroke-width=".6" opacity=".35" transform="translate(.8 .8)"/></g></svg>';
const GLYPHS = 'ᚠᚱᛟᚦᛉᛗᚨᛞ';
const RING = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="currentColor"><circle cx="50" cy="50" r="47" stroke-width=".6"/><circle cx="50" cy="50" r="42" stroke-width=".4" stroke-dasharray="2 3"/><path d="M50 3L91 73H9z" stroke-width=".5"/><path d="M50 97L9 27H91z" stroke-width=".5"/></g></svg>';

// Capa de efectos de fondo: ≤10 partículas por tema.
function backFx() {
  const svg = markup => { const s = h('span'); s.innerHTML = markup; return s.firstElementChild; };
  const parts = (n, cls, place) => Array.from({ length: n }, (_, i) => h('i', { class: cls, style: place(i) }));
  return h('div', { class: 'dz-back', 'aria-hidden': 'true' },
    h('div', { class: 'dz-halo' }),
    h('div', { class: 'dz dz-forja dz-dragon dz-fire' }, svg(FLAMES)),
    ...parts(6, 'dz dz-forja dz-dragon dz-ember', i => `left:${22 + i * 11}%;--dx:${[-8, 6, -4, 10, -6, 4][i]}px;animation-delay:${(i * 0.43).toFixed(2)}s`),
    ...parts(2, 'dz dz-infernal dz-drop', i => `left:${[50, 47][i]}%;animation-delay:${i * 1.7}s`),
    h('div', { class: 'dz dz-arcano dz-ring' }, svg(RING)),
    ...parts(6, 'dz dz-arcano dz-spark', i => `left:${18 + i * 13}%;--dx:${[6, -6, 4, -8, 8, -4][i]}px;animation-delay:${(i * 0.5).toFixed(2)}s`),
    ...parts(8, 'dz dz-celestial dz-star', i => `left:${[6, 88, 14, 80, 4, 92, 24, 70][i]}%;top:${[10, 14, 70, 76, 40, 46, 2, 90][i]}%;animation-delay:${(i * 0.37).toFixed(2)}s`).map(e => (e.innerHTML = STAR, e)),
    ...parts(3, 'dz dz-runa dz-fly', i => `left:${[12, 82, 70][i]}%;top:${[64, 30, 82][i]}%;animation-delay:${i * 1.9}s`),
    ...parts(4, 'dz dz-muerte dz-mist', i => `left:${[-10, 40, 10, 55][i]}%;top:${[58, 66, 20, 30][i]}%;animation-delay:${-i * 2.2}s`),
    ...parts(3, 'dz dz-muerte dz-mote', i => `left:${[20, 74, 60][i]}%;animation-delay:${i * 1.3}s`),
    ...parts(2, 'dz dz-obsidiana dz-glint', i => `left:${[18, 80][i]}%;top:${[16, 66][i]}%;animation-delay:${i * 1.5}s`).map(e => (e.innerHTML = STAR, e)));
}

// Estado de la sesión (no se guarda): dado elegido y modificador.
const sel = { sides: 20, quick: null, free: 0 };

export function render(root, ctx) {
  const c = ctx.char;
  const history = () => {
    if (!c.dice || typeof c.dice !== 'object' || !Array.isArray(c.dice.history)) ctx.set('dice', { history: [] });
    return c.dice.history.filter(e => e && typeof e === 'object' && Number.isFinite(e.total));
  };
  const quickVal = k => Number(statView(ctx.derived?.[k]).value) || 0;
  const mod = () => (sel.quick ? quickVal(sel.quick) : sel.free);
  const modLabel = () => (sel.quick ? QUICK.find(q => q[0] === sel.quick)[1] : '');

  const defs = h('div', { class: 'dz-defs' }); defs.innerHTML = DEFS;
  const num = h('span', { class: 'die-num', 'aria-hidden': 'true' });
  const rot = h('span', { class: 'die-rot' });
  const crack = h('span', { class: 'die-crack', 'aria-hidden': 'true' }); crack.innerHTML = CRACK;
  const dieBtn = h('button', { type: 'button', class: 'die-btn', onclick: () => roll(sel.sides) }, rot, crack);
  const stage = h('div', { class: 'die-stage' }, backFx(), dieBtn);
  const total = h('b', { class: 'die-total' });
  const brk = h('span', { class: 'die-brk' });
  const tag = h('span', { class: 'die-tag' });
  const live = h('p', { class: 'sr-only', 'aria-live': 'polite' });
  const histList = h('ol', { class: 'dh-list' });
  const clearBtn = h('button', { type: 'button', class: 'btn-sm', onclick: () => {
    if (!confirm('¿Borrar el historial de tiradas?')) return;
    ctx.set('dice.history', []); paintHistory();
  } }, 'Borrar historial');

  const shape = sides => {
    rot.innerHTML = dieSvg(sides, true);
    rot.append(num);
    const [x, y] = SHAPES[sides].text;
    num.style.left = `${x}%`; num.style.top = `${y}%`;
    dieBtn.setAttribute('aria-label', `Tirar d${sides}`);
    for (const b of row.children) b.setAttribute('aria-pressed', String(Number(b.dataset.sides) === sides));
  };

  const show = e => {
    const nat = e ? natural(e) : null;
    stage.classList.toggle('crit', nat === 'crit');
    stage.classList.toggle('fumble', nat === 'fumble');
    num.textContent = e ? e.die : '';
    num.classList.toggle('long', !!e && e.die >= 100);
    total.textContent = e ? signed(e.total).replace('+', '') : '—';
    brk.textContent = e ? (e.label ? `${e.label}: ` : '') + rollText(e) : 'Toca el dado para tirar';
    tag.textContent = nat === 'crit' ? '¡Crítico! 20 natural' : nat === 'fumble' ? 'Pifia: 1 natural' : '';
    tag.className = 'die-tag' + (nat ? ' ' + nat : '');
    tag.hidden = !nat;
  };

  // Efectos de la tirada (estela, chispas, anillo, oro del 20 y humo del 1): solo transform/opacity y se quitan al acabar.
  // Sin efectos o con «reducir movimiento» no se crean: el resultado aparece sin más.
  let fxTimer = 0;
  const clearFx = () => { clearTimeout(fxTimer); stage.querySelectorAll('.dz-burst,.die-ghost').forEach(e => e.remove()); };
  const fx = nat => {
    clearFx();
    if (document.documentElement.dataset.fx === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ghosts = [1, 2].map(k => { const g = rot.cloneNode(true); g.className = `die-rot die-ghost g${k}`; g.querySelector('.die-num')?.remove();
      g.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); // sin ids duplicados; el clip sigue apuntando al del dado real
      g.addEventListener('animationend', e => { if (e.target === g && e.animationName === 'dz-ghost') g.remove(); });
      return g; });
    rot.before(...ghosts);
    const n = nat === 'crit' ? 30 : 22, R = Math.random;
    stage.append(h('div', { class: 'dz-burst' + (nat ? ' ' + nat : ''), 'aria-hidden': 'true' },
      nat === 'crit' ? h('i', { class: 'dz-rays' }) : null,
      h('i', { class: 'dz-wave' }),
      ...(nat === 'fumble' ? [-30, -12, 8, 26, 0].map((x, i) => h('i', { class: 'dz-smoke', style: `--x:${x}px;animation-delay:${.7 + i * .08}s` })) : []),
      ...Array.from({ length: n }, (_, i) => h('i', { class: 'dz-pt', dataset: { g: GLYPHS[i % GLYPHS.length] },
        style: `--a:${(i / n * 360 + R() * 12).toFixed(1)}deg;--d:${(70 + R() * 60).toFixed(0)}px;animation-delay:${(.68 + R() * .08).toFixed(2)}s` }))));
    fxTimer = setTimeout(clearFx, 2200);
  };

  const roll = sides => {
    if (sides !== sel.sides) { sel.sides = sides; shape(sides); }
    const e = { ...rollWith(sides, mod(), cryptoRng), ...(modLabel() ? { label: modLabel() } : {}) };
    ctx.set('dice.history', pushHistory(history(), e, 20));
    show(e);
    stage.classList.remove('rolling'); void stage.offsetWidth; stage.classList.add('rolling');
    fx(natural(e));
    live.textContent = `${e.label ? e.label + ', ' : ''}d${sides}: ${e.total}${tag.textContent ? '. ' + tag.textContent : ''}`;
    paintHistory();
  };

  const row = h('div', { class: 'dice-row' }, ...SIDES.map(s => {
    const b = h('button', { type: 'button', class: 'dice-pick', dataset: { sides: s }, 'aria-label': `Tirar d${s}`, onclick: () => roll(s) });
    b.innerHTML = dieSvg(s, false);
    b.append(h('span', {}, s === 100 ? 'd%' : `d${s}`));
    return b;
  }));

  const freeBtn = h('button', { type: 'button', class: 'mod-free', onclick: async () => {
    const v = await keypad({ title: 'Modificador de la tirada', value: sel.free || '', allowSign: true });
    if (v === undefined) return;
    sel.free = v ?? 0; sel.quick = null; paintMods();
  } });
  const quickBtns = QUICK.map(([k, label]) => h('button', { type: 'button', class: 'mod-q', onclick: () => {
    sel.quick = sel.quick === k ? null : k; paintMods();
  } }, h('small', {}, label), h('b', { dataset: { q: k } })));
  const paintMods = () => {
    freeBtn.replaceChildren(h('small', {}, 'Modificador'), h('b', {}, signed(mod()) || '0'));
    freeBtn.setAttribute('aria-label', `Modificador ${signed(mod()) || '0'}. Cambiar`);
    quickBtns.forEach((b, i) => {
      const k = QUICK[i][0];
      b.querySelector('b').textContent = signed(quickVal(k)) || '0';
      b.setAttribute('aria-pressed', String(sel.quick === k));
    });
  };

  const paintHistory = () => {
    const list = history();
    histList.replaceChildren(...list.map(e => {
      const nat = natural(e);
      return h('li', { class: nat ? nat : null },
        h('span', { class: 'dh-brk' }, (e.label ? `${e.label}: ` : '') + rollText(e)),
        nat && h('span', { class: 'dh-tag' }, nat === 'crit' ? 'Crítico' : 'Pifia'),
        h('b', {}, signed(e.total).replace('+', '')));
    }));
    if (!list.length) histList.append(h('li', { class: 'dh-empty' }, 'Aún no hay tiradas.'));
    clearBtn.disabled = !list.length;
  };

  root.replaceChildren(
    defs,
    h('section', { class: 'box pad dice' }, stage,
      h('p', { class: 'die-res' }, total, brk, tag), live),
    h('section', { class: 'box pad dice-sec' }, h('h2', { class: 'lab' }, 'Dados'), row),
    h('section', { class: 'box pad dice-sec' }, h('h2', { class: 'lab' }, 'Modificador'),
      h('div', { class: 'mod-row' }, freeBtn, ...quickBtns)),
    h('section', { class: 'box pad dice-sec' },
      h('div', { class: 'dh-head' }, h('h2', { class: 'lab' }, 'Historial (últimas 20)'), clearBtn), histList));
  shape(sel.sides);
  const last = history()[0];
  show(last && last.sides === sel.sides ? last : null);
  paintMods();
  paintHistory();
}
