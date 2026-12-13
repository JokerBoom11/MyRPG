// Pestaña Efectos: buenos y malos, cada uno con interruptor y modificadores.
import { h } from '../util.js';
import { entryList } from '../ui/lists.js';

export function render(root, ctx) {
  root.replaceChildren(
    h('h2', { class: 'tab-h' }, 'Efectos buenos'), entryList(ctx, 'effects.good', { addLabel: '+ Añadir efecto bueno', toggle: true, mods: true }),
    h('h2', { class: 'tab-h' }, 'Efectos malos'), entryList(ctx, 'effects.bad', { addLabel: '+ Añadir efecto malo', toggle: true, mods: true }));
}
