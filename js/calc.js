// Reglas D&D 3.5 puras: derive(char) -> { statKey: {auto, value, manual} }
import { classById } from './data/classes.js';
import { raceById } from './data/races.js';

export const ABILITIES = ['fue', 'des', 'con', 'int', 'sab', 'car'];
export const SIZES = {
  'Minúsculo': { ca: 8, presa: -16 }, Diminuto: { ca: 4, presa: -12 }, Menudo: { ca: 2, presa: -8 },
  'Pequeño': { ca: 1, presa: -4 }, Mediano: { ca: 0, presa: 0 }, Grande: { ca: -1, presa: 4 },
  Enorme: { ca: -2, presa: 8 }, Gargantuesco: { ca: -4, presa: 12 }, Colosal: { ca: -8, presa: 16 },
};

export const abilityMod = score => Math.floor((score - 10) / 2);
const num = v => (typeof v === 'number' && Number.isFinite(v) ? v : 0);

export function collectMods(char) {
  const out = {};
  const add = list => { for (const m of Array.isArray(list) ? list : []) if (m && typeof m === 'object') out[m.target] = (out[m.target] ?? 0) + num(m.value); };
  const lines = [char.items, char.racialTraits, char.classTraits, char.feats, char.effects?.good, char.effects?.bad];
  for (const l of lines) for (const e of Array.isArray(l) ? l : []) if (e && e.active !== false) add(e.mods);
  add(raceById(char.race?.id)?.mods);
  return out;
}

export function skillBonuses(char) {
  const out = {};
  for (const [t, v] of Object.entries(collectMods(char))) if (t.startsWith('skill:')) out[t.slice(6)] = v;
  return out;
}

// Cada estadística: auto calculado, value = override ?? auto.
function makeStats(overrides) {
  const out = {};
  const set = (key, auto) => {
    const o = overrides?.[key];
    const manual = typeof o === 'number' && Number.isFinite(o);
    out[key] = { auto, value: manual ? o : auto, manual };
    return out[key].value;
  };
  return { out, set };
}

function abilities(char, mods, set) {
  const race = raceById(char.race?.id);
  for (const k of ABILITIES) {
    const a = char.abilities?.[k] ?? { base: 10, temp: null };
    const racial = num(race?.abil?.[k]) + (race && race.choice && char.race.choice === k ? race.choice : 0);
    const score = set(k, num(a.base) + racial + (mods[k] ?? 0));
    const used = typeof a.temp === 'number' ? a.temp : score;
    set(`${k}.mod`, abilityMod(used));
  }
}

function combat(char, mods, v, set) {
  const race = raceById(char.race?.id);
  const size = [char.size, race?.size].map(s => Object.prototype.hasOwnProperty.call(SIZES, s) ? SIZES[s] : null).find(Boolean) ?? SIZES.Mediano;
  const inp = char.inputs ?? {};
  const bab = set('bab', classLevels(char).reduce((s, { cls, level }) =>
    s + (cls.bab === 'good' ? level : cls.bab === 'medium' ? Math.floor(level * 3 / 4) : Math.floor(level / 2)), 0) + (mods.bab ?? 0));
  set('tam.ca', size.ca); set('tam.presa', size.presa);
  const desMax = char.armor?.desMax;
  const desMod = v['des.mod'];
  set('ca.des', typeof desMax === 'number' ? Math.min(desMod, desMax) : desMod);
  const natural = num(inp.natural) + (mods['ca.natural'] ?? 0);
  const desvio = num(inp.desvio) + (mods['ca.desvio'] ?? 0);
  const varios = num(inp.caVarios) + (mods.ca ?? 0);
  const worn = num(char.armor?.bonus) + num(char.shield?.bonus);
  const base = 10 + v['ca.des'] + v['tam.ca'] + desvio + varios;
  set('ca', base + worn + natural);
  set('ca.toque', base + (mods['ca.toque'] ?? 0));
  set('ca.desprev', 10 + worn + Math.min(v['ca.des'], 0) + v['tam.ca'] + natural + desvio + varios);
  set('init', desMod + num(inp.initVarios) + (mods.init ?? 0));
  set('presa', bab + v['fue.mod'] + v['tam.presa'] + num(inp.presaVarios) + (mods.presa ?? 0));
  set('vel', num(race?.speed ?? 9) + (mods.vel ?? 0));
  set('rc', num(inp.rc) + (mods.rc ?? 0));
}

function saves(char, mods, v, set) {
  const key = { fort: 'con', ref: 'des', vol: 'sab' };
  for (const s of ['fort', 'ref', 'vol']) {
    const base = classLevels(char).reduce((t, { cls, level }) =>
      t + (cls.saves[s] === 'good' ? 2 + Math.floor(level / 2) : Math.floor(level / 3)), 0);
    const i = char.inputs?.saves?.[s] ?? {};
    set(`${s}.base`, base); set(`${s}.car`, v[`${key[s]}.mod`]);
    set(s, v[`${s}.base`] + v[`${s}.car`] + num(i.magico) + num(i.varios) + num(i.temp) + (mods[s] ?? 0));
  }
}

function hp(char, mods, v, set) {
  let total = 0, first = true;
  for (const { cls, level } of classLevels(char)) {
    for (let i = 0; i < level; i++) {
      total += first ? cls.hd : Math.ceil((cls.hd + 1) / 2);
      first = false;
    }
  }
  set('pg.max', total + v['con.mod'] * totalLevel(char) + (mods['pg.max'] ?? 0));
}

function skills(char, v, set) {
  const bonus = raceById(char.race?.id)?.skillBonusPerLevel ?? 0;
  const known = classLevels(char);
  const entries = known.length ? known.map(({ cls, level }) => ({ pts: cls.skillPts, level }))
    : [{ pts: 0, level: totalLevel(char) }];
  let pts = 0, first = true;
  for (const { pts: p, level } of entries) {
    for (let i = 0; i < level; i++) {
      pts += (Math.max(1, p + v['int.mod']) + bonus) * (first ? 4 : 1);
      first = false;
    }
  }
  set('skillpts', pts);
  const maxRanks = Math.max(1, totalLevel(char)) + 3;
  set('ranks.class', maxRanks); set('ranks.cross', Math.floor(maxRanks / 2));
}

// Entradas de clase conocidas; las desconocidas («Otra») solo suman nivel total.
const classLevels = char => (char.classes ?? []).flatMap(c => {
  const cls = classById(c.id);
  return cls ? [{ cls, level: Math.max(0, num(c.level)) }] : [];
});
const totalLevel = char => (char.classes ?? []).reduce((s, c) => s + Math.max(0, num(c.level)), 0);

export function derive(char) {
  const mods = collectMods(char);
  const { out, set } = makeStats(char.overrides);
  abilities(char, mods, set);
  combat(char, mods, setView(out), set);
  saves(char, mods, setView(out), set);
  hp(char, mods, setView(out), set);
  skills(char, setView(out), set);
  return out;
}
// Vista value-only de lo ya calculado (los totales parten de los value).
const setView = out => new Proxy({}, { get: (_, k) => out[k]?.value });
