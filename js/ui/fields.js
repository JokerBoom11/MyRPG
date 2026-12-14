// Campos de formulario simples (texto y número libre) ligados al personaje.
import { h, parseNum } from '../util.js';
import { numOr, matchesQuery } from './format.js';

const wrap = (label, input) => h('label', { class: 'fld' }, h('span', { class: 'lab' }, label), input);

// Texto en ctx.char[path]; guarda al escribir.
export function textField(ctx, label, path, get) {
  return wrap(label, h('input', { type: 'text', value: get() ?? '', autocomplete: 'off', oninput: e => ctx.set(path, e.target.value) }));
}

// Número libre (live=false: solo al terminar, para campos cuyo put redibuja la pestaña): get() lee el estado al editar; put(n) recibe un número (vacío/ilegible → fallback).
export function numField(label, get, put, fallback = 0, aria = label, live = true) {
  const input = h('input', { type: 'text', inputmode: 'text', autocomplete: 'off', 'aria-label': aria, value: get() ?? '' });
  // al teclear ya se guarda (en móvil `change` puede no llegar si se sale de la app); vacío/ilegible espera a `change`
  if (live) input.addEventListener('input', () => { const n = parseNum(input.value); if (n !== null) put(n); });
  input.addEventListener('change', () => { put(numOr(input.value, typeof fallback === 'function' ? fallback() : fallback)); input.value = get() ?? ''; });
  return input;
}
export const numLabeled = (label, ...a) => wrap(label, numField(label, ...a));

// Caja de búsqueda: solo llama a onQuery(texto); quien la usa oculta tarjetas (hidden) sin redibujar, así no pierde el foco ni cambian los índices.
export const searchBox = (onQuery, label = 'Buscar') =>
  h('input', { type: 'search', class: 'search', autocomplete: 'off', enterkeyhint: 'search', 'aria-label': label, placeholder: label + '…', oninput: e => onQuery(e.target.value) });
// cards: [[elemento, () => texto]]; oculta los que no coinciden con q. Las tarjetas en blanco (recién añadidas) siempre se ven.
export const filterCards = (cards, q) => { for (const [el, text] of cards) { const t = String(text() ?? ''); el.hidden = !!t.trim() && !matchesQuery(t, q); } };
