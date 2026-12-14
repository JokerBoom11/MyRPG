// Pestaña Conjuros: una tabla 0–9 por clase lanzadora; cada celda es editable (overrides 'spell.<clase>.<nivel>.<campo>').
import { h } from '../util.js';
import { classById } from '../data/classes.js';
import { spellTable } from '../spells.js';
import { statField } from '../ui/stat.js';
import { searchBox } from '../ui/fields.js';
import { matchingLines } from '../ui/format.js';

const AB = { fue: 'Fuerza', des: 'Destreza', con: 'Constitución', int: 'Inteligencia', sab: 'Sabiduría', car: 'Carisma' };
const COLS = [['known', 'Conocidos'], ['dc', 'CD'], ['perDay', 'Por día'], ['bonus', 'Adic.']];
const N = x => Number(x) || 0;

export function render(root, ctx) {
  const c = ctx.char;
  const seen = new Set();
  const casters = (c.classes ?? []).filter(e => {
    const k = classById(e.id)?.caster;
    if (!k || seen.has(e.id)) return false;
    seen.add(e.id); return true;
  });

  const cell = (e, r, f) => {
    // perDay/known null = la clase no tiene ese dato: celda inerte.
    if ((f === 'known' && r.known === null) || ((f === 'perDay' || f === 'bonus') && r.perDay === null)) return h('td', {}, '—');
    return h('td', {}, statField(ctx, `spell.${e.id}.${r.level}.${f}`, `${classById(e.id).name} nivel ${r.level}: ${COLS.find(x => x[0] === f)[1]}`, { auto: r[f] }));
  };

  const frame = e => {
    const cl = classById(e.id), k = cl.caster;
    const rows = spellTable(c, e);
    const fail = N(c.armor?.fallo) + N(c.shield?.fallo);
    return h('section', { class: 'box pad' },
      h('h2', {}, `${cl.name} ${e.level}`),
      h('div', { class: 'ac-parts' }, statField(ctx, k.ability, AB[k.ability] + ' (característica)'), statField(ctx, k.ability + '.mod', 'Mod. ' + AB[k.ability]),
        k.kind === 'arcane' ? statField(ctx, `spell.${e.id}.fail`, 'Fallo arcano (%)', { auto: fail }) : null),
      h('div', { class: 'tbl' }, h('table', {},
        h('thead', {}, h('tr', {}, h('th', {}, 'Nivel'), ...COLS.map(([, l]) => h('th', {}, l)))),
        h('tbody', {}, ...rows.map(r => h('tr', {}, h('td', {}, String(r.level)), ...COLS.map(([f]) => cell(e, r, f))))))));
  };

  const area = (label, key) => {
    const ta = h('textarea', { rows: 4, 'aria-label': label, oninput: ev => { ctx.set(`spells.${key}`, ev.target.value); if (key === 'list') showFound(); } });
    ta.value = c.spells?.[key] ?? '';
    return h('label', { class: 'fld' }, h('span', { class: 'lab' }, label), ta);
  };

  // Búsqueda en la lista: muestra debajo las líneas que coinciden (texto, nunca HTML).
  const found = h('ul', { class: 'found', 'aria-live': 'polite' });
  const showFound = () => {
    const q = search.value, ls = matchingLines(c.spells?.list, q);
    found.replaceChildren(...(ls.length || !q.trim() ? ls.map(l => h('li', {}, l)) : [h('li', { class: 'mut' }, 'Sin coincidencias')]));
  };
  const search = searchBox(showFound, 'Buscar en la lista de conjuros');
  root.replaceChildren(...[
    ...(casters.length ? casters.map(frame) : [h('p', { class: 'box pad' }, 'Ningún personaje lanzador: elige una clase con conjuros en la pestaña Personaje para ver sus tablas. Aquí abajo puedes anotar conjuros a mano.')]),
    h('section', { class: 'box pad form' }, area('Modificadores condicionales', 'notes'), area('Lista de conjuros', 'list'), search, found),
  ].filter(Boolean));
}
