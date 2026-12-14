// «Subir ficha»: convierte la respuesta de una IA («Clave: valor» por línea) en cambios revisables. Puro (sin DOM).
// Decisión: las características y las estadísticas de combate se escriben como valor manual (overrides.<clave>),
// así el valor final coincide con la hoja sin importar raza ni bonos; siguen siendo editables y «Vaciar (auto)» las devuelve a auto.
import { uid } from './util.js';
import { SKILLS } from './data/skills.js';
import { RACES, raceById } from './data/races.js';
import { CLASSES } from './data/classes.js';
import { derive } from './calc.js';
import { fold, classSummary } from './ui/format.js';
import { getPath, setPath } from './state.js';

// Primer número con signo (también «−»): «16 (+3)» → 16; sin número → null.
export function readNumber(s) {
  const m = String(s ?? '').replace(/−/g, '-').match(/[+-]?\d+/);
  return m ? Number(m[0]) + 0 : null;
}

const norm = k => fold(k).replace(/[.*_`]/g, ' ').replace(/\s+/g, ' ').trim();
const alias = (list, value) => Object.fromEntries(list.map(a => [a, value]));
// Tablas sin prototipo: «constructor: x» o «toString: 3» no deben casar con Object.prototype.
const table = o => Object.assign(Object.create(null), o);

const INFO = table({ ...alias(['nombre', 'name', 'nombre del personaje', 'personaje'], 'nombre'), ...alias(['jugador', 'player'], 'jugador'),
  ...alias(['alineamiento', 'alignment'], 'alineamiento'), ...alias(['deidad', 'dios', 'deity'], 'deidad'), ...alias(['edad', 'age'], 'edad'),
  ...alias(['sexo', 'genero', 'gender', 'sex'], 'sexo'), ...alias(['altura', 'height'], 'altura'), ...alias(['peso', 'weight'], 'peso'),
  ...alias(['campana', 'campaign'], 'campana') });
const INFO_LABEL = { nombre: 'Nombre', jugador: 'Jugador', alineamiento: 'Alineamiento', deidad: 'Deidad', edad: 'Edad', sexo: 'Sexo', altura: 'Altura', peso: 'Peso', campana: 'Campaña' };
const ABIL = table({ ...alias(['fue', 'fuerza', 'str', 'strength'], 'fue'), ...alias(['des', 'destreza', 'dex', 'dexterity'], 'des'),
  ...alias(['con', 'constitucion', 'constitution'], 'con'), ...alias(['int', 'inteligencia', 'intelligence'], 'int'),
  ...alias(['sab', 'sabiduria', 'wis', 'wisdom'], 'sab'), ...alias(['car', 'carisma', 'cha', 'charisma'], 'car') });
// Estadísticas que se guardan como valor manual (overrides[clave]).
const STAT = table({ ...alias(['ca', 'clase de armadura', 'ac', 'armor class'], 'ca'), ...alias(['toque', 'ca toque', 'ca de toque', 'touch'], 'ca.toque'),
  ...alias(['desprevenido', 'ca desprevenido', 'ca desprevenida', 'flat footed', 'flat-footed'], 'ca.desprev'),
  ...alias(['iniciativa', 'inic', 'ini', 'initiative', 'init'], 'init'),
  ...alias(['at base', 'ataque base', 'bab', 'bonificador de ataque base', 'base attack', 'base attack bonus'], 'bab'), ...alias(['presa', 'grapple'], 'presa'),
  ...alias(['fort', 'for', 'fortaleza', 'fortitude', 'fortaleza salvacion'], 'fort'), ...alias(['ref', 'reflejos', 'reflex'], 'ref'), ...alias(['vol', 'voluntad', 'will'], 'vol'),
  ...alias(['velocidad', 'vel', 'speed', 'movimiento', 'desplazamiento'], 'vel'), ...alias(['pg max', 'pg maximos', 'pg maximo', 'max hp', 'hp max'], 'pg.max') });
// «PG: 32» en una hoja es el máximo: se ponen los dos (máximo y actuales).
const HP_BOTH = new Set(['pg', 'puntos de golpe', 'pg totales', 'hp', 'hit points', 'vida', 'puntos de vida', 'pv', 'salud']);
// Líneas que agrupan varias cosas: «Salvaciones: Fort +5, Ref +8, Vol +2», «Habilidades: Avistar +8, Escuchar +3».
const GROUP = new Set(['salvaciones', 'tiradas de salvacion', 'salvacion', 'saves', 'saving throws', 'habilidades', 'skills',
  'caracteristicas', 'puntuaciones', 'atributos', 'abilities', 'ability scores', 'combate', 'defensa', 'estadisticas', 'stats']);
const MONEY = new Set(['dinero', 'monedas', 'oro', 'riqueza', 'fondos', 'money', 'gold', 'coins', 'po', 'piezas de oro']);
// Texto libre que se suma (una línea por elemento) a la lista de conjuros.
const SPELLS = new Set(['conjuros', 'conjuro', 'hechizos', 'hechizo', 'conjuros conocidos', 'conjuros preparados', 'sortilegios', 'spells', 'magia']);
const GEAR = table({ ...alias(['armadura', 'armor', 'armour'], 'armor'), ...alias(['escudo', 'shield'], 'shield') });
const STAT_LABEL = { ca: 'CA', 'ca.toque': 'Toque', 'ca.desprev': 'Desprevenido', init: 'Iniciativa', bab: 'At. base', presa: 'Presa',
  fort: 'Fort', ref: 'Ref', vol: 'Vol', vel: 'Velocidad', 'pg.max': 'PG máx.' };
const NUM = table({ ...alias(['pg actuales', 'pg actual', 'current hp'], ['hp.current', 'PG actuales']),
  ...alias(['mana', 'mana actual'], ['mana.current', 'Maná']), ...alias(['mana max', 'mana maximo'], ['mana.max', 'Maná máx.']) });
const LIST = table({ ...alias(['dotes', 'dote', 'feats'], ['feats', 'Dotes']), ...alias(['idiomas', 'idioma', 'languages'], ['languages', 'Idiomas']),
  ...alias(['objetos', 'objeto', 'objetos protectores', 'objetos magicos', 'items', 'magic items'], ['items', 'Objetos']),
  ...alias(['equipo', 'equipamiento', 'inventario', 'pertenencias', 'posesiones', 'armas', 'arma', 'equipment', 'gear', 'inventory', 'weapons',
    'tesoro', 'tesoros', 'botin', 'mochila', 'bolsa', 'bolsillos', 'equipaje', 'objetos personales', 'cosas', 'material', 'provisiones', 'treasure', 'loot'], ['belongings', 'Pertenencias']),
  ...alias(['rasgos raciales', 'rasgos de raza', 'rasgos de la raza', 'racial', 'racial traits'], ['racialTraits', 'Rasgos raciales']),
  ...alias(['rasgos de clase', 'rasgos de la clase', 'aptitudes de clase', 'aptitudes especiales', 'habilidades especiales', 'rasgos', 'aptitudes', 'class features', 'special abilities'], ['classTraits', 'Rasgos de clase']) });
const entry = (title, mkId) => ({ id: mkId(), title, text: '', active: true, mods: [] });
const SHAPE = { feats: entry, items: entry, racialTraits: entry, classTraits: entry, languages: (text, mkId) => ({ id: mkId(), text }),
  belongings: (obj, mkId) => ({ id: mkId(), obj, loc: '', peso: '' }) };
const nameOf = e => (e && typeof e === 'object' ? e.title ?? e.text ?? e.obj ?? '' : '');
const num = v => Number(v) || 0;
const copy = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));

// Claves flexibles: «Dest.», «Const», «Volunt», «Destreeza» o «Puntuación de Fuerza» se dan por buenas si solo encajan con una.
const KNOWN = [INFO, ABIL, STAT, NUM, LIST, GEAR].flatMap(t => Object.keys(t)).concat([...HP_BOTH, ...GROUP, ...MONEY, ...SPELLS, 'raza', 'clase', 'clases']);
const known = k => KNOWN.includes(k);
const target = k => JSON.stringify([INFO[k], ABIL[k], STAT[k], NUM[k], LIST[k], GEAR[k], HP_BOTH.has(k), GROUP.has(k), MONEY.has(k), SPELLS.has(k),
  k === 'raza', k === 'clase' || k === 'clases']);
const unique = list => (list.length && list.every(x => target(x) === target(list[0])) ? list[0] : null);
function dist(a, b) { // erratas: letras cambiadas, de más, de menos o intercambiadas («Carsima»)
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
// Nombre de la lista que más se parece: igual, en femenino/masculino («Enana»), abreviado o con una errata.
function closest(list, value, nameOf) {
  const v = fold(value).trim(), g = x => x.replace(/[ao]s?$/, '');
  const by = test => list.filter(x => test(fold(nameOf(x)).trim()));
  for (const hits of [by(n => n === v), by(n => g(n) === g(v)), v.length >= 3 ? by(n => n.startsWith(v)) : [],
    v.length >= 5 ? by(n => dist(n, v) <= (v.length >= 8 ? 2 : 1)) : []]) if (hits.length === 1) return hits[0];
  return null;
}
const SKILL_NAMES = [...new Set(SKILLS.filter(s => !s.custom).map(s => norm(s.name)))];
export function canon(k0) {
  if (SKILL_NAMES.includes(k0)) return k0; // una habilidad nunca se confunde con otra clave
  if (known(k0)) return k0;
  const k = k0.replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/^(?:puntuacion|tirada|tiradas|salvacion|ts|bonificador|bono|total|modificador|valor|tu|mi|su|el|la|los|las|de|del)\s+/g, '')
    .replace(/^(?:de|del|la|el)\s+/, '')
    .replace(/\s+(?:total|totales|final|mod|modificador|puntuacion|bonificador|bono)$/, '').trim();
  if (known(k)) return k;
  if (k.length >= 3) { // abreviatura: comienzo de una sola clave
    const pre = unique(KNOWN.filter(x => x.startsWith(k)));
    if (pre) return pre;
  }
  if (k.length >= 5) { // errata pequeña
    const max = k.length >= 8 ? 2 : 1;
    const near = KNOWN.filter(x => Math.abs(x.length - k.length) <= max && dist(x, k) <= max);
    const best = unique(near);
    if (best) return best;
  }
  return k0;
}

const show = v => (v === null || v === undefined || v === '' ? '—' : String(v));

// text: respuesta pegada; char: personaje actual (no se modifica). → {changes:[{label, path, from, to, fromText, toText, manual?, override?}], unknown:[línea]}
export function parseSheetText(text, char, mkId = uid) {
  const changes = new Map(); // por path: la última línea gana
  const unknown = [];
  const lists = {}; // path → {orig, work}
  const detail = {}; // huecos de habilidad ya ocupados en esta respuesta
  let derived = null, spells = null;
  const auto = k => (derived ??= derive(char))[k]?.value;
  // Sin cambio real (mismo texto y no es lista/objeto): no hay fila, pero la línea cuenta como reconocida.
  const put = c => {
    changes.delete(c.path);
    const x = { fromText: show(c.from), toText: show(c.to), ...c };
    if (typeof x.to !== 'object' && x.fromText === x.toText) return;
    changes.set(c.path, x);
  };
  const override = (key, label, n) => put({ label, path: `overrides.${key}`, override: key, from: auto(key), to: n, manual: true });

  const abil = {}; // característica → puntuación final pedida (se resuelve al final, con la raza nueva si viene)
  for (const raw of String(text ?? '').split(/\r?\n/)) {
    let line = raw.trim();
    if (!line || /^#{1,6}\s|^```/.test(line) || /^[-|:=\s*_]+$/.test(line)) continue; // títulos, separadores
    if (line.startsWith('|')) { // fila de tabla: «| FUE | 16 | +3 |» → «FUE: 16 +3»
      const cells = line.split('|').map(x => x.trim()).filter(Boolean);
      if (cells.length < 2) { unknown.push(line); continue; }
      line = cells[0] + ': ' + cells.slice(1).join(' ');
    }
    const clean = line.replace(/^(?:[-*•]|\d+[.)])\s+/, '').replace(/\*\*|__|`/g, '').trim();
    // «Fort: +5, Ref: +8» → dos trozos (solo se parte donde el trozo siguiente trae su propia clave con «:»)
    const parts = clean.split(/[,;]\s*(?=[^,;:()]+:)/);
    let ok = false;
    for (const part of parts) ok = pair(part) || ok;
    if (!ok) unknown.push(line);
  }

  // «Clave: valor», «Clave = valor» o sin separador «Constitución 12 (+1)».
  function pair(part) {
    const p = part.trim().replace(/^\(|\)$/g, '');
    const i = p.search(/[:=]/);
    let keyRaw, value;
    if (i > 0) { keyRaw = p.slice(0, i).trim(); value = p.slice(i + 1).trim(); }
    else { const m = p.match(/^([^\d+\-−]+?)\s+([+\-−]?\d.*)$/); if (!m) return false; keyRaw = m[1].trim(); value = m[2].trim(); }
    const k = norm(keyRaw);
    return !!k && !!value && handle(keyRaw, k, value);
  }

  function handle(keyRaw, k0, value) {
    const n = readNumber(value);
    const k = canon(k0);
    if (GROUP.has(k)) { // cada trozo «Nombre +N»; los que no se entiendan van a «no reconocidas»
      let any = false;
      for (const piece of value.split(/\s*[,;]\s*/).filter(Boolean)) { if (pair(piece)) any = true; else unknown.push(piece); }
      return any;
    }
    if (INFO[k]) { const f = INFO[k]; put({ label: INFO_LABEL[f], path: `info.${f}`, from: char.info?.[f] ?? '', to: value }); return true; }
    if (ABIL[k]) { if (n === null || n < 0 || n > 99) return false; // puntuaciones fuera de 0–99: se ignoran
      abil[ABIL[k]] = n; return true; }
    if (STAT[k]) {
      if (n === null) return false;
      override(STAT[k], STAT_LABEL[STAT[k]], n);
      // «CA: 17 (toque 14, desprevenido 13)»
      for (const m of value.matchAll(/(toque|desprevenid[oa]|touch|flat-?footed)\s*[:=]?\s*([+\-−]?\d+)/gi)) handle(m[1], norm(m[1]), m[2]);
      return true;
    }
    if (HP_BOTH.has(k)) { if (n === null) return false; override('pg.max', 'PG máx.', n); put({ label: 'PG actuales', path: 'hp.current', from: char.hp?.current, to: n }); return true; }
    if (SPELLS.has(k)) { // una línea por conjuro, sin repetir los que ya estén
      const cur = String(spells ?? char.spells?.list ?? ''), have = new Set(cur.split(/\r?\n/).map(x => fold(x).trim()));
      const add = value.split(/\s*[,;]\s*(?![^(]*\))/).map(x => x.trim()).filter(x => x && !have.has(fold(x)));
      if (!add.length) return true;
      spells = (cur.trim() ? cur.replace(/\s+$/, '') + '\n' : '') + add.join('\n');
      put({ label: 'Conjuros', path: 'spells.list', from: char.spells?.list ?? '', to: spells, fromText: `${cur.split(/\r?\n/).filter(x => x.trim()).length}`, toText: '+ ' + add.join(', ') });
      return true;
    }
    if (MONEY.has(k)) return list('belongings', 'Pertenencias', `Dinero: ${value}${/^\d+$/.test(value) ? ' po' : ''}`, true);
    if (GEAR[k]) { // nombre (y bono «+N» si lo trae)
      const g = GEAR[k], label = g === 'armor' ? 'Armadura' : 'Escudo', b = value.match(/\+\s*(\d+)/);
      const name = value.replace(/\s*\(?\s*(?:bono\s*)?\+\s*\d+\s*(?:a la ca|ca)?\s*\)?/i, '').trim() || value;
      put({ label, path: `${g}.name`, from: char[g]?.name ?? '', to: name });
      if (b) put({ label: `${label}: bono`, path: `${g}.bonus`, from: char[g]?.bonus ?? 0, to: Number(b[1]) });
      return true;
    }
    if (NUM[k]) { if (n === null) return false; const [p, label] = NUM[k]; put({ label, path: p, from: getPath(char, p), to: n }); return true; }
    if (k === 'raza') return race(value);
    if (k === 'clase' || k === 'clases') return classes(value);
    if (LIST[k]) return list(...LIST[k], value);
    return skill(keyRaw, value, n);
  }

  function race(value) {
    const r = RACES.find(x => x.id === fold(value).trim()) ?? closest(RACES, value, x => x.name);
    const to = { ...char.race, id: r?.id ?? null, custom: r ? '' : value };
    put({ label: 'Raza', path: 'race', from: char.race, to, fromText: raceById(char.race?.id)?.name ?? (char.race?.custom || '—'), toText: r?.name ?? value });
    return true;
  }

  function classes(value) {
    const parts = value.split(/\s*[/,;+]\s*/).map(p => p.trim()).filter(Boolean).map(p => {
      const m = p.match(/^(.*?)\s*(?:nivel|nv\.?)?\s*(\d+)?$/i);
      const name = m[1].trim(), level = m[2] ? Number(m[2]) : 1;
      const cl = closest(CLASSES, name, x => x.name);
      return cl ? { id: cl.id, custom: '', level } : { id: null, custom: name, level };
    }).filter(p => p.id || p.custom);
    if (!parts.length) return false;
    // Ninguna conocida: se guardan como clases libres («Otra»), igual que en Personaje.
    put({ label: parts.some(p => p.id) ? 'Clase' : 'Clase (clase no reconocida)', path: 'classes', from: char.classes, to: parts, fromText: classSummary(char), toText: classSummary({ classes: parts }) });
    return true;
  }

  function list(path, label, value, whole = false) {
    const l = (lists[path] ??= { label, orig: Array.isArray(char[path]) ? char[path] : [], work: null });
    l.work ??= [...l.orig];
    for (const name of (whole ? [value] : value.split(/\s*[,;]\s*(?![^(]*\))/)).map(s => s.trim()).filter(Boolean)) {
      if (!l.work.some(e => fold(nameOf(e)).trim() === fold(name))) l.work.push(SHAPE[path](name, mkId));
    }
    return true;
  }

  function skill(keyRaw, value, n) {
    if (n === null) return false;
    const m = keyRaw.match(/^(.*?)\s*\((.*)\)\s*$/);
    let name = norm(m ? m[1] : keyRaw), want = m ? m[2].trim() : '';
    let slots = SKILLS.filter(s => !s.custom && norm(s.name) === name);
    if (!slots.length && !m) { // «Saber arcano» → Saber (arcano)
      const base = SKILL_NAMES.find(x => SKILLS.filter(s => norm(s.name) === x).length > 1 && name.startsWith(x + ' '));
      if (base) { want = keyRaw.trim().slice(keyRaw.trim().length - (name.length - base.length - 1)).trim(); name = base; slots = SKILLS.filter(s => !s.custom && norm(s.name) === name); }
    }
    if (!slots.length) { // abreviatura («Mov. sigilosamente», «Concentr.») o errata pequeña
      const words = name.split(' ');
      const pre = SKILL_NAMES.filter(x => { const xw = x.split(' '); return xw.length === words.length && words.every((w, i) => w.length >= 3 && xw[i].startsWith(w)); });
      const max = name.length >= 8 ? 2 : 1;
      const near = name.length >= 5 ? SKILL_NAMES.filter(x => dist(x, name) <= max) : [];
      const pick = pre.length === 1 ? pre[0] : near.length === 1 ? near[0] : null;
      if (pick) { name = pick; slots = SKILLS.filter(s => !s.custom && norm(s.name) === name); }
    }
    if (!slots.length) return false;
    const det = s => detail[s.key] ?? String(char.skills?.[s.key]?.detail ?? '');
    let s = slots.length === 1 ? slots[0] : null;
    if (!s) s = (want && slots.find(x => fold(det(x)).trim() === fold(want))) || slots.find(x => !det(x).trim());
    if (!s) return false;
    const title = slots.length > 1 && want ? `${s.name} (${want})` : s.name;
    if (slots.length > 1 && want && fold(det(s)).trim() !== fold(want)) {
      detail[s.key] = want;
      put({ label: `${title}: especialidad`, path: `skills.${s.key}.detail`, from: char.skills?.[s.key]?.detail ?? '', to: want });
    }
    put({ label: title, path: `skills.${s.key}.total`, from: char.skills?.[s.key]?.total ?? '', to: String(n) });
    return true;
  }

  // Características: se cambia la base para que el total sea el de la hoja (con la raza que quede), sin dejar valor manual.
  if (Object.keys(abil).length) {
    const tmp = copy(char);
    if (changes.has('race')) tmp.race = copy(changes.get('race').to);
    const after = derive(tmp), now = (derived ??= derive(char));
    for (const [key, n] of Object.entries(abil)) {
      const base = num(char.abilities?.[key]?.base ?? 10) + (n - num(after[key]?.auto));
      put({ label: key.toUpperCase(), path: `abilities.${key}.base`, from: now[key]?.value, to: base, toText: String(n), clear: key });
    }
  }

  for (const [path, l] of Object.entries(lists)) {
    const added = l.work.slice(l.orig.length);
    if (added.length) put({ label: l.label, path, from: l.orig, to: l.work, added, fromText: `${l.orig.length}`, toText: '+ ' + added.map(nameOf).join(', ') });
  }
  return { changes: [...changes.values()], unknown };
}

const ovs = char => (char.overrides && typeof char.overrides === 'object' ? char.overrides : (char.overrides = {}));
const keepOv = (char, key) => ({ ov: key, had: Object.prototype.hasOwnProperty.call(ovs(char), key), v: copy(ovs(char)[key]) });

// Aplica los cambios marcados sobre el personaje (sin guardar). Devuelve cuántos.
// undo (opcional) recibe lo necesario para deshacerlos con undoChanges.
export function applyChanges(char, changes, undo = []) {
  for (const c of changes) {
    if (c.added) { // listas: se añaden solo las nuevas a la lista actual (puede haber cambiado desde «Revisar»)
      const cur = Array.isArray(char[c.path]) ? char[c.path] : (char[c.path] = []);
      const ids = [];
      for (const e of c.added) if (!cur.some(x => fold(nameOf(x)).trim() === fold(nameOf(e)).trim())) { cur.push(copy(e)); ids.push(e.id); }
      undo.push({ list: c.path, ids });
    } else if (c.override) { undo.push(keepOv(char, c.override)); ovs(char)[c.override] = c.to; }
    else {
      undo.push({ path: c.path, v: copy(getPath(char, c.path)) });
      if (c.clear) { undo.push(keepOv(char, c.clear)); delete ovs(char)[c.clear]; }
      setPath(char, c.path, copy(c.to));
    }
  }
  return changes.length;
}

// Deshace lo aplicado (en orden inverso). Lo que se editó a mano en otros campos se queda.
export function undoChanges(char, undo) {
  for (const u of [...(Array.isArray(undo) ? undo : [])].reverse()) {
    if (!u || typeof u !== 'object') continue;
    if (u.list) { if (Array.isArray(char[u.list])) char[u.list] = char[u.list].filter(e => !u.ids?.includes(e?.id)); }
    else if (u.ov) { if (u.had) ovs(char)[u.ov] = u.v; else delete ovs(char)[u.ov]; }
    else if (typeof u.path === 'string') setPath(char, u.path, copy(u.v));
  }
}

// Instrucciones para la IA del jugador.
export const PROMPT = `Eres un asistente que lee hojas de personaje de Dungeons & Dragons 3.5 (en español o en inglés).
Te adjunto una foto: puede ser la hoja completa o solo una parte.

Pasa a texto TODO lo que puedas leer, una cosa por línea, con este formato:
Nombre de la casilla: valor

Escribe los nombres en español y como aparecen en la hoja (las abreviaturas valen: FUE, DES, CON, INT, SAB, CAR, CA, PG, Fort, Ref, Vol…).
Cuando una casilla tenga varias cosas, sepáralas con comas.

Qué incluir (si aparece en la hoja):
- Datos: Nombre, Jugador, Raza, Clase (con su nivel, p. ej. «Guerrero 3 / Pícaro 2»), Alineamiento, Deidad, Edad, Sexo, Altura, Peso.
- Características: la puntuación final de cada una (FUE, DES, CON, INT, SAB, CAR).
- Combate: PG máx., PG actuales, Maná y Maná máx. (si los hay), CA, Toque, Desprevenido, Iniciativa, At. base, Presa, Velocidad.
- Salvaciones: Fort, Ref, Vol (el total).
- Habilidades: una línea por habilidad con su total, p. ej. «Avistar: +5» o «Saber (religión): 7».
- Armadura y Escudo: nombre y bono, p. ej. «Armadura: Cota de mallas +5».
- Dotes, Idiomas, Rasgos raciales, Rasgos de clase, Conjuros: separados por comas.
- Objetos mágicos o protectores: en «Objetos».
- Todo lo demás que lleve (armas, mochila, tesoro, provisiones…): en «Equipo».
- Dinero: lo que lleve, p. ej. «Dinero: 120 po, 5 pp».

Ejemplo:
Nombre: Thorin
Raza: Enano
Clase: Guerrero 3 / Pícaro 2
FUE: 16
CA: 17
Fort: +6
Avistar: +5
Dotes: Esquiva, Ataque poderoso
Equipo: Hacha de batalla, Mochila, Cuerda
Dinero: 40 po

Reglas:
- Responde solo con esas líneas: sin saludos, sin explicaciones, sin tablas.
- Usa números en los valores numéricos (+3, -1, 14).
- Si no puedes leer algo con seguridad, sáltalo. No inventes nada.`;
