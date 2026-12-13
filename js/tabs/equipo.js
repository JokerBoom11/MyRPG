// Pestaña Equipo: armadura, escudo y objetos protectores.
import { h } from '../util.js';
import { textField, numLabeled } from '../ui/fields.js';
import { entryList } from '../ui/lists.js';

export function render(root, ctx) {
  const c = ctx.char;
  const txt = (o, l, k) => textField(ctx, l, `${o}.${k}`, () => c[o]?.[k]);
  const num = (o, l, k, fb = 0) => numLabeled(l, () => c[o]?.[k], n => ctx.set(`${o}.${k}`, n), fb);
  root.replaceChildren(
    h('section', { class: 'box pad eq' }, h('h2', { class: 'tab-h' }, 'Armadura'),
      h('div', { class: 'eq-grid' }, txt('armor', 'Nombre', 'name'), txt('armor', 'Tipo', 'tipo'),
        num('armor', 'Bono de CA', 'bonus'), num('armor', 'DES máx. (vacío = sin límite)', 'desMax', null),
        num('armor', 'Penalizador', 'penal'), num('armor', 'Fallo de conjuro %', 'fallo'),
        txt('armor', 'Velocidad', 'vel'), txt('armor', 'Peso', 'peso'), txt('armor', 'Propiedades', 'props'))),
    h('section', { class: 'box pad eq' }, h('h2', { class: 'tab-h' }, 'Escudo'),
      h('div', { class: 'eq-grid' }, txt('shield', 'Nombre', 'name'), num('shield', 'Bono de CA', 'bonus'),
        num('shield', 'Penalizador', 'penal'), num('shield', 'Fallo de conjuro %', 'fallo'),
        txt('shield', 'Peso', 'peso'), txt('shield', 'Propiedades', 'props'))),
    h('h2', { class: 'tab-h' }, 'Objetos protectores'),
    entryList(ctx, 'items', { addLabel: '+ Añadir objeto', toggle: true, mods: true }));
}
