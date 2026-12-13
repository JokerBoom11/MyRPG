// Reglas D&D 3.5 puras de conjuros: CD, conjuros de bonificación y tabla por clase.
import { classById } from './data/classes.js';
import { derive } from './calc.js';

export const spellDC = (level, mod) => 10 + level + mod;

// Conjuros extra por característica (DMG 3.5): mod >= nivel da ⌊(mod − nivel)/4⌋ + 1.
export function bonusSpells(mod, level) {
  if (level < 1 || mod < level) return 0;
  return Math.floor((mod - level) / 4) + 1;
}

// Una fila por nivel de conjuro (0..9). Sin tabla de lanzador → [].
export function spellTable(char, classEntry) {
  const caster = classById(classEntry.id)?.caster;
  if (!caster) return [];
  const stats = derive(char);
  const score = stats[caster.ability].value;
  const mod = stats[`${caster.ability}.mod`].value;
  const row = Math.min(20, Math.max(1, classEntry.level)) - 1; // shortcut: nivel 0 se trata como 1, la UI no lo permite
  return Array.from({ length: 10 }, (_, level) => {
    const perDay = caster.perDay[row][level] ?? null;
    return {
      level,
      perDay,
      bonus: perDay === null ? 0 : bonusSpells(mod, level),
      known: caster.known ? caster.known[row][level] ?? null : null,
      dc: spellDC(level, mod),
      canCast: score >= 10 + level,
    };
  });
}
