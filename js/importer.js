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

const INFO = table({ ...alias(['nombre'], 'nombre'), ...alias(['jugador'], 'jugador'), ...alias(['alineamiento'], 'alineamiento'),
  ...alias(['deidad', 'dios'], 'deidad'), ...alias(['edad'], 'edad'), ...alias(['sexo', 'genero'], 'sexo'),
  ...alias(['altura'], 'altura'), ...alias(['peso'], 'peso'), ...alias(['campana'], 'campana') });
const INFO_LABEL = { nombre: 'Nombre', jugador: 'Jugador', alineamiento: 'Alineamiento', deidad: 'Deidad', edad: 'Edad', sexo: 'Sexo', altura: 'Altura', peso: 'Peso', campana: 'Campaña' };
const ABIL = table({ ...alias(['fue', 'fuerza'], 'fue'), ...alias(['des', 'destreza'], 'des'), ...alias(['con', 'constitucion'], 'con'),
  ...alias(['int', 'inteligencia'], 'int'), ...alias(['sab', 'sabiduria'], 'sab'), ...alias(['car', 'carisma'], 'car') });
// Estadísticas que se guardan como valor manual (overrides[clave]).
const STAT = table({ ...alias(['ca', 'clase de armadura'], 'ca'), ...alias(['toque', 'ca toque'], 'ca.toque'),
  ...alias(['desprevenido', 'ca desprevenido'], 'ca.desprev'), ...alias(['iniciativa', 'inic', 'ini'], 'init'),
  ...alias(['at base', 'ataque base', 'bab', 'bonificador de ataque base'], 'bab'), ...alias(['presa'], 'presa'),
  ...alias(['fort', 'fortaleza'], 'fort'), ...alias(['ref', 'reflejos'], 'ref'), ...alias(['vol', 'voluntad'], 'vol'),
  ...alias(['velocidad', 'vel'], 'vel'), ...alias(['pg max', 'pg maximos', 'pg maximo', 'puntos de golpe', 'pg totales'], 'pg.max') });
const STAT_LABEL = { ca: 'CA', 'ca.toque': 'Toque', 'ca.desprev': 'Desprevenido', init: 'Iniciativa', bab: 'At. base', presa: 'Presa',
  fort: 'Fort', ref: 'Ref', vol: 'Vol', vel: 'Velocidad', 'pg.max': 'PG máx.' };
const NUM = table({ ...alias(['pg actuales', 'pg actual', 'pg'], ['hp.current', 'PG actuales']),
  ...alias(['mana', 'mana actual'], ['mana.current', 'Maná']), ...alias(['mana max', 'mana maximo'], ['mana.max', 'Maná máx.']) });
const LIST = table({ ...alias(['dotes', 'dote'], ['feats', 'Dotes']), ...alias(['idiomas', 'idioma'], ['languages', 'Idiomas']),
  ...alias(['objetos', 'objeto', 'objetos protectores'], ['items', 'Objetos']) });
const entry = (title, mkId) => ({ id: mkId(), title, text: '', active: true, mods: [] });
const SHAPE = { feats: entry, items: entry, languages: (text, mkId) => ({ id: mkId(), text }) };
const nameOf = e => (e && typeof e === 'object' ? e.title ?? e.text ?? '' : '');

const show = v => (v === null || v === undefined || v === '' ? '—' : String(v));

// text: respuesta pegada; char: personaje actual (no se modifica). → {changes:[{label, path, from, to, fromText, toText, manual?, override?}], unknown:[línea]}
export function parseSheetText(text, char, mkId = uid) {
  const changes = new Map(); // por path: la última línea gana
  const unknown = [];
  const lists = {}; // path → {orig, work}
  const detail = {}; // huecos de habilidad ya ocupados en esta respuesta
  let derived = null;
  const auto = k => (derived ??= derive(char))[k]?.value;
  // Sin cambio real (mismo texto y no es lista/objeto): no hay fila, pero la línea cuenta como reconocida.
  const put = c => {
    changes.delete(c.path);
    const x = { fromText: show(c.from), toText: show(c.to), ...c };
    if (typeof x.to !== 'object' && x.fromText === x.toText) return;
    changes.set(c.path, x);
  };
  const override = (key, label, n) => put({ label, path: `overrides.${key}`, override: key, from: auto(key), to: n, manual: true });

  for (const raw of String(text ?? '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const clean = line.replace(/^(?:[-*•]|\d+[.)])\s+/, '').replace(/\*\*|__/g, '');
    const i = clean.indexOf(':');
    const keyRaw = i > 0 ? clean.slice(0, i).trim() : '', value = i > 0 ? clean.slice(i + 1).trim() : '';
    const k = norm(keyRaw);
    if (!k || !value || !handle(keyRaw, k, value)) unknown.push(line);
  }

  function handle(keyRaw, k, value) {
    const n = readNumber(value);
    if (INFO[k]) { const f = INFO[k]; put({ label: INFO_LABEL[f], path: `info.${f}`, from: char.info?.[f] ?? '', to: value }); return true; }
    if (ABIL[k]) { if (n === null || n < 0 || n > 99) return false; // puntuaciones fuera de 0–99: se ignoran
      override(ABIL[k], ABIL[k].toUpperCase(), n); return true; }
    if (STAT[k]) { if (n === null) return false; override(STAT[k], STAT_LABEL[STAT[k]], n); return true; }
    if (NUM[k]) { if (n === null) return false; const [p, label] = NUM[k]; put({ label, path: p, from: getPath(char, p), to: n }); return true; }
    if (k === 'raza') return race(value);
    if (k === 'clase' || k === 'clases') return classes(value);
    if (LIST[k]) return list(...LIST[k], value);
    return skill(keyRaw, value, n);
  }

  function race(value) {
    const r = RACES.find(x => fold(x.name) === fold(value) || x.id === fold(value));
    const to = { ...char.race, id: r?.id ?? null, custom: r ? '' : value };
    put({ label: 'Raza', path: 'race', from: char.race, to, fromText: raceById(char.race?.id)?.name ?? (char.race?.custom || '—'), toText: r?.name ?? value });
    return true;
  }

  function classes(value) {
    const parts = value.split(/\s*[/,;+]\s*/).map(p => p.trim()).filter(Boolean).map(p => {
      const m = p.match(/^(.*?)\s*(?:nivel|nv\.?)?\s*(\d+)?$/i);
      const name = m[1].trim(), level = m[2] ? Number(m[2]) : 1;
      const cl = CLASSES.find(x => fold(x.name) === fold(name));
      return cl ? { id: cl.id, custom: '', level } : { id: null, custom: name, level };
    }).filter(p => p.id || p.custom);
    if (!parts.length) return false;
    // Ninguna conocida: se guardan como clases libres («Otra»), igual que en Personaje.
    put({ label: parts.some(p => p.id) ? 'Clase' : 'Clase (clase no reconocida)', path: 'classes', from: char.classes, to: parts, fromText: classSummary(char), toText: classSummary({ classes: parts }) });
    return true;
  }

  function list(path, label, value) {
    const l = (lists[path] ??= { label, orig: Array.isArray(char[path]) ? char[path] : [], work: null });
    l.work ??= [...l.orig];
    for (const name of value.split(/\s*[,;]\s*/).map(s => s.trim()).filter(Boolean)) {
      if (!l.work.some(e => fold(nameOf(e)).trim() === fold(name))) l.work.push(SHAPE[path](name, mkId));
    }
    return true;
  }

  function skill(keyRaw, value, n) {
    if (n === null) return false;
    const m = keyRaw.match(/^(.*?)\s*\((.*)\)\s*$/);
    const name = norm(m ? m[1] : keyRaw), want = m ? m[2].trim() : '';
    const slots = SKILLS.filter(s => !s.custom && norm(s.name) === name);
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

  for (const [path, l] of Object.entries(lists)) {
    const added = l.work.slice(l.orig.length);
    if (added.length) put({ label: l.label, path, from: l.orig, to: l.work, added, fromText: `${l.orig.length}`, toText: '+ ' + added.map(nameOf).join(', ') });
  }
  return { changes: [...changes.values()], unknown };
}

// Aplica los cambios marcados sobre el personaje (sin guardar). Devuelve cuántos.
export function applyChanges(char, changes) {
  for (const c of changes) {
    if (c.added) { // listas: se añaden solo las nuevas a la lista actual (puede haber cambiado desde «Revisar»)
      const cur = Array.isArray(char[c.path]) ? char[c.path] : (char[c.path] = []);
      for (const e of c.added) if (!cur.some(x => fold(nameOf(x)).trim() === fold(nameOf(e)).trim())) cur.push(structuredClone(e));
    } else if (c.override) { if (!char.overrides || typeof char.overrides !== 'object') char.overrides = {}; char.overrides[c.override] = c.to; }
    else setPath(char, c.path, structuredClone(c.to));
  }
  return changes.length;
}

// Instrucciones para la IA del jugador.
export const PROMPT = `Eres un asistente que lee hojas de personaje de Dungeons & Dragons 3.5 (en español o en inglés).
Te adjunto una foto. Puede ser la hoja completa o solo una parte (por ejemplo, solo las habilidades).

Responde SOLO con líneas en este formato, una por línea, sin nada más (ni saludos, ni explicaciones, ni tablas):
Clave: valor

Claves aceptadas (escríbelas tal cual):
Nombre, Jugador, Raza, Clase, Alineamiento, Deidad, Edad, Sexo, Altura, Peso, Campaña
FUE, DES, CON, INT, SAB, CAR (la puntuación final, solo el número)
PG máx., PG actuales, Maná, Maná máx.
CA, Toque, Desprevenido, Iniciativa, At. base, Presa, Fort, Ref, Vol, Velocidad
Una línea por habilidad con su modificador total, con el nombre en español: por ejemplo «Avistar: +5», «Saber (religión): 7», «Artesanía (herrería): 4»
Dotes, Idiomas, Objetos: separados por comas (por ejemplo «Dotes: Esquiva, Soltura con arma»)

Ejemplo:
Nombre: Thorin
Raza: Enano
Clase: Guerrero 3 / Pícaro 2
FUE: 16
CA: 17
Fort: +6
Avistar: +5
Dotes: Esquiva, Ataque poderoso

Reglas:
- Si no puedes leer algo con seguridad, omite esa línea. No inventes nada.
- Usa números para los valores numéricos (+3, -1, 14). En la Clase, el nivel va detrás del nombre.
- No repitas claves salvo que haya varias habilidades del mismo tipo (Saber, Artesanía, Oficio, Interpretar).`;
