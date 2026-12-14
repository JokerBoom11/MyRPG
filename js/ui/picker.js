// Pantalla «¿Quién juega hoy?»: rejilla de personajes sobre el mapa antiguo de FAERÛN (assets/map.svg, igual en todos los temas).
// Nombres y fotos van con h()/textContent.
import { h } from '../util.js';
import { addProfile } from '../state.js';
import { classSummary, profileList } from './format.js';

// Abre la pantalla. onPick(id) recibe el personaje elegido (o el recién creado); la pantalla se cierra antes.
// Devuelve false (y no abre nada) si no habría ningún botón: solo lectura sin personajes usables.
export function openPicker(ctx, onPick, { readOnly = false } = {}) {
  if (readOnly && !profileList(ctx.db).length) return false;
  document.getElementById('picker')?.remove();
  const behind = [...document.querySelectorAll('body > header, body > main, body > nav')];
  const close = id => { wrap.remove(); behind.forEach(el => { el.inert = false; }); onPick(id); };
  const tile = p => {
    const name = p.info?.nombre || 'Sin nombre';
    const face = p.photo ? h('img', { src: p.photo, alt: '' }) : h('span', { class: 'pk-ini', 'aria-hidden': 'true' }, [...name.trim()][0]?.toUpperCase() || '?');
    return h('button', { type: 'button', class: 'pk-it', 'aria-label': `${name}, ${classSummary(p)}`, onclick: () => close(p.id) },
      h('span', { class: 'pk-ring', dataset: { theme: p.theme || 'forja' } }, face),
      h('span', { class: 'pk-name' }, name), h('small', { class: 'pk-cls' }, classSummary(p)));
  };
  const wrap = h('div', { id: 'picker', class: 'picker', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pk-title' },
    h('div', { class: 'pk-body' },
      h('h1', { id: 'pk-title' }, '¿Quién juega hoy?'),
      h('div', { class: 'pk-grid' }, ...profileList(ctx.db).map(tile),
        readOnly ? null : h('button', { type: 'button', class: 'pk-it pk-new', onclick: () => { addProfile(ctx.db, 'Nuevo personaje'); close(ctx.db.activeId); } },
          h('span', { class: 'pk-ring', 'aria-hidden': 'true' }, '+'), h('span', { class: 'pk-name' }, 'Nuevo')))));
  wrap.prepend(h('img', { class: 'pk-map', src: 'assets/map.svg', alt: '', decoding: 'async' }));
  behind.forEach(el => { el.inert = true; });
  document.body.append(wrap);
  wrap.querySelector('.pk-it')?.focus();
  return true;
}
