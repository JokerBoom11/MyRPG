// Lista editable genérica de tarjetas y editor de líneas «+X a Y».
import { h, uid } from '../util.js';
import { SKILLS } from '../data/skills.js';
import { keypad } from './stat.js';
import { MOD_TARGETS, targetLabel, signed, chipText, matchesQuery } from './format.js';
import { searchBox } from './fields.js';
import { sym } from './decor.js';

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

// opts: {addLabel, toggle, mods, tone ('good'|'bad'), search (false = sin caja propia; filtrar con root.filter(q))}.
// Una entrada nueva (o sin título) se abre en edición; «✓ Confirmar» la pliega en una tarjeta compacta. Plegada/abierta es solo estado de UI.
// Teclear en título/texto no redibuja (se conserva el foco).
export function entryList(ctx, path, opts = {}) {
  const root = h('div', { class: 'elist' + (opts.tone ? ' ' + opts.tone : '') });
  const list = () => listOf(ctx, path);
  const editing = new WeakSet(list().filter(e => e && typeof e === 'object' && !String(e.title ?? '').trim()));
  const arrow = () => (opts.tone ? sym(opts.tone === 'good' ? 's-up' : 's-down', 'tone') : null);
  let q = '', cards = [], keep = null; // keep: recién confirmada, visible hasta que cambie la búsqueda
  const search = opts.search === false ? null : searchBox(v => root.filter(v));
  // Las tarjetas en edición no se ocultan (la recién añadida aún no tiene título).
  // Siempre visibles: en edición, sin título ni texto, o la recién confirmada.
  root.filter = v => {
    if (v !== q) keep = null;
    q = v;
    cards.forEach(([el, e]) => {
      const blank = !String(e.title ?? '').trim() && !String(e.text ?? '').trim();
      el.hidden = !editing.has(e) && !blank && e !== keep && !matchesQuery(`${e.title ?? ''} ${e.text ?? ''} ${(Array.isArray(e.mods) ? e.mods : []).map(chipText).join(' ')}`, q);
    });
  };
  const draw = (pulse = null) => {
    cards = list().map((e, i) => [card(e, i, e === pulse), e]);
    root.replaceChildren(...[search, ...cards.map(c => c[0]),
      h('button', { type: 'button', class: 'btn-add', onclick: () => {
        const e = { id: uid(), title: '', text: '', active: true, mods: [] };
        list().push(e); editing.add(e); ctx.set(path, list()); draw();
        cards[cards.length - 1]?.[0].querySelector('.e-title')?.focus();
      } }, opts.addLabel ?? '+ Añadir')].filter(Boolean));
    root.filter(q);
  };
  const card = (e, i, pulse) => {
    const ep = `${path}.${i}`;
    const on = e.active !== false;
    const sw = opts.toggle ? h('button', { type: 'button', role: 'switch', class: 'sw', 'aria-checked': String(on), 'aria-label': `Activo: ${e.title || 'entrada'}`,
      onclick: ev => { const b = ev.currentTarget; const v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(v)); el.classList.toggle('off', !v); ctx.set(`${ep}.active`, v); } }) : null;
    const del = h('button', { type: 'button', class: 'e-del', 'aria-label': `Borrar ${e.title || 'entrada'}`, onclick: () => {
      if (!confirm(`¿Borrar «${e.title || 'entrada sin título'}»?`)) return;
      list().splice(i, 1); ctx.set(path, list()); draw();
    } }, '🗑');
    const cls = 'box pad entry' + (opts.toggle && !on ? ' off' : '');
    if (!editing.has(e)) {
      const mods = Array.isArray(e.mods) ? e.mods.filter(m => m && typeof m === 'object') : [];
      const el = h('section', { class: cls + ' done' + (pulse ? ' pulse' : '') },
        h('div', { class: 'e-head' },
          h('div', { class: 'e-sum' }, h('span', { class: 'e-name' }, arrow(), e.title || 'Sin título'),
            mods.length ? h('div', { class: 'chips' }, ...mods.map(m => h('span', { class: 'chip' }, chipText(m)))) : null),
          sw,
          h('button', { type: 'button', class: 'e-edit', 'aria-label': `Editar ${e.title || 'entrada'}`, onclick: () => { editing.add(e); draw(); cards[i]?.[0].querySelector('.e-title')?.focus(); } }, '✎'),
          del),
        pulse ? h('span', { class: 'e-ok', role: 'status' }, 'Añadido ✓') : null);
      if (pulse) setTimeout(() => { el.classList.remove('pulse'); el.querySelector('.e-ok')?.remove(); }, 1800);
      return el;
    }
    const title = h('input', { type: 'text', class: 'e-title', autocomplete: 'off', 'aria-label': 'Título', placeholder: 'Título', value: e.title ?? '',
      oninput: ev => ctx.set(`${ep}.title`, ev.target.value) });
    const text = h('textarea', { class: 'e-text', rows: 2, 'aria-label': 'Descripción', placeholder: 'Descripción', oninput: ev => ctx.set(`${ep}.text`, ev.target.value) });
    text.value = e.text ?? '';
    const el = h('section', { class: cls + ' editing' },
      h('div', { class: 'e-head' }, arrow(), title, sw, del), text, opts.mods ? modEditor(ctx, `${ep}.mods`) : null,
      h('button', { type: 'button', class: 'e-confirm', onclick: () => { editing.delete(e); keep = e; draw(e); } }, '✓ Confirmar'));
    return el;
  };
  draw();
  return root;
}
