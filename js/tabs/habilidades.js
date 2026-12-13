// Pestaña Habilidades: todo es texto libre; la app solo sugiere puntos y rangos y avisa de bonos.
import { h } from '../util.js';
import { SKILLS } from '../data/skills.js';
import { skillBonuses } from '../calc.js';
import { statField } from '../ui/stat.js';
import { isClassSkill, classSkillValue, skillTitle, skillMatches, bonusNote } from '../ui/format.js';

const AB = { fue: 'FUE', des: 'DES', con: 'CON', int: 'INT', sab: 'SAB', car: 'CAR' };

export function render(root, ctx) {
  const c = ctx.char;
  const rec = k => (c.skills[k] ??= { classSkill: null, ranks: '', misc: '', total: '', detail: '' });
  const bonus = skillBonuses(c);
  const q = h('input', { type: 'search', autocomplete: 'off', 'aria-label': 'Buscar habilidad', placeholder: 'Buscar habilidad…' });
  const rows = [];

  const filter = () => { for (const r of rows) r.card.hidden = !skillMatches(r.skill, rec(r.skill.key).detail, q.value); };

  const field = (s, prop, label) => h('label', { class: 'sk-f' }, h('span', { class: 'lab' }, label),
    h('input', { type: 'text', inputmode: 'text', autocomplete: 'off', value: rec(s.key)[prop] ?? '',
      oninput: e => { rec(s.key)[prop] = e.target.value; ctx.set(`skills.${s.key}.${prop}`, e.target.value); } }));

  const card = s => {
    const r = rec(s.key), text = s.base !== s.key;
    const title = h('span', { class: 'sk-name' }, skillTitle(s, r.detail));
    const auto = h('span', { class: 'sk-auto' }, r.classSkill == null ? 'auto' : '');
    const cb = h('input', { type: 'checkbox', checked: isClassSkill(c, s), 'aria-label': `${skillTitle(s, r.detail)}: habilidad de clase`,
      onchange: e => { const v = classSkillValue(c, s, e.target.checked); ctx.set(`skills.${s.key}.classSkill`, v); auto.textContent = v === null ? 'auto' : ''; } });
    const note = bonusNote(bonus[s.key]);
    const el = h('section', { class: 'box sk' },
      h('div', { class: 'sk-head' }, h('label', { class: 'sk-cls' }, cb, auto), title,
        h('span', { class: 'sk-ab' }, AB[s.ability] + (s.armor ? ' · armad.' : ''))),
      text ? h('label', { class: 'sk-f sk-detail' }, h('span', { class: 'lab' }, s.custom ? 'Nombre' : 'Especialidad'),
        h('input', { type: 'text', autocomplete: 'off', value: r.detail ?? '', oninput: e => {
          ctx.set(`skills.${s.key}.detail`, e.target.value);
          title.textContent = skillTitle(s, e.target.value);
          cb.setAttribute('aria-label', `${title.textContent}: habilidad de clase`);
        }, onchange: filter })) : null,
      h('div', { class: 'sk-nums' }, field(s, 'ranks', 'Rangos'), field(s, 'misc', 'Varios'), field(s, 'total', 'Total')),
      note ? h('p', { class: 'sk-note' }, note) : null);
    rows.push({ skill: s, card: el });
    return el;
  };

  q.addEventListener('input', filter);
  root.replaceChildren(
    h('section', { class: 'box pad sk-top' }, h('div', { class: 'sk-pts' }, statField(ctx, 'skillpts', 'Puntos recomendados'),
      h('div', { class: 'ac-parts' }, statField(ctx, 'ranks.class', 'Rangos máx. clase'), statField(ctx, 'ranks.cross', 'Rangos máx. otras'))), q),
    h('p', { class: 'sk-hint' }, 'Escribe tú los números: la app no calcula el total.'),
    ...SKILLS.map(card));
  ctx.refresh();
}
