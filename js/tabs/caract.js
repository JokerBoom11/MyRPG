// Pestaña Características: tabla compacta, CA/Iniciativa/Presa como ecuación en fichas y salvaciones en rejilla.
import { h, parseNum } from '../util.js';
import { statField } from '../ui/stat.js';
import { numField } from '../ui/fields.js';
import { sym } from '../ui/decor.js';
import { numOr, signed } from '../ui/format.js';
import { ABILITIES, collectMods } from '../calc.js';
import { raceById } from '../data/races.js';

const NAMES = { fue: 'FUE', des: 'DES', con: 'CON', int: 'INT', sab: 'SAB', car: 'CAR' };
const SAVES = [['fort', 'Fortaleza', 'Fort'], ['ref', 'Reflejos', 'Ref'], ['vol', 'Voluntad', 'Vol']];

export function render(root, ctx) {
  const c = ctx.char;
  const abilRow = k => {
    const race = raceById(c.race.id), mods = collectMods(c);
    const racial = (race?.abil?.[k] ?? 0) + (race && race.choice && c.race.choice === k ? race.choice : 0);
    const a = () => c.abilities[k];
    const base = numField('Base', () => a().base, n => ctx.set(`abilities.${k}.base`, n), () => a().base ?? 10, `${NAMES[k]} base`);
    const temp = h('input', { type: 'text', autocomplete: 'off', 'aria-label': `${NAMES[k]} temporal`, value: a().temp ?? '' });
    temp.addEventListener('input', () => { const n = parseNum(temp.value); if (n !== null) ctx.set(`abilities.${k}.temp`, n); });
    temp.addEventListener('change', () => {
      const n = numOr(temp.value, null);
      ctx.set(`abilities.${k}.temp`, n);
      temp.value = n ?? '';
    });
    return h('tr', {}, h('td', {}, h('span', { class: 'ab-n' }, sym('a-' + k), NAMES[k])), h('td', {}, base),
      h('td', { class: 'rb', 'aria-label': `Racial ${racial}, bonos ${mods[k] ?? 0}` }, `${signed(racial)}/${signed(mods[k] ?? 0)}`),
      h('td', {}, statField(ctx, k, NAMES[k])), h('td', {}, statField(ctx, k + '.mod', 'Mod. ' + NAMES[k])), h('td', {}, temp));
  };

  // Ecuación en fichas: término + término … = resultado (cada ficha se edita en su sitio).
  const op = t => h('span', { class: 'op', 'aria-hidden': 'true' }, t);
  // «= total» va junto (una sola pieza al partir la línea) para que el total nunca quede lejos del «=».
  const eqn = (terms, result) => h('div', { class: 'eqn cmp' }, ...terms.filter(Boolean).flatMap((t, i) => [i ? op('+') : null, t]), h('span', { class: 'eq-tot' }, op('='), result));
  // Lo que suman objetos/rasgos/efectos (solo lectura; se edita en su tarjeta), para que la suma cuadre.
  const mods = collectMods(c);
  const obj = (...keys) => { const n = keys.reduce((t, k) => t + (Number(mods[k]) || 0), 0); return n ? h('span', { class: 'eqc obj' }, h('span', { class: 'lab' }, 'Objetos'), h('b', {}, signed(n))) : null; };
  const chip = (label, path, aria = label) => {
    const get = () => path.split('.').reduce((o, k) => o?.[k], c);
    return h('label', { class: 'eqc' }, h('span', { class: 'lab' }, label), numField(label, get, n => ctx.set(path, n), 0, aria));
  };
  const desMax = (() => {
    const i = h('input', { type: 'text', autocomplete: 'off', 'aria-label': 'Des máx. (vacío = sin tope)', placeholder: '—', value: c.armor.desMax ?? '' });
    i.addEventListener('input', () => { const n = parseNum(i.value); if (n !== null) ctx.set('armor.desMax', n); });
    i.addEventListener('change', () => { const n = numOr(i.value, null); ctx.set('armor.desMax', n); i.value = n ?? ''; });
    return h('label', { class: 'eqc' }, h('span', { class: 'lab' }, 'Des máx.'), i);
  })();

  const saveRow = ([s, name, short]) => h('tr', {}, h('td', {}, short),
    h('td', {}, statField(ctx, s + '.base', `${name}: base`)), h('td', {}, statField(ctx, s + '.car', `${name}: característica`)),
    ...[['magico', 'mágico'], ['varios', 'varios'], ['temp', 'temporal']].map(([k, l]) => {
      const path = `inputs.saves.${s}.${k}`;
      return h('td', {}, numField(l, () => path.split('.').reduce((o, x) => o?.[x], c), n => ctx.set(path, n), 0, `${name} ${l}`));
    }),
    h('td', {}, statField(ctx, s, 'Total ' + name)));

  const sec = (title, ...kids) => h('section', { class: 'box pad form' }, h('h2', { class: 'grp', style: 'margin:0' }, title), ...kids);
  root.replaceChildren(
    sec('Características',
      h('div', { class: 'tbl cmp' }, h('table', {},
        h('thead', {}, h('tr', {}, ...['Car.', 'Base', 'Raza/Bon.', 'Final', 'Mod', 'Temp'].map(t => h('th', {}, t)))),
        h('tbody', {}, ...ABILITIES.map(abilRow))))),
    sec('Clase de armadura',
      eqn([h('span', { class: 'eq0' }, '10'), chip('Armadura', 'armor.bonus'), chip('Escudo', 'shield.bonus'), statField(ctx, 'ca.des', 'Des'), statField(ctx, 'tam.ca', 'Tamaño'),
        chip('Natural', 'inputs.natural'), chip('Desvío', 'inputs.desvio'), chip('Varios', 'inputs.caVarios', 'CA varios'), obj('ca', 'ca.natural', 'ca.desvio')], statField(ctx, 'ca', 'CA', { big: true })),
      h('div', { class: 'eqn cmp sub' }, statField(ctx, 'ca.toque', 'Toque'), statField(ctx, 'ca.desprev', 'Desprevenido'), desMax)),
    sec('Combate',
      eqn([statField(ctx, 'des.mod', 'Des'), chip('Varios', 'inputs.initVarios', 'Iniciativa varios'), obj('init')], statField(ctx, 'init', 'Iniciativa', { big: true })),
      eqn([statField(ctx, 'bab', 'At. base'), statField(ctx, 'fue.mod', 'Fue'), statField(ctx, 'tam.presa', 'Tamaño'), chip('Varios', 'inputs.presaVarios', 'Presa varios'), obj('presa')],
        statField(ctx, 'presa', 'Presa', { big: true })),
      h('div', { class: 'eqn cmp sub' }, statField(ctx, 'rc', 'RC'), chip('RC base', 'inputs.rc'), statField(ctx, 'vel', 'Veloc. (m)')),
      h('label', { class: 'fld' }, h('span', { class: 'lab' }, 'Reducción de daño (RD)'),
        h('input', { type: 'text', autocomplete: 'off', value: c.inputs.rd ?? '', oninput: e => ctx.set('inputs.rd', e.target.value) }))),
    sec('Salvaciones',
      h('div', { class: 'tbl cmp' }, h('table', { class: 'sv-t' },
        h('thead', {}, h('tr', {}, ...['', 'Base', 'Car', 'Mág', 'Var', 'Temp', 'Total'].map(t => h('th', {}, t)))),
        h('tbody', {}, ...SAVES.map(saveRow))))));
  ctx.refresh();
}
