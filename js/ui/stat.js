// Campo de estadística auto/manual y teclado numérico.
import { h } from '../util.js';
import { statView, keypadResult } from './format.js';

// Resuelve: número (OK), null (OK con campo vacío = volver a auto) o undefined (cancelado).
export function keypad({ title = '', value = '', allowSign = true, hint = '' } = {}) {
  return new Promise(resolve => {
    let buf = value === null || value === undefined ? '' : String(value);
    const shown = h('output', { class: 'kp-val', 'aria-live': 'polite' });
    const paint = () => { shown.textContent = buf || '—'; };
    const done = v => { document.removeEventListener('keydown', onKey, true); wrap.remove(); resolve(v); };
    const ok = () => { const r = keypadResult(buf); if (r.done) done(r.value); };
    const press = d => { if (buf.replace('-', '').length < 6) buf += d; paint(); };
    const back = () => { buf = buf.slice(0, -1); paint(); };
    const sign = () => { buf = buf.startsWith('-') ? buf.slice(1) : '-' + buf; paint(); };
    const onKey = e => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') back();
      else if (e.key === 'Enter') ok();
      else if (e.key === 'Escape') done(undefined);
      else if ((e.key === '-' || e.key === '+') && allowSign) { if (e.key === '-' !== buf.startsWith('-')) sign(); }
      else return;
      e.preventDefault(); e.stopPropagation();
    };
    const key = (label, fn, cls = '', aria) => h('button', { type: 'button', class: 'kp-key ' + cls, 'aria-label': aria, onclick: fn }, label);
    const wrap = h('div', { class: 'sheet-wrap open' },
      h('div', { class: 'scrim', onclick: () => done(undefined) }),
      h('div', { class: 'sheet kp', role: 'dialog', 'aria-modal': 'true', 'aria-label': title || 'Teclado numérico' },
        h('div', { class: 'grip' }),
        h('div', { class: 'kp-title' }, title),
        hint ? h('div', { class: 'kp-hint' }, hint) : null,
        shown,
        h('div', { class: 'kp-grid' },
          ...'789456123'.split('').map(d => key(d, () => press(d))),
          allowSign ? key('±', sign, 'alt', 'Cambiar signo') : h('span'),
          key('0', () => press('0')),
          key('⌫', back, 'alt', 'Borrar último dígito')),
        h('div', { class: 'kp-act' },
          key('Cancelar', () => done(undefined), 'alt'),
          key('Vaciar (auto)', () => { buf = ''; paint(); }, 'alt'),
          key('Aceptar', ok, 'ok'))));
    paint();
    document.body.append(wrap);
    document.addEventListener('keydown', onKey, true);
    wrap.querySelector('.kp-key.ok').focus();
  });
}

// Pinta un nodo [data-stat] y su caja .stat (clase .manual, texto «manual (auto X)», botón «volver a auto»).
export function paintStat(el, entry) {
  const v = statView(entry);
  el.textContent = v.value;
  const box = el.closest('.stat');
  if (!box) return;
  box.classList.toggle('manual', v.manual);
  box.querySelector('.stat-sub').textContent = v.sub;
  box.querySelector('.stat-auto').hidden = !v.manual;
  // auto visible también en fichas compactas (::after) y para lectores de pantalla
  const btn = box.querySelector('.stat-btn');
  btn.dataset.auto = String(entry.auto ?? '');
  btn.setAttribute('aria-label', `${btn.dataset.label}: ${v.value}${v.manual ? `, manual (auto ${entry.auto})` : ''}. Editar`);
}

// Refresca todos los [data-stat] de root. Claves que derive no devuelve usan data-auto + overrides.
export function paintAll(root, ctx) {
  for (const el of root.querySelectorAll('[data-stat]')) {
    const key = el.dataset.stat;
    const d = ctx.derived[key];
    if (d) { paintStat(el, d); continue; }
    const o = ctx.char.overrides?.[key];
    paintStat(el, { auto: Number(el.dataset.auto) || 0, manual: typeof o === 'number' ? o : null });
  }
}

export function statField(ctx, key, label, opts = {}) {
  const setManual = n => {
    ctx.char.overrides ??= {};
    if (n === null) delete ctx.char.overrides[key]; else ctx.char.overrides[key] = n;
    ctx.refresh();
    ctx.save();
  };
  const value = h('span', { class: 'v', 'data-stat': key, 'data-auto': opts.auto ?? null });
  const box = h('div', { class: 'stat box' + (opts.big ? ' big' : '') },
    h('button', {
      type: 'button', class: 'stat-btn', 'aria-label': `${label}: editar`, dataset: { label },
      onclick: async ev => {
        const cur = ctx.char.overrides?.[key], manual = typeof cur === 'number';
        const r = await keypad({ title: manual ? `${label} · auto ${ev.currentTarget.dataset.auto}` : label, value: manual ? cur : '',
          hint: manual ? 'Vacío + Aceptar = automático' : '' });
        if (r !== undefined) setManual(r);
      },
    }, h('span', { class: 'lab' }, label), value, h('span', { class: 'stat-sub' })),
    h('button', { type: 'button', class: 'stat-auto', hidden: true, onclick: () => setManual(null) }, 'volver a auto'));
  paintAll(box, ctx);
  return box;
}
