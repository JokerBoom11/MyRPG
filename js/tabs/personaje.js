// Pestaña Personaje: datos, foto, raza y clases.
import { h, uid } from '../util.js';
import { RACES, raceById } from '../data/races.js';
import { CLASSES } from '../data/classes.js';
import { textField, numLabeled } from '../ui/fields.js';
import { cropRect, traitEntries } from '../ui/format.js';
import { ABILITIES, SIZES } from '../calc.js';
import { ring } from '../ui/decor.js';

const INFO = [['nombre', 'Nombre'], ['jugador', 'Jugador'], ['alineamiento', 'Alineamiento'], ['deidad', 'Deidad'],
  ['edad', 'Edad'], ['sexo', 'Sexo'], ['altura', 'Altura'], ['peso', 'Peso'], ['campana', 'Campaña']];
const OTHER = 'otra';
const WRITE = '✏️ Escribe la tuya…';
let focusFree = null; // ruta del campo libre recién pedido: recibe el foco tras redibujar
const freeText = (ctx, label, ph, path, get) => {
  const f = textField(ctx, label, path, get), input = f.querySelector('input');
  input.placeholder = ph;
  if (focusFree === path) { focusFree = null; queueMicrotask(() => input.focus()); }
  return f;
};

function loadImage(file) {
  return new Promise((ok, no) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); ok(img); };
    img.onerror = () => { URL.revokeObjectURL(url); no(new Error('decode')); };
    img.src = url;
  });
}

// Hoja de recorte: la foto dentro del mismo círculo que la cabecera y el selector. Arrastrar mueve; pellizcar, la rueda o el
// deslizador acercan. Resuelve con un data:image/jpeg de 256×256 o null si se cancela.
async function cropPhoto(file) {
  const img = await loadImage(file);
  // fuente reducida (≤1024 px): ligera en el móvil y aún nítida con zoom 4 (1024 / 4 = 256)
  const k = Math.min(1, 1024 / Math.max(img.naturalWidth, img.naturalHeight, 1));
  const src = document.createElement('canvas');
  src.width = Math.max(1, Math.round(img.naturalWidth * k)); src.height = Math.max(1, Math.round(img.naturalHeight * k));
  src.getContext('2d').drawImage(img, 0, 0, src.width, src.height);
  const W = src.width, H = src.height;
  return new Promise(resolve => {
    let zoom = 1, ox = 0, oy = 0, S = 1;
    const pts = new Map();
    const range = h('input', { type: 'range', min: 1, max: 4, step: .01, value: 1, 'aria-label': 'Acercar', oninput: () => { zoom = Number(range.value); paint(); } });
    const p1 = h('canvas', { width: 88, height: 88 }), p2 = h('canvas', { width: 152, height: 152 }); // cabecera 44 px y selector 76 px, a 2×
    const stage = h('div', { class: 'crop-stage' }, src, h('div', { class: 'crop-mask', 'aria-hidden': 'true' }));
    const rect = () => cropRect({ imgW: W, imgH: H, stage: S, zoom, offsetX: ox, offsetY: oy });
    const paint = () => {
      zoom = Math.min(4, Math.max(1, zoom));
      const scale = S / Math.min(W, H) * zoom, r = rect();
      ox = (W / 2 - r.sx - r.sw / 2) * scale; oy = (H / 2 - r.sy - r.sh / 2) * scale; // desplazamiento ya ceñido
      const w = W * S / Math.min(W, H), hh = H * S / Math.min(W, H);
      Object.assign(src.style, { width: w + 'px', height: hh + 'px', transform: `translate(${(S - w) / 2 + ox}px,${(S - hh) / 2 + oy}px) scale(${zoom})` });
      range.value = zoom;
      for (const cv of [p1, p2]) cv.getContext('2d').drawImage(src, r.sx, r.sy, r.sw, r.sh, 0, 0, cv.width, cv.height);
    };
    const behind = [...document.querySelectorAll('body > header, body > main, body > nav')];
    const ro = new ResizeObserver(() => { S = stage.clientWidth || S; paint(); }); // giro del móvil o teclado: el círculo cambia de tamaño
    const done = v => { document.removeEventListener('keydown', onKey, true); ro.disconnect(); wrap.remove(); behind.forEach(el => { el.inert = false; }); resolve(v); };
    const save = () => {
      const out = h('canvas', { width: 256, height: 256 }), r = rect();
      out.getContext('2d').drawImage(src, r.sx, r.sy, r.sw, r.sh, 0, 0, 256, 256);
      const url = out.toDataURL('image/jpeg', 0.8);
      done(url.startsWith('data:image/jpeg') ? url : false); // false: no se pudo codificar (≠ null, cancelado)
    };
    const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(null); } };
    stage.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); try { stage.setPointerCapture(e.pointerId); } catch { /* puntero ya suelto */ } });
    stage.addEventListener('pointermove', e => {
      const prev = pts.get(e.pointerId);
      if (!prev) return;
      const before = [...pts.values()];
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 1) { ox += e.clientX - prev[0]; oy += e.clientY - prev[1]; }
      else if (pts.size === 2) {
        const dist = l => Math.hypot(l[0][0] - l[1][0], l[0][1] - l[1][1]);
        zoom *= dist([...pts.values()]) / (dist(before) || 1);
      }
      paint();
    });
    for (const t of ['pointerup', 'pointercancel']) stage.addEventListener(t, e => pts.delete(e.pointerId));
    stage.addEventListener('wheel', e => { e.preventDefault(); zoom *= e.deltaY < 0 ? 1.08 : 1 / 1.08; paint(); }, { passive: false });
    const btn = (label, fn, cls = '') => h('button', { type: 'button', class: 'hp-btn ' + cls, onclick: fn }, label);
    const wrap = h('div', { class: 'sheet-wrap open' },
      h('div', { class: 'scrim', onclick: () => done(null) }),
      h('div', { class: 'sheet crop', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Encuadrar la foto' },
        h('div', { class: 'grip' }),
        h('div', { class: 'kp-title' }, 'Arrastra para mover · pellizca para acercar'),
        stage,
        h('label', { class: 'crop-zoom' }, h('span', { 'aria-hidden': 'true' }, '−'), range, h('span', { 'aria-hidden': 'true' }, '+')),
        h('div', { class: 'crop-prev', 'aria-hidden': 'true' }, h('span', { class: 'photo' }, p1, ring(document.documentElement.dataset.theme)), h('span', { class: 'pk-ring' }, p2, ring(document.documentElement.dataset.theme)),
          h('small', {}, 'Así se verá en la cabecera y al elegir personaje')),
        h('div', { class: 'kp-act' }, btn('Cancelar', () => done(null)), btn('Centrar', () => { zoom = 1; ox = 0; oy = 0; paint(); }), btn('Guardar', save, 'ok'))));
    behind.forEach(el => { el.inert = true; });
    document.body.append(wrap);
    document.addEventListener('keydown', onKey, true);
    S = stage.clientWidth || 280;
    paint();
    ro.observe(stage);
    wrap.querySelector('.ok').focus();
  });
}

const sel = (label, options, value, onchange, aria) =>
  h('label', { class: 'fld' }, h('span', { class: 'lab' }, label),
    h('select', { 'aria-label': aria ?? label, onchange: e => onchange(e.target.value) }, ...options.map(o => {
      if (o.group) return h('optgroup', { label: o.group }, ...o.items.map(i => h('option', { value: i[0], selected: i[0] === value }, i[1])));
      return h('option', { value: o[0], selected: o[0] === value }, o[1]);
    })));

export function render(root, ctx) {
  const c = ctx.char;
  let otherRace = !c.race.id && !!c.race.custom;
  let otherCls = c.classes.map(k => !k.id && !!k.custom);
  let photoMsg = '';
  const redraw = () => { root.replaceChildren(...build()); ctx.refresh(); };

  const setRace = value => {
    if (value === OTHER) { otherRace = true; focusFree = 'race.custom'; ctx.set('race', { id: null, custom: c.race.custom, choice: null }); return redraw(); }
    otherRace = false;
    const race = raceById(value);
    const had = c.racialTraits.length > 0;
    ctx.set('race', { id: race ? race.id : null, custom: '', choice: race && race.choice > 0 ? (c.race.choice ?? 'fue') : null });
    if (race && (!had || confirm('¿Reemplazar tus rasgos raciales por los de esta raza?'))) ctx.set('racialTraits', traitEntries(race, uid));
    if (race && !c.languages.length) ctx.set('languages', race.languages.map(text => ({ id: uid(), text })));
    redraw();
  };

  const racePart = () => {
    const race = raceById(c.race.id);
    const groups = [...new Set(RACES.map(r => r.group))].map(g => ({ group: g, items: RACES.filter(r => r.group === g).map(r => [r.id, r.name]) }));
    const cur = c.race.id ?? (otherRace ? OTHER : '');
    return [
      sel('Raza', [['', '— Sin raza —'], [OTHER, WRITE], ...groups], cur, setRace),
      otherRace ? freeText(ctx, 'Nombre de la raza', 'Escribe tu raza…', 'race.custom', () => c.race.custom) : null,
      race && race.choice > 0 ? sel(`+${race.choice} a elegir`, ABILITIES.map(k => [k, k.toUpperCase()]), c.race.choice ?? 'fue',
        v => ctx.set('race.choice', v)) : null,
    ];
  };

  const clsRow = (k, i) => {
    const opts = [['', '— Clase —'], [OTHER, WRITE], ...CLASSES.map(x => [x.id, x.name])];
    const cur = k.id ?? (otherCls[i] ? OTHER : '');
    return h('div', { class: 'form' },
      h('div', { class: 'cls-row' },
        sel('Clase ' + (i + 1), opts, cur, v => {
          otherCls[i] = v === OTHER; focusFree = v === OTHER ? `classes.${i}.custom` : null;
          ctx.set(`classes.${i}.id`, v === OTHER ? null : v || null);
          redraw();
        }),
        numLabeled('Nivel', () => k.level, n => ctx.set(`classes.${i}.level`, Math.min(20, Math.max(1, n))), 1),
        h('button', { type: 'button', class: 'hp-btn', 'aria-label': `Quitar clase ${i + 1}`, disabled: c.classes.length < 2,
          onclick: () => { otherCls.splice(i, 1); ctx.set('classes', c.classes.filter((_, j) => j !== i)); redraw(); } }, '✕')),
      otherCls[i] ? freeText(ctx, 'Nombre de la clase', 'Escribe tu clase…', `classes.${i}.custom`, () => k.custom) : null);
  };

  const onPhoto = async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = ''; // poder volver a elegir el mismo fichero
    try {
      const url = await cropPhoto(file); // null: cancelado, se queda la foto de antes
      if (url) { ctx.set('photo', url); ctx.save(); photoMsg = ''; }
      else if (url === false) photoMsg = 'No se pudo guardar la foto. Prueba con otra.';
    } catch { photoMsg = 'No se pudo leer esa imagen. Prueba con otra foto.'; }
    redraw();
    root.querySelector('input[type=file]')?.focus(); // el foco vuelve al botón de la foto
  };

  const build = () => [
    h('section', { class: 'box pad form' },
      h('div', { class: 'photo-row' },
        h('div', { class: 'photo-prev' }, c.photo ? h('img', { src: c.photo, alt: 'Foto del personaje' }) : 'Sin foto'),
        h('div', { class: 'form' },
          h('label', { class: 'hp-btn wide', style: 'display:grid;place-items:center;padding:0 12px' }, c.photo ? 'Cambiar foto' : 'Subir foto',
            h('input', { type: 'file', accept: 'image/*', style: 'position:absolute;opacity:0;width:1px;height:1px', onchange: onPhoto })),
          c.photo ? h('button', { type: 'button', class: 'hp-btn wide', onclick: () => { ctx.set('photo', null); photoMsg = ''; redraw(); } }, 'Quitar foto') : null)),
      photoMsg ? h('p', { class: 'msg', role: 'alert' }, photoMsg) : null,
      ...INFO.map(([k, l]) => textField(ctx, l, `info.${k}`, () => c.info[k]))),
    h('section', { class: 'box pad form' }, h('h2', { class: 'grp' }, 'Raza'), ...racePart(),
      sel('Tamaño', [['', raceById(c.race.id)?.size ? `Según la raza (${raceById(c.race.id).size})` : 'Mediano (por defecto)'], ...Object.keys(SIZES).map(s => [s, s])], c.size ?? '', v => ctx.set('size', v))),
    h('section', { class: 'box pad form' }, h('h2', { class: 'grp' }, 'Clases'),
      ...c.classes.map(clsRow),
      h('button', { type: 'button', class: 'hp-btn wide', onclick: () => { otherCls.push(false); ctx.set('classes', [...c.classes, { id: null, custom: '', level: 1 }]); redraw(); } }, '+ Añadir clase')),
  ];

  redraw();
}
