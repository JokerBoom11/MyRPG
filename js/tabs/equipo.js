// Pestaña Equipo: armadura, escudo y objetos protectores.
import { h } from '../util.js';
import { textField, numLabeled } from '../ui/fields.js';
import { entryList } from '../ui/lists.js';

export function render(root, ctx) {
  const c = ctx.char;
  const txt = (o, l, k) => textField(ctx, l, `${o}.${k}`, () => c[o]?.[k]);
  const num = (o, l, k, fb = 0) => numLabeled(l, () => c[o]?.[k], n => ctx.set(`${o}.${k}`, n), fb);
  const desMax = () => { const f = num('armor', 'Des máx.', 'desMax', null); f.querySelector('input').placeholder = 'sin tope'; return f; };
  root.replaceChildren(
    // Ocultos (siguen guardados): armadura vel/peso/fallo, escudo penal/fallo/peso. El fallo sigue sumando en Conjuros (editable allí).
    h('section', { class: 'box pad eq' }, h('h2', { class: 'tab-h' }, 'Armadura'),
      h('div', { class: 'eq-grid' }, txt('armor', 'Nombre', 'name'), txt('armor', 'Tipo', 'tipo')),
      h('div', { class: 'eq-grid eq3' }, num('armor', 'Bono CA', 'bonus'), desMax(), num('armor', 'Penaliz.', 'penal')),
      txt('armor', 'Propiedades', 'props')),
    h('section', { class: 'box pad eq' }, h('h2', { class: 'tab-h' }, 'Escudo'),
      h('div', { class: 'eq-grid eq-sh' }, txt('shield', 'Nombre', 'name'), num('shield', 'Bono CA', 'bonus')),
      txt('shield', 'Propiedades', 'props')),
    h('h2', { class: 'tab-h' }, 'Objetos protectores'),
    entryList(ctx, 'items', { addLabel: '+ Añadir objeto', toggle: true, mods: true }));
}
