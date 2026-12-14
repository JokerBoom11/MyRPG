// Pestaña Efectos: buenos (verde ↑) y malos (rojo ↓), cada uno con interruptor y modificadores; una búsqueda para ambos.
import { h } from '../util.js';
import { entryList } from '../ui/lists.js';
import { searchBox } from '../ui/fields.js';
import { sym } from '../ui/decor.js';

export function render(root, ctx) {
  const good = entryList(ctx, 'effects.good', { addLabel: '+ Añadir efecto bueno', toggle: true, mods: true, tone: 'good', search: false });
  const bad = entryList(ctx, 'effects.bad', { addLabel: '+ Añadir efecto malo', toggle: true, mods: true, tone: 'bad', search: false });
  root.replaceChildren(
    searchBox(q => { good.filter(q); bad.filter(q); }, 'Buscar efecto'),
    h('h2', { class: 'tab-h good' }, sym('s-up', 'tone'), 'Efectos buenos'), good,
    h('h2', { class: 'tab-h bad' }, sym('s-down', 'tone'), 'Efectos malos'), bad);
}
