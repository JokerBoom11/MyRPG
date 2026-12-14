// Modelo de personaje, perfiles, guardado, migración y copias. Puro: el almacenamiento se inyecta.
import { uid } from './util.js';
import { SKILLS } from './data/skills.js';

export const STORAGE_KEY = 'myrpg';
export const SCHEMA = 1;
export const BEFORE_RESTORE = 'myrpg.before-restore';

const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const clone = v => JSON.parse(JSON.stringify(v));

export function newCharacter(name = '') {
  const ab = () => ({ base: 10, temp: null });
  const save = () => ({ magico: 0, varios: 0, temp: 0 });
  return {
    id: uid(), schema: SCHEMA, theme: 'forja', photo: '', size: '',
    info: { nombre: name, jugador: '', alineamiento: '', deidad: '', edad: '', sexo: '', altura: '', peso: '', campana: '' },
    race: { id: null, custom: '', choice: null },
    classes: [{ id: null, custom: '', level: 1 }],
    abilities: { fue: ab(), des: ab(), con: ab(), int: ab(), sab: ab(), car: ab() },
    inputs: { natural: 0, desvio: 0, caVarios: 0, initVarios: 0, presaVarios: 0, rc: 0, rd: '',
      saves: { fort: save(), ref: save(), vol: save() } },
    overrides: {},
    hp: { current: 0, temp: 0, nonlethal: 0 }, mana: { current: 0, max: 0 },
    death: { succ: 0, fail: 0, log: [] },
    skills: Object.fromEntries(SKILLS.map(s => [s.key, { classSkill: null, ranks: '', misc: '', total: '', detail: '' }])),
    armor: { name: '', tipo: '', bonus: 0, desMax: null, penal: 0, fallo: 0, vel: '', peso: '', props: '' },
    shield: { name: '', bonus: 0, penal: 0, fallo: 0, peso: '', props: '' },
    items: [], racialTraits: [], classTraits: [], feats: [],
    effects: { good: [], bad: [] },
    uses: [], pets: [],
    spells: { notes: '', list: '' }, belongings: [], languages: [], notes: '',
    imported: null, // última ficha subida en texto: { text, at, undo } (para verla y quitarla)
    dice: { history: [] },
  };
}

const newSettings = () => ({ effects: true, lastBackup: null, installHintShown: false });

function newDB() {
  const c = newCharacter('Nuevo personaje');
  return { schema: SCHEMA, activeId: c.id, profiles: { [c.id]: c }, settings: newSettings() };
}

// Rellena en profundidad lo que falte; lo existente (arrays y primitivos incluidos) no se toca.
function fill(target, defaults) {
  for (const [k, d] of Object.entries(defaults)) {
    if (target[k] === undefined || (target[k] === null && (isObj(d) || Array.isArray(d)))) target[k] = clone(d);
    else if (isObj(d) && isObj(target[k])) fill(target[k], d);
  }
  return target;
}

// Listas de entradas que el resto del código recorre como objetos: fuera lo que no lo sea.
const LISTS = ['items', 'racialTraits', 'classTraits', 'feats', 'uses', 'pets', 'belongings', 'languages', 'classes', 'effects.good', 'effects.bad', 'dice.history', 'death.log'];
function clean(p) {
  for (const path of LISTS) {
    const keys = path.split('.'), last = keys.pop();
    const parent = keys.reduce((o, k) => o?.[k], p);
    if (Array.isArray(parent?.[last])) parent[last] = parent[last].filter(isObj);
  }
  if (typeof p.photo !== 'string' || !p.photo.startsWith('data:image/')) p.photo = '';
}

export function migrate(raw) {
  if (!isObj(raw) || raw.schema > SCHEMA) return raw;
  if (!isObj(raw.profiles)) raw.profiles = {};
  for (const [id, p] of Object.entries(raw.profiles)) {
    if (isObj(p)) { fill(p, { ...newCharacter(''), id }); clean(p); }
  }
  raw.settings = fill(isObj(raw.settings) ? raw.settings : {}, newSettings());
  const valid = () => Object.keys(raw.profiles).filter(id => isObj(raw.profiles[id]));
  if (!valid().length) { const c = newCharacter('Nuevo personaje'); raw.profiles[c.id] = c; }
  if (!isObj(raw.profiles[raw.activeId])) raw.activeId = valid()[0];
  raw.schema ??= SCHEMA;
  return raw;
}

export function loadDB(storage) {
  let text;
  try { text = storage.getItem(STORAGE_KEY); } catch { return newDB(); }
  if (text == null) return newDB();
  try {
    const parsed = JSON.parse(text);
    if (!isObj(parsed)) throw new Error('not an object');
    return migrate(parsed);
  } catch {
    const db = newDB();
    const keep = () => storage.setItem(STORAGE_KEY + '.corrupt.' + Date.now(), text); // nunca perder lo ilegible
    try { try { keep(); } catch { storage.removeItem(BEFORE_RESTORE); keep(); } } // libera el respaldo previo y reintenta una vez
    catch { Object.defineProperty(db, 'lostCopy', { value: true }); } // no enumerable: no se guarda; la app arranca en solo lectura
    return db;
  }
}

export function saveDB(storage, db) {
  try {
    const text = JSON.stringify(db); // serializar antes de tocar el almacenamiento
    storage.setItem(STORAGE_KEY, text);
    return { ok: true };
  } catch (e) {
    const quota = e?.name === 'QuotaExceededError' || e?.code === 22 || e?.code === 1014;
    return { ok: false, error: quota ? 'quota' : 'unknown' };
  }
}

export function exportBackup(db) {
  return JSON.stringify({ app: 'MyRPG', schema: db.schema, exportedAt: new Date().toISOString(), profiles: db.profiles, activeId: db.activeId });
}

export function parseBackup(text) {
  let o;
  try { o = JSON.parse(text); } catch { return { ok: false, error: 'El archivo no es una copia válida (JSON ilegible).' }; }
  if (!isObj(o) || o.app !== 'MyRPG') return { ok: false, error: 'El archivo no es una copia de MyRPG.' };
  if (!isObj(o.profiles) || !Object.keys(o.profiles).length) return { ok: false, error: 'La copia no contiene personajes.' };
  if (!Object.values(o.profiles).every(isObj)) return { ok: false, error: 'La copia contiene personajes inválidos.' };
  if (o.schema > SCHEMA) return { ok: false, error: 'La copia es de una versión más nueva de la app.' };
  return { ok: true, db: migrate({ schema: o.schema ?? SCHEMA, activeId: o.activeId, profiles: o.profiles }) };
}

export function addProfile(db, name) {
  const c = newCharacter(name);
  db.profiles[c.id] = c; db.activeId = c.id;
  return db;
}

export function removeProfile(db, id) {
  delete db.profiles[id];
  if (!Object.keys(db.profiles).length) addProfile(db, 'Nuevo personaje');
  else if (!isObj(db.profiles[db.activeId])) db.activeId = Object.keys(db.profiles).find(k => isObj(db.profiles[k])) ?? (addProfile(db, 'Nuevo personaje'), db.activeId);
  return db;
}

export const activeChar = db => db.profiles[db.activeId];

const UNSAFE = new Set(['__proto__', 'constructor', 'prototype']);
const unsafe = keys => keys.some(k => UNSAFE.has(k));

export const getPath = (obj, path) => { const keys = path.split('.'); return unsafe(keys) ? undefined : keys.reduce((o, k) => o?.[k], obj); };

export function setPath(obj, path, value) {
  const keys = path.split('.');
  if (unsafe(keys)) return obj; // evita contaminar prototipos
  const last = keys.pop();
  let o = obj;
  for (const [i, k] of keys.entries()) {
    if (!isObj(o[k]) && !Array.isArray(o[k])) o[k] = /^\d+$/.test(keys[i + 1] ?? last) ? [] : {};
    o = o[k];
  }
  o[last] = value;
  return obj;
}
