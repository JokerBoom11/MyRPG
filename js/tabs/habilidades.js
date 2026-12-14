// Pestaña Habilidades: filas compactas (clase · nombre/especialidad · modificador). Rangos y varios siguen guardados, solo no se muestran.
import { h } from '../util.js';
import { SKILLS } from '../data/skills.js';
import { skillBonuses } from '../calc.js';
import { statField } from '../ui/stat.js';
import { searchBox } from '../ui/fields.js';
import { isClassSkill, classSkillValue, skillTitle, skillMatches, signed } from '../ui/format.js';

export function render(root, ctx) {
  const c = ctx.char;
  const rec = k => (c.skills[k] ??= { classSkill: null, ranks: '', misc: '', total: '', detail: '' });
  const bonus = skillBonuses(c);
  const rows = [];
  const q = searchBox(() => filter(), 'Buscar habilidad');
  const filter = () => { for (const r of rows) r.el.hidden = !skillMatches(r.skill, rec(r.skill.key).detail, q.value); };

  const row = s => {
    const r = rec(s.key), text = s.base !== s.key;
    const name = () => skillTitle(s, rec(s.key).detail);
    const cb = h('input', { type: 'checkbox', checked: isClassSkill(c, s), 'aria-label': `${name()}: habilidad de clase`,
      onchange: e => ctx.set(`skills.${s.key}.classSkill`, classSkillValue(c, s, e.target.checked)) });
    const total = h('input', { type: 'text', class: 'sk-tot', inputmode: 'text', autocomplete: 'off', 'aria-label': `${name()}: modificador`, value: r.total ?? '',
      oninput: e => ctx.set(`skills.${s.key}.total`, e.target.value) });
    const b = Number(bonus[s.key]) || 0;
    const el = h('div', { class: 'sk-row' },
      h('label', { class: 'sk-cls' }, cb),
      h('div', { class: 'sk-name' },
        s.custom ? null : h('span', {}, s.name),
        text ? h('input', { type: 'text', class: 'sk-det', autocomplete: 'off', 'aria-label': `${s.name}: ${s.custom ? 'nombre' : 'especialidad'}`,
          placeholder: s.custom ? 'Nombre…' : '…', value: r.detail ?? '',
          oninput: e => {
            ctx.set(`skills.${s.key}.detail`, e.target.value);
            cb.setAttribute('aria-label', `${name()}: habilidad de clase`); total.setAttribute('aria-label', `${name()}: modificador`);
          }, onchange: filter }) : null,
        b ? h('small', { class: 'sk-note' }, `${signed(b)} de objetos`) : null),
      total);
    rows.push({ skill: s, el });
    return el;
  };

  root.replaceChildren(
    h('div', { class: 'chips-row cmp' }, statField(ctx, 'skillpts', 'Puntos rec.'), statField(ctx, 'ranks.class', 'Rang. clase'), statField(ctx, 'ranks.cross', 'Rang. otras')),
    q,
    h('div', { class: 'sk-head' }, h('span', {}, 'Clase'), h('span', {}, 'Habilidad'), h('span', {}, 'Mod.')),
    h('section', { class: 'box sk-list' }, ...SKILLS.map(row)));
  ctx.refresh();
}
