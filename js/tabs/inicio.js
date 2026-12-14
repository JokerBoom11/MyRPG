// Pestaña Inicio: PG, maná, características, combate y registro de muerte.
import { h } from '../util.js';
import { statField, keypad } from '../ui/stat.js';
import { statView, applyHp, clampMana } from '../ui/format.js';
import { deathRoll } from '../dice.js';
import { frame, sym, damageFx } from '../ui/decor.js';

const ABILITIES = [['fue', 'FUE'], ['des', 'DES'], ['con', 'CON'], ['int', 'INT'], ['sab', 'SAB'], ['car', 'CAR']];
const COMBAT = [['ca', 'CA'], ['init', 'Inic.'], ['bab', 'At. base'], ['presa', 'Presa'], ['fort', 'Fort.'], ['ref', 'Ref.'], ['vol', 'Vol.'], ['vel', 'Veloc. (m)']];
const FRESH_DEATH = () => ({ succ: 0, fail: 0, log: [] });

export function render(root, ctx) {
  const c = ctx.char;
  const max = () => Number(statView(ctx.derived['pg.max']).value) || 0;
  const redraw = () => { root.replaceChildren(...build().filter(Boolean)); ctx.refresh(); };
  const commit = (path, value) => { ctx.set(path, value); redraw(); };

  const setHp = hp => {
    const hurt = N(hp.current) < N(c.hp.current);
    ctx.set('hp', hp);
    if (hp.current >= 0 && (c.death.succ || c.death.fail || c.death.log.length)) ctx.set('death', FRESH_DEATH());
    redraw();
    if (hurt) damageFx(root.querySelector('.fr-hp'));
  };

  const btn = (label, aria, fn, cls = '') => h('button', { type: 'button', class: 'hp-btn ' + cls, 'aria-label': aria, onclick: fn }, label);
  const num = (value, aria, fn, cls = '') => h('button', { type: 'button', class: 'hp-num ' + cls, 'aria-label': aria, onclick: fn }, String(value));

  // − [número] + con teclado; get() lee el estado al pulsar; put(n, step) recibe el valor nuevo (step = ±1 si vino de − / +)
  const stepper = (label, get, put, { sign = false, big = false, hint = '', head = label } = {}) => {
    const value = get();
    return h('div', { class: 'stepper' },
      h('span', { class: 'lab' }, head),
      h('div', { class: 'step-row' },
        btn('−', `${label}: restar 1`, () => put(get() - 1, -1)),
        num(value, `${label}: ${value}. Tocar para escribir`, async () => {
          const r = await keypad({ title: hint || label, value: sign ? '' : get(), allowSign: sign });
          if (typeof r === 'number') put(r, 0);
        }, big ? 'big' : ''),
        btn('+', `${label}: sumar 1`, () => put(get() + 1, 1))));
  };
  const N = x => Number(x) || 0;
  const hpNum = () => stepper('PG actuales', () => N(c.hp.current),
    (n, step) => setHp(applyHp(c.hp, step || n, max())),
    { sign: true, big: true, hint: 'PG: negativo = daño, positivo = curación', head: [sym('s-heart', 'life'), h('b', {}, 'Vida'), ' · PG actuales'] });
  const bar = () => h('div', { class: 'bar', role: 'img', 'aria-label': `PG ${N(c.hp.current)} de ${max()}` },
    h('i', { style: `width:${max() > 0 ? Math.max(0, Math.min(100, N(c.hp.current) / max() * 100)) : 0}%` }));

  const manaBar = () => N(c.mana.max) > 0 ? h('div', { class: 'bar mp', role: 'img', 'aria-label': `Maná ${N(c.mana.current)} de ${N(c.mana.max)}` },
    h('i', { style: `width:${Math.max(0, Math.min(100, N(c.mana.current) / N(c.mana.max) * 100))}%` })) : null;

  const manaSet = (k, v) => {
    const m = { ...c.mana, current: N(c.mana.current), max: N(c.mana.max), [k]: Math.max(0, v) };
    m.current = clampMana(m.current, m.max);
    commit('mana', m);
  };

  const build = () => [
    frame(h('section', { class: 'box pad' },
      h('div', { class: 'hp-top' }, hpNum(), statField(ctx, 'pg.max', 'PG máx.')),
      bar(),
      h('div', { class: 'hp-sub' },
        stepper('Temporales', () => N(c.hp.temp), n => commit('hp.temp', Math.max(0, n))),
        stepper('No letal', () => N(c.hp.nonlethal), n => commit('hp.nonlethal', Math.max(0, n))))),
    { kind: 'hp', sword: true, gems: ['tl:round', 'tr:pear', 'bl:emerald', 'br:trill'] }),
    c.hp.current < 0 ? deathPanel() : null,
    frame(h('section', { class: 'box pad' },
      h('div', { class: 'mana' },
        stepper('Maná', () => N(c.mana.current), n => manaSet('current', n), { head: [sym('s-mana', 'life'), h('b', {}, 'Maná')] }),
        stepper('Máximo', () => N(c.mana.max), n => manaSet('max', n))),
      manaBar()),
    { kind: 'mp', gems: ['tl:trill', 'br:round'] }),
    frame(h('section', { class: 'box abil' }, ...ABILITIES.map(([k, l]) => h('div', { class: 'ab' },
      h('span', { class: 'lab' }, sym('a-' + k), l), h('span', { class: 'v', 'data-stat': k }), h('span', { class: 'mod', 'data-stat': k + '.mod' })))),
    { kind: 'abil', gems: ['mid:marq'] }),
    h('section', { class: 'tiles' }, ...COMBAT.map(([k, l]) => statField(ctx, k, l))),
  ];

  const deathPanel = () => {
    const d = c.death;
    const boxes = (kind, label) => h('div', { class: 'dp-row' }, h('span', {}, label),
      ...[1, 2, 3].map(i => h('button', {
        type: 'button', class: 'dp-box' + (d[kind] >= i ? ' on' : ''), role: 'checkbox', 'aria-checked': String(d[kind] >= i),
        'aria-label': `${label} ${i}`,
        onclick: () => { commit('death', { ...d, [kind]: d[kind] >= i ? i - 1 : i }); },
      }, d[kind] >= i ? '✓' : '')));
    return h('section', { class: 'box pad death' },
      h('h2', {}, 'Muriendo'),
      boxes('succ', 'Éxitos'), boxes('fail', 'Fallos'),
      h('div', { class: 'dp-act' },
        h('button', { type: 'button', class: 'hp-btn wide', disabled: d.succ >= 3 || d.fail >= 3, onclick: () => commit('death', deathRoll(d)) }, 'Tirar'),
        h('button', { type: 'button', class: 'hp-btn wide', onclick: () => commit('death', FRESH_DEATH()) }, 'Limpiar')),
      d.log.length ? h('p', { class: 'dp-log' }, d.log.map(t => `${t.roll} ${t.ok ? '✓' : '✗'}`).join('  ')) : null);
  };

  redraw();
}
