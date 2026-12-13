// Pestaña Personaje: datos, foto, raza y clases.
import { h, uid } from '../util.js';
import { RACES, raceById } from '../data/races.js';
import { CLASSES } from '../data/classes.js';
import { textField, numLabeled } from '../ui/fields.js';
import { fitSize, traitEntries } from '../ui/format.js';
import { ABILITIES, SIZES } from '../calc.js';

const INFO = [['nombre', 'Nombre'], ['jugador', 'Jugador'], ['alineamiento', 'Alineamiento'], ['deidad', 'Deidad'],
  ['edad', 'Edad'], ['sexo', 'Sexo'], ['altura', 'Altura'], ['peso', 'Peso'], ['campana', 'Campaña']];
const OTHER = 'otra';

function loadImage(file) {
  return new Promise((ok, no) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); ok(img); };
    img.onerror = () => { URL.revokeObjectURL(url); no(new Error('decode')); };
    img.src = url;
  });
}

async function shrink(file) {
  const img = await loadImage(file);
  const { w, h: hh } = fitSize(img.naturalWidth, img.naturalHeight);
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = hh;
  cv.getContext('2d').drawImage(img, 0, 0, w, hh);
  const url = cv.toDataURL('image/jpeg', 0.8);
  if (!url.startsWith('data:image/jpeg')) throw new Error('encode');
  return url;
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
    if (value === OTHER) { otherRace = true; ctx.set('race', { id: null, custom: c.race.custom, choice: null }); return redraw(); }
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
      sel('Raza', [['', '— Sin raza —'], ...groups, [OTHER, 'Otra…']], cur, setRace),
      otherRace ? textField(ctx, 'Nombre de la raza', 'race.custom', () => c.race.custom) : null,
      race && race.choice > 0 ? sel(`+${race.choice} a elegir`, ABILITIES.map(k => [k, k.toUpperCase()]), c.race.choice ?? 'fue',
        v => ctx.set('race.choice', v)) : null,
    ];
  };

  const clsRow = (k, i) => {
    const opts = [['', '— Clase —'], ...CLASSES.map(x => [x.id, x.name]), [OTHER, 'Otra…']];
    const cur = k.id ?? (otherCls[i] ? OTHER : '');
    return h('div', { class: 'form' },
      h('div', { class: 'cls-row' },
        sel('Clase ' + (i + 1), opts, cur, v => {
          otherCls[i] = v === OTHER;
          ctx.set(`classes.${i}.id`, v === OTHER ? null : v || null);
          redraw();
        }),
        numLabeled('Nivel', () => k.level, n => ctx.set(`classes.${i}.level`, Math.min(20, Math.max(1, n))), 1),
        h('button', { type: 'button', class: 'hp-btn', 'aria-label': `Quitar clase ${i + 1}`, disabled: c.classes.length < 2,
          onclick: () => { otherCls.splice(i, 1); ctx.set('classes', c.classes.filter((_, j) => j !== i)); redraw(); } }, '✕')),
      otherCls[i] ? textField(ctx, 'Nombre de la clase', `classes.${i}.custom`, () => k.custom) : null);
  };

  const onPhoto = async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    try { ctx.set('photo', await shrink(file)); ctx.save(); photoMsg = ''; }
    catch { photoMsg = 'No se pudo leer esa imagen. Prueba con otra foto.'; }
    redraw();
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
