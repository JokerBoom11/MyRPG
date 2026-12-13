// Lista editable genérica de tarjetas y editor de líneas «+X a Y».
import { h, uid } from '../util.js';
import { SKILLS } from '../data/skills.js';
import { keypad } from './stat.js';
import { MOD_TARGETS, targetLabel, signed } from './format.js';

const getPath = (obj, path) => path.split('.').reduce((o, k) => o?.[k], obj);
const listOf = (ctx, path) => { let l = getPath(ctx.char, path); if (!Array.isArray(l)) { l = []; ctx.set(path, l); } return l; };

// Filas {destino, valor}; muta el array entry.mods y avisa con ctx.set para recalcular y guardar.
export function modEditor(ctx, path) {
  const box = h('div', { class: 'mods' });
  const mods = () => { const e = getPath(ctx.char, path); if (!Array.isArray(e)) ctx.set(path, []); return getPath(ctx.char, path); };
  const commit = () => ctx.set(path, mods());
  const draw = () => box.replaceChildren(
    ...mods().map((m, i) => {
      const val = h('button', { type: 'button', class: 'mod-val', 'aria-label': `Valor de ${targetLabel(m.target)}`, onclick: async () => {
        const n = await keypad({ title: targetLabel(m.target), value: m.value, allowSign: true });
        if (typeof n !== 'number') return;
        m.value = n; val.textContent = signed(n); commit();
      } }, signed(Number(m.value) || 0));
      const sel = h('select', { class: 'mod-t', 'aria-label': 'Destino del modificador', onchange: e => { m.target = e.target.value; val.setAttribute('aria-label', `Valor de ${targetLabel(m.target)}`); commit(); } },
        ...MOD_TARGETS.map(([k, l]) => h('option', { value: k, selected: k === m.target }, l)),
        h('optgroup', { label: 'Habilidad…' }, ...SKILLS.map(s => h('option', { value: `skill:${s.key}`, selected: `skill:${s.key}` === m.target }, targetLabel(`skill:${s.key}`).slice(11)))));
      return h('div', { class: 'mod-row' }, val, h('span', { class: 'mod-a' }, 'a'), sel,
        h('button', { type: 'button', class: 'mod-del', 'aria-label': 'Quitar modificador', onclick: () => { mods().splice(i, 1); commit(); draw(); } }, '×'));
    }),
    h('button', { type: 'button', class: 'btn-sm', onclick: () => { mods().push({ target: MOD_TARGETS[0][0], value: 1 }); commit(); draw(); } }, '+ Añadir modificador'));
  draw();
  return box;
}

// opts: {addLabel, toggle, mods}. Teclear en título/texto no redibuja (se conserva el foco).
export function entryList(ctx, path, opts = {}) {
  const root = h('div', { class: 'elist' });
  const list = () => listOf(ctx, path);
  const draw = () => root.replaceChildren(
    ...list().map((e, i) => {
      const ep = `${path}.${i}`;
      const title = h('input', { type: 'text', class: 'e-title', autocomplete: 'off', 'aria-label': 'Título', placeholder: 'Título', value: e.title ?? '',
        oninput: ev => ctx.set(`${ep}.title`, ev.target.value) });
      const text = h('textarea', { class: 'e-text', rows: 2, 'aria-label': 'Descripción', placeholder: 'Descripción', oninput: ev => ctx.set(`${ep}.text`, ev.target.value) });
      text.value = e.text ?? '';
      const on = e.active !== false;
      const sw = opts.toggle ? h('button', { type: 'button', role: 'switch', class: 'sw', 'aria-checked': String(on), 'aria-label': 'Activo',
        onclick: ev => { const b = ev.currentTarget; const v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(v)); card.classList.toggle('off', !v); ctx.set(`${ep}.active`, v); } }) : null;
      const del = h('button', { type: 'button', class: 'e-del', 'aria-label': `Borrar ${e.title || 'entrada'}`, onclick: () => {
        if (!confirm(`¿Borrar «${e.title || 'entrada sin título'}»?`)) return;
        list().splice(i, 1); ctx.set(path, list()); draw();
      } }, '🗑');
      const card = h('section', { class: 'box pad entry' + (opts.toggle && !on ? ' off' : '') },
        h('div', { class: 'e-head' }, title, sw, del), text, opts.mods ? modEditor(ctx, `${ep}.mods`) : null);
      return card;
    }),
    h('button', { type: 'button', class: 'btn-add', onclick: () => {
      list().push({ id: uid(), title: '', text: '', active: true, mods: [] }); ctx.set(path, list()); draw();
      root.querySelector('.entry:last-of-type .e-title')?.focus();
    } }, opts.addLabel ?? '+ Añadir'));
  draw();
  return root;
}
