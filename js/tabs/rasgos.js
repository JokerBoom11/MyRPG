// Pestañas Rasgos raciales, Rasgos de clase y Dotes: una lista editable con modificadores.
import { h } from '../util.js';
import { entryList } from '../ui/lists.js';

const page = (root, ctx, title, path, addLabel) =>
  root.replaceChildren(h('h2', { class: 'tab-h' }, title), entryList(ctx, path, { addLabel, mods: true }));

export const renderRaza = (root, ctx) => page(root, ctx, 'Rasgos raciales', 'racialTraits', '+ Añadir rasgo racial');
export const renderClase = (root, ctx) => page(root, ctx, 'Rasgos de clase', 'classTraits', '+ Añadir rasgo de clase');
export const renderDotes = (root, ctx) => page(root, ctx, 'Dotes', 'feats', '+ Añadir dote');

export function render(root, ctx, tabId) {
  ({ raza: renderRaza, clase: renderClase, dotes: renderDotes })[tabId]?.(root, ctx);
}
