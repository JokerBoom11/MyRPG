// Pestaña Mascotas: una tarjeta por criatura.
import { h, uid } from '../util.js';
import { textField, numLabeled, searchBox, filterCards } from '../ui/fields.js';

const TEXT = [['tipo', 'Tipo'], ['ca', 'CA'], ['ataque', 'Ataque'], ['dano', 'Daño']];
const SAVES = [['fort', 'Fort.'], ['ref', 'Ref.'], ['vol', 'Vol.']];

export function render(root, ctx) {
  const c = ctx.char;
  let cards = [];
  const search = searchBox(q => filterCards(cards, q), 'Buscar mascota');
  const redraw = () => { cards = []; root.replaceChildren(search, ...build()); filterCards(cards, search.value); ctx.refresh(); };
  const list = () => { if (!Array.isArray(c.pets)) ctx.set('pets', []); return c.pets; };
  const N = x => Number(x) || 0;

  const card = (p, i) => {
    const q = `pets.${i}`;
    const hp = h('span', { class: 'hp-num big', 'aria-live': 'polite' }, `${N(p.pgAct)} / ${N(p.pgMax)}`);
    // Lee el PG actual de ctx.char al pulsar, no del cierre.
    const paintHp = () => { hp.textContent = `${N(c.pets[i].pgAct)} / ${N(c.pets[i].pgMax)}`; };
    const step = d => { ctx.set(`${q}.pgAct`, N(c.pets[i].pgAct) + d); hp.textContent = `${N(c.pets[i].pgAct)} / ${N(c.pets[i].pgMax)}`; sec.querySelector('input[aria-label="PG actuales"]').value = c.pets[i].pgAct; };
    const sec = h('section', { class: 'box pad form' },
      h('div', { class: 'e-head' }, h('input', { type: 'text', class: 'e-title', autocomplete: 'off', 'aria-label': 'Nombre', placeholder: 'Nombre', value: p.nombre ?? '',
        oninput: e => ctx.set(`${q}.nombre`, e.target.value) }),
      h('button', { type: 'button', class: 'e-del', 'aria-label': `Borrar ${p.nombre || 'mascota'}`, onclick: () => {
        if (!confirm(`¿Borrar «${p.nombre || 'mascota sin nombre'}»?`)) return;
        list().splice(i, 1); ctx.set('pets', list()); redraw();
      } }, '🗑')),
      h('div', { class: 'step-row' }, h('button', { type: 'button', class: 'hp-btn', 'aria-label': 'PG: restar 1', onclick: () => step(-1) }, '−'), hp,
        h('button', { type: 'button', class: 'hp-btn', 'aria-label': 'PG: sumar 1', onclick: () => step(1) }, '+')),
      numLabeled('PG actuales', () => c.pets[i].pgAct, n => { ctx.set(`${q}.pgAct`, n); paintHp(); }, 0),
      numLabeled('PG máx.', () => c.pets[i].pgMax, n => { ctx.set(`${q}.pgMax`, n); paintHp(); }, 0),
      ...TEXT.map(([k, l]) => textField(ctx, l, `${q}.${k}`, () => p[k])),
      ...SAVES.map(([k, l]) => textField(ctx, l, `${q}.${k}`, () => p[k])),
      h('label', { class: 'fld' }, h('span', { class: 'lab' }, 'Notas'),
        h('textarea', { rows: 2, oninput: e => ctx.set(`${q}.notas`, e.target.value) }, p.notas ?? '')));
    cards.push([sec, () => { const x = list()[i] ?? {}; return [x.nombre, x.tipo, x.notas].join(' '); }]);
    return sec;
  };

  const build = () => [
    ...list().map(card),
    h('button', { type: 'button', class: 'btn-add', onclick: () => {
      list().push({ id: uid(), nombre: '', tipo: '', pgAct: 0, pgMax: 0, ca: '', ataque: '', dano: '', fort: '', ref: '', vol: '', notas: '' });
      ctx.set('pets', list()); redraw();
    } }, '+ Añadir mascota'),
  ];
  redraw();
}
