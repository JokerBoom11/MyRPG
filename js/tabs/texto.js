// Pestañas de texto libre: pertenencias, idiomas y notas.
import { h, uid } from '../util.js';
import { textField } from '../ui/fields.js';

const arr = (ctx, path) => { if (!Array.isArray(ctx.char[path])) ctx.set(path, []); return ctx.char[path]; };

// Lista de tarjetas con campos de texto; fields = [[clave, etiqueta]].
function rows(root, ctx, path, fields, blank, addLabel, name) {
  const redraw = () => { root.replaceChildren(...build()); ctx.refresh(); };
  const build = () => [
    ...arr(ctx, path).map((e, i) => h('section', { class: 'box pad form' },
      ...fields.map(([k, l]) => textField(ctx, l, `${path}.${i}.${k}`, () => e[k])),
      h('button', { type: 'button', class: 'e-del', 'aria-label': `Borrar ${e[fields[0][0]] || name}`, onclick: () => {
        if (!confirm(`¿Borrar «${e[fields[0][0]] || name + ' sin texto'}»?`)) return;
        arr(ctx, path).splice(i, 1); ctx.set(path, ctx.char[path]); redraw();
      } }, '🗑'))),
    h('button', { type: 'button', class: 'btn-add', onclick: () => { arr(ctx, path).push({ id: uid(), ...blank }); ctx.set(path, ctx.char[path]); redraw(); } }, addLabel),
  ];
  redraw();
}

export const renderPertenencias = (root, ctx) =>
  rows(root, ctx, 'belongings', [['obj', 'Objeto'], ['loc', 'Localización'], ['peso', 'Peso']], { obj: '', loc: '', peso: '' }, '+ Añadir objeto', 'objeto');
export const renderIdiomas = (root, ctx) =>
  rows(root, ctx, 'languages', [['text', 'Idioma']], { text: '' }, '+ Añadir idioma', 'idioma');

export function renderNotas(root, ctx) {
  const ta = h('textarea', { class: 'notes', 'aria-label': 'Notas', rows: 12, style: 'width:100%;box-sizing:border-box;min-height:60vh;padding:10px;border:1px solid var(--line2);border-radius:10px;background:var(--bg);color:var(--tx);font:inherit;font-size:16px;resize:none;overflow:hidden',
    oninput: e => { ctx.set('notes', e.target.value); grow(); } });
  const grow = () => { ta.style.height = 'auto'; ta.style.height = Math.max(ta.scrollHeight, 0.6 * innerHeight) + 'px'; };
  ta.value = ctx.char.notes ?? '';
  root.replaceChildren(h('section', { class: 'box pad' }, ta));
  grow();
}

export function render(root, ctx, tabId) {
  ({ pertenencias: renderPertenencias, idiomas: renderIdiomas, notas: renderNotas })[tabId]?.(root, ctx);
}
