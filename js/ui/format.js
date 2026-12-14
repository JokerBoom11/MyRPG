// Formato puro (sin DOM) para la interfaz.
import { parseNum } from '../util.js';
import { classById } from '../data/classes.js';
import { SKILLS } from '../data/skills.js';

const isObj = v => v && typeof v === 'object';

// entry: {auto, value, manual} de derive(), o {auto, manual:null|number} para claves fuera de derive.
export function statView(entry) {
  if (!entry) return { value: '', manual: false, sub: '' };
  const manual = entry.manual === true || (typeof entry.manual === 'number' && Number.isFinite(entry.manual));
  const value = typeof entry.manual === 'number' ? entry.manual : entry.value ?? entry.auto;
  return { value: String(value ?? ''), manual, sub: manual ? `manual (auto ${entry.auto})` : '' };
}

// «Mago 3 / Pícaro 2» y nivel total; ignora entradas corruptas.
export function classSummary(char) {
  const list = (Array.isArray(char?.classes) ? char.classes : []).filter(isObj);
  const text = list.map(c => [classById(c.id)?.name ?? c.custom, c.id || c.custom ? Number(c.level) || 0 : ''].join(' ').trim()).filter(Boolean).join(' / ');
  return text || 'Sin clase';
}

// Resultado del teclado al aceptar: {done:false} si la entrada está incompleta («-»), si no {done:true, value} (null = vacío).
export function keypadResult(buf) {
  if (buf === '') return { done: true, value: null };
  const n = parseNum(buf);
  return n === null ? { done: false } : { done: true, value: n };
}

export const profileList = db =>
  Object.values(db?.profiles ?? {}).filter(isObj);

// PG tras sumar delta (negativo = daño: gasta primero temp; positivo cura hasta max (max <= 0 = sin tope) sin bajar un valor ya mayor). Puede quedar negativo.
export function applyHp(hp, delta, max) {
  const temp = Math.max(0, Number(hp.temp) || 0), cur = Number(hp.current) || 0;
  if (delta < 0) {
    const t = Math.min(temp, -delta);
    return { ...hp, temp: temp - t, current: cur + delta + t };
  }
  return { ...hp, current: max > 0 ? Math.max(cur, Math.min(max, cur + delta)) : cur + delta };
}

// Maná actual limitado a 0..max solo si max > 0.
export const clampMana = (current, max) => (max > 0 ? Math.min(max, Math.max(0, current)) : current);

// Recorte de la foto: la imagen cubre un escenario cuadrado de lado `stage` (×zoom) con su centro desplazado (offsetX, offsetY) px.
// Devuelve el cuadrado visible en píxeles de la imagen, ceñido a ella (zoom ≥ 1) para que el círculo nunca quede vacío.
export function cropRect({ imgW, imgH, stage, zoom, offsetX, offsetY }) {
  const W = Math.max(1, Number(imgW) || 0), H = Math.max(1, Number(imgH) || 0);
  const scale = (Math.max(1, Number(stage) || 0) / Math.min(W, H)) * Math.max(1, Number(zoom) || 1);
  const side = Math.min(W, H, Math.max(1, Number(stage) || 0) / scale);
  const clamp = (v, max) => Math.min(max, Math.max(0, v));
  return { sx: clamp(W / 2 - (Number(offsetX) || 0) / scale - side / 2, W - side), sy: clamp(H / 2 - (Number(offsetY) || 0) / scale - side / 2, H - side), sw: side, sh: side };
}

// Una entrada de rasgo racial por cada texto de la raza (forma de items/rasgos del modelo).
export const traitEntries = (race, mkId) =>
  (race?.traits ?? []).map(t => ({ id: mkId(), title: t, text: '', active: true, mods: [] }));

// Valor de un campo numérico: texto → número; vacío/ilegible → fallback (nunca NaN ni '').
export const numOr = (str, fallback) => parseNum(String(str ?? '')) ?? fallback;

// Minúsculas sin tildes para buscar.
export const fold = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// ¿Contiene text la búsqueda q (sin tildes ni mayúsculas)? q vacío = todo coincide.
export const matchesQuery = (text, q) => fold(text).includes(fold(q).trim());
// Líneas de un texto libre que coinciden con q (q vacío = ninguna).
export const matchingLines = (text, q) =>
  fold(q).trim() ? String(text ?? '').split('\n').map(l => l.trim()).filter(l => l && matchesQuery(l, q)) : [];

// Habilidad de clase: valor manual (true/false) o, si es null/undefined, «auto» = alguna clase del personaje la lista.
export function isClassSkill(char, skill) {
  const v = char?.skills?.[skill.key]?.classSkill;
  if (typeof v === 'boolean') return v;
  return autoClassSkill(char, skill);
}
const autoClassSkill = (char, skill) =>
  (Array.isArray(char?.classes) ? char.classes : []).some(c => isObj(c) && classById(c.id)?.classSkills.includes(skill.base));

// Valor a guardar al marcar/desmarcar: null (auto) si coincide con lo que daría auto ahora, si no el booleano.
export const classSkillValue = (char, skill, checked) => (checked === autoClassSkill(char, skill) ? null : !!checked);

// Nombre visible: «Saber (arcano)»; las libres se llaman solo por el detalle.
export function skillTitle(skill, detail) {
  const d = String(detail ?? '').trim();
  if (skill.custom) return d || skill.name;
  return skill.base === skill.key ? skill.name : d ? `${skill.name} (${d})` : `${skill.name} (…)`;
}

// ¿Coincide la habilidad con la búsqueda (nombre o detalle, sin tildes ni mayúsculas)?
export const skillMatches = (skill, detail, query) => matchesQuery(`${skill.name} ${detail ?? ''}`, query);

// Texto de la nota de bonos de objetos/efectos; '' si no hay.
export const bonusNote = v => (Number(v) ? `${v > 0 ? '+' : '−'}${Math.abs(v)} de objetos/efectos` : '');

// Destinos de las líneas «+X a Y» (StatTarget) con su etiqueta en español.
export const MOD_TARGETS = [['fue', 'FUE'], ['des', 'DES'], ['con', 'CON'], ['int', 'INT'], ['sab', 'SAB'], ['car', 'CAR'],
  ['ca', 'CA'], ['ca.natural', 'CA natural'], ['ca.desvio', 'Desvío'], ['ca.toque', 'CA toque'], ['init', 'Iniciativa'],
  ['presa', 'Presa'], ['bab', 'At. base'], ['fort', 'Fortaleza'], ['ref', 'Reflejos'], ['vol', 'Voluntad'],
  ['vel', 'Velocidad'], ['pg.max', 'PG máx.'], ['rc', 'RC']];

export function targetLabel(target) {
  const t = MOD_TARGETS.find(x => x[0] === target);
  if (t) return t[1];
  if (String(target).startsWith('skill:')) {
    const key = target.slice(6), s = SKILLS.find(x => x.key === key);
    const n = s && s.base !== s.key ? ` ${key.slice(s.base.length + 1)}` : '';
    return `Habilidad: ${s ? s.name + n : key}`;
  }
  return String(target);
}

export const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
// «+4 a Iniciativa»
export const modText = m => `${signed(Number(m?.value) || 0)} a ${targetLabel(m?.target)}`;
// Ficha compacta: «+2 CA», «+4 Saltar».
export const chipText = m => `${signed(Number(m?.value) || 0)} ${targetLabel(m?.target).replace(/^Habilidad: /, '')}`;

// Usos por día: máx 1–20 (entero) y used siempre en 0..max.
export const clampUses = (max, used) => {
  const m = Math.min(20, Math.max(1, Math.round(Number(max)) || 1));
  return { max: m, used: Math.min(m, Math.max(0, Math.round(Number(used)) || 0)) };
};
// Marcar la casilla i (1..max): si ya estaba marcada hasta i, se baja a i-1.
export const toggleUse = (used, i) => (used >= i ? i - 1 : i);
export const restUses = uses => uses.map(u => ({ ...u, used: 0 }));

// Tirada → «d20 = 14» o «d20 (12) + 5 = 17».
export const rollText = e => `d${e.sides}${e.mod ? ` (${e.die}) ${e.mod > 0 ? '+' : '−'} ${Math.abs(e.mod)}` : ''} = ${e.total < 0 ? '−' + -e.total : e.total}`;
// 'crit' | 'fumble' | null: solo 20 o 1 naturales en d20.
export const natural = e => (e?.sides !== 20 ? null : e.die === 20 ? 'crit' : e.die === 1 ? 'fumble' : null);

// ---- Ajustes: copias de seguridad ----
const pad2 = n => String(n).padStart(2, '0');
// Nombre del archivo con la fecha local.
export const backupName = d => `MyRPG-copia-${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}.json`;

// «Última copia: …»; warn si nunca o ≥ 14 días (o fecha ilegible).
export function backupStatus(lastBackup, now = new Date()) {
  const t = Date.parse(lastBackup ?? '');
  if (!lastBackup || Number.isNaN(t)) return { text: 'Nunca has guardado una copia', warn: true };
  const days = Math.max(0, Math.floor((now.getTime() - t) / 864e5));
  const text = days === 0 ? 'Última copia: hoy' : days === 1 ? 'Última copia: hace 1 día' : `Última copia: hace ${days} días`;
  return { text, warn: days >= 14 };
}

// Sustituye personajes, activo y schema de db por los de una copia ya validada; conserva db.settings.
export function replaceProfiles(db, backupDb) {
  db.profiles = backupDb.profiles; db.activeId = backupDb.activeId; db.schema = backupDb.schema;
  return db;
}
