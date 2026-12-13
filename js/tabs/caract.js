// Pestaña Características: las seis características y el bloque de combate con desglose.
import { h, parseNum } from '../util.js';
import { statField } from '../ui/stat.js';
import { numField, numLabeled } from '../ui/fields.js';
import { numOr } from '../ui/format.js';
import { ABILITIES, collectMods } from '../calc.js';
import { raceById } from '../data/races.js';

const NAMES = { fue: 'FUE', des: 'DES', con: 'CON', int: 'INT', sab: 'SAB', car: 'CAR' };
const SAVES = [['fort', 'Fortaleza'], ['ref', 'Reflejos'], ['vol', 'Voluntad']];

export function render(root, ctx) {
  const c = ctx.char;
  const inp = (label, path, fallback = 0) => {
    const get = () => path.split('.').reduce((o, k) => o?.[k], c);
    return numLabeled(label, get, n => ctx.set(path, n), fallback);
  };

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
    return h('tr', {}, h('td', {}, NAMES[k]), h('td', {}, base), h('td', {}, String(racial)), h('td', {}, String(mods[k] ?? 0)),
      h('td', {}, statField(ctx, k, NAMES[k])), h('td', {}, statField(ctx, k + '.mod', 'Mod. ' + NAMES[k])), h('td', {}, temp));
  };

  const saveBox = ([s, name]) => h('div', { class: 'box pad form' },
    h('h3', { class: 'grp', style: 'margin:0' }, name),
    h('div', { class: 'ac-parts' },
      statField(ctx, s + '.base', 'Base'), statField(ctx, s + '.car', 'Caract.'),
      inp('Mágico', `inputs.saves.${s}.magico`), inp('Varios', `inputs.saves.${s}.varios`), inp('Temporal', `inputs.saves.${s}.temp`)),
    statField(ctx, s, 'Total ' + name));

  root.replaceChildren(
    h('section', { class: 'box pad' }, h('h2', { class: 'grp', style: 'margin-top:0' }, 'Características'),
      h('div', { class: 'tbl' }, h('table', {},
        h('thead', {}, h('tr', {}, ...['', 'Base', 'Racial', 'Bonos', 'Final', 'Mod.', 'Temp.'].map(t => h('th', {}, t)))),
        h('tbody', {}, ...ABILITIES.map(abilRow))))),
    h('section', { class: 'box pad form' }, h('h2', { class: 'grp', style: 'margin-top:0' }, 'Clase de armadura'),
      h('p', { class: 'lab' }, 'CA = 10 + armadura + escudo + Des + tamaño + natural + desvío + varios'),
      h('div', { class: 'ac-parts' },
        inp('Armadura', 'armor.bonus'), inp('Escudo', 'shield.bonus'),
        h('label', { class: 'fld' }, h('span', { class: 'lab' }, 'Des máx. (vacío = sin tope)'),
          (() => {
            const i = h('input', { type: 'text', autocomplete: 'off', value: c.armor.desMax ?? '' });
            i.addEventListener('input', () => { const n = parseNum(i.value); if (n !== null) ctx.set('armor.desMax', n); });
            i.addEventListener('change', () => { const n = numOr(i.value, null); ctx.set('armor.desMax', n); i.value = n ?? ''; });
            return i;
          })()),
        statField(ctx, 'ca.des', 'Des'), statField(ctx, 'tam.ca', 'Tamaño'),
        inp('Natural', 'inputs.natural'), inp('Desvío', 'inputs.desvio'), inp('Varios', 'inputs.caVarios')),
      h('div', { class: 'ac-parts' },
        statField(ctx, 'ca', 'CA', { big: true }), statField(ctx, 'ca.toque', 'Toque'), statField(ctx, 'ca.desprev', 'Desprevenido'))),
    h('section', { class: 'box pad form' }, h('h2', { class: 'grp', style: 'margin-top:0' }, 'Combate'),
      h('div', { class: 'ac-parts' },
        statField(ctx, 'init', 'Iniciativa'), inp('Inic. varios', 'inputs.initVarios'),
        statField(ctx, 'bab', 'At. base'), statField(ctx, 'presa', 'Presa'), inp('Presa varios', 'inputs.presaVarios'),
        statField(ctx, 'tam.presa', 'Tamaño presa'),
        statField(ctx, 'rc', 'RC'), inp('RC (base)', 'inputs.rc'),
        statField(ctx, 'vel', 'Veloc. (m)')),
      h('label', { class: 'fld' }, h('span', { class: 'lab' }, 'Reducción de daño (RD)'),
        h('input', { type: 'text', autocomplete: 'off', value: c.inputs.rd ?? '', oninput: e => ctx.set('inputs.rd', e.target.value) }))),
    ...SAVES.map(saveBox));
  ctx.refresh();
}
