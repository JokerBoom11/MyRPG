// Pestaña Usos por día: casillas por habilidad y «Descansar».
import { h, uid } from '../util.js';
import { numLabeled, searchBox, filterCards } from '../ui/fields.js';
import { clampUses, toggleUse, restUses } from '../ui/format.js';

export function render(root, ctx) {
  const c = ctx.char;
  let cards = [];
  const search = searchBox(q => filterCards(cards, q), 'Buscar uso');
  const redraw = () => { cards = []; root.replaceChildren(search, ...build()); filterCards(cards, search.value); ctx.refresh(); };
  const list = () => { if (!Array.isArray(c.uses)) ctx.set('uses', []); return c.uses; };

  const card = (u, i) => {
    const p = `uses.${i}`;
    const row = h('div', { class: 'dp-row', style: 'flex-wrap:wrap' });
    const boxes = () => { const used = clampUses(u.max, u.used).used; return Array.from({ length: clampUses(u.max, 0).max }, (_, k) => {
      const n = k + 1, on = used >= n;
      return h('button', { type: 'button', class: 'dp-box' + (on ? ' on' : ''), role: 'checkbox', 'aria-checked': String(on),
        'aria-label': `${u.name || 'Uso'} ${n} de ${clampUses(u.max, 0).max}`,
        onclick: () => { ctx.set(`${p}.used`, toggleUse(clampUses(u.max, u.used).used, n)); redraw(); } }, on ? '✓' : '');
    }); };
    row.replaceChildren(...boxes());
    const el = h('section', { class: 'box pad form' },
      h('div', { class: 'e-head' },
        h('input', { type: 'text', class: 'e-title', autocomplete: 'off', 'aria-label': 'Nombre', placeholder: 'Nombre (p. ej. Furia)', value: u.name ?? '',
          oninput: e => ctx.set(`${p}.name`, e.target.value) }),
        h('button', { type: 'button', class: 'e-del', 'aria-label': `Borrar ${u.name || 'uso'}`, onclick: () => {
          if (!confirm(`¿Borrar «${u.name || 'uso sin nombre'}»?`)) return;
          list().splice(i, 1); ctx.set('uses', list()); redraw();
        } }, '🗑')),
      numLabeled('Usos máx. (1–20)', () => clampUses(u.max, u.used).max, n => {
        const v = clampUses(n, u.used); ctx.set(p, { ...u, ...v }); u = list()[i]; row.replaceChildren(...boxes());
      }, 1),
      row);
    cards.push([el, () => list()[i]?.name]);
    return el;
  };

  const build = () => [
    ...list().map(card),
    h('button', { type: 'button', class: 'btn-add', onclick: () => { list().push({ id: uid(), name: '', max: 1, used: 0 }); ctx.set('uses', list()); redraw(); } }, '+ Añadir uso'),
    h('button', { type: 'button', class: 'hp-btn wide', disabled: !list().length, onclick: () => {
      if (confirm('¿Descansar? Se recuperan todos los usos.')) { ctx.set('uses', restUses(list())); redraw(); }
    } }, 'Descansar'),
  ];
  redraw();
}
