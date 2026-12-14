import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSheetText, readNumber } from '../js/importer.js';
import { newCharacter } from '../js/state.js';

let n = 0;
const mk = () => `id${++n}`;
const parse = (text, char = newCharacter('Ana')) => parseSheetText(text, char, mk);
const byPath = (r, p) => r.changes.find(c => c.path === p);

test('readNumber: «+5», «-1», «−2», «16 (+3)», basura', () => {
  assert.equal(readNumber('+5'), 5);
  assert.equal(readNumber('-1'), -1);
  assert.equal(readNumber('−2'), -2);
  assert.equal(readNumber('16 (+3)'), 16);
  assert.equal(readNumber('9 m'), 9);
  assert.equal(readNumber('mucho'), null);
});

test('entrada vacía o solo espacios: nada', () => {
  assert.deepEqual(parse(''), { changes: [], unknown: [] });
  assert.deepEqual(parse('  \n\n '), { changes: [], unknown: [] });
  assert.deepEqual(parse(undefined), { changes: [], unknown: [] });
});

test('características: cambian la base para que el total sea el de la hoja (alias y «16 (+3)»)', () => {
  const r = parse('FUE: 16 (+3)\nDestreza: 14\ncarisma: 8');
  assert.equal(byPath(r, 'abilities.fue.base').to, 16);
  assert.equal(byPath(r, 'abilities.fue.base').toText, '16');
  assert.equal(byPath(r, 'abilities.des.base').to, 14);
  assert.equal(byPath(r, 'abilities.car.base').to, 8);
  assert.equal(byPath(r, 'abilities.fue.base').from, 10);
  assert.equal(byPath(r, 'abilities.fue.base').clear, 'fue');
  assert.equal(r.unknown.length, 0);
});

test('características con raza en la misma respuesta: la base descuenta el bono racial y quita el valor manual', async () => {
  const { applyChanges } = await import('../js/importer.js');
  const { derive } = await import('../js/calc.js');
  const c = newCharacter('Ana'); c.overrides.des = 11;
  const r = parseSheetText('Raza: Elfo\nDES: 18', c, mk);
  assert.equal(byPath(r, 'abilities.des.base').to, 16);
  applyChanges(c, r.changes);
  const d = derive(c);
  assert.equal(d.des.value, 18); assert.equal(d.des.manual, false); assert.equal(d['des.mod'].value, 4);
});

test('respuesta típica de una IA: tablas, sin dos puntos, grupos, CA con toque, PG, equipo y dinero', () => {
  const r = parse([
    '### Características', '| FUE | 14 | +2 |', '|---|---|---|', 'Constitución 12 (+1)',
    'PG: 32', 'CA: 17 (Toque 14, Desprevenido 13)', 'Salvaciones: Fort +5, Ref +8, Vol +2',
    'Habilidades: Avistar +8, Saber (religión) +3', 'Fort: +6, Ref: +9',
    'Armadura: Cota de mallas (+5)', 'Equipo: Espada larga, Mochila', 'Dinero: 120 po',
  ].join('\n'));
  assert.equal(byPath(r, 'abilities.fue.base').to, 14);
  assert.equal(byPath(r, 'abilities.con.base').to, 12);
  assert.equal(byPath(r, 'overrides.pg.max').to, 32);
  assert.equal(byPath(r, 'hp.current').to, 32);
  assert.equal(byPath(r, 'overrides.ca').to, 17);
  assert.equal(byPath(r, 'overrides.ca.toque').to, 14);
  assert.equal(byPath(r, 'overrides.ca.desprev').to, 13);
  assert.equal(byPath(r, 'overrides.fort').to, 6); // la última gana
  assert.equal(byPath(r, 'overrides.ref').to, 9);
  assert.equal(byPath(r, 'overrides.vol').to, 2);
  assert.equal(byPath(r, 'skills.avistar.total').to, '8');
  assert.equal(byPath(r, 'armor.name').to, 'Cota de mallas');
  assert.equal(byPath(r, 'armor.bonus').to, 5);
  assert.deepEqual(byPath(r, 'belongings').added.map(e => e.obj), ['Espada larga', 'Mochila', 'Dinero: 120 po']);
  assert.deepEqual(r.unknown, []);
});

test('undoChanges deshace exactamente lo aplicado (también tras guardarse como JSON)', async () => {
  const { applyChanges, undoChanges } = await import('../js/importer.js');
  const c = newCharacter('Ana'); c.overrides.ca = 15; c.feats.push({ id: 'f0', title: 'Esquiva', text: '', active: true, mods: [] });
  const before = JSON.stringify(c), undo = [];
  applyChanges(c, parseSheetText('Raza: Enano\nFUE: 16\nCA: 18\nDotes: Esquiva, Alerta\nEquipo: Hacha\nAvistar: +4', c, mk).changes, undo);
  assert.notEqual(JSON.stringify(c), before);
  undoChanges(c, JSON.parse(JSON.stringify(undo)));
  assert.equal(JSON.stringify(c), before);
});

test('negativo y «+3» en estadísticas manuales', () => {
  const r = parse('Iniciativa: +3\nRef: -1\nAt. base: +4\nCA: 17\nPG máx.: 32\nPG actuales: 20');
  assert.equal(byPath(r, 'overrides.init').to, 3);
  assert.equal(byPath(r, 'overrides.ref').to, -1);
  assert.equal(byPath(r, 'overrides.bab').to, 4);
  assert.equal(byPath(r, 'overrides.ca').to, 17);
  assert.equal(byPath(r, 'overrides.pg.max').to, 32);
  assert.equal(byPath(r, 'hp.current').to, 20);
  assert.equal(byPath(r, 'hp.current').manual, undefined);
});

test('textos de info, maná y velocidad', () => {
  const r = parse('Nombre: Thorin\nAlineamiento: Legal bueno\nCampaña: La Marca\nManá: 5\nManá máx.: 12\nVelocidad: 6 m');
  assert.equal(byPath(r, 'info.nombre').to, 'Thorin');
  assert.equal(byPath(r, 'info.nombre').from, 'Ana');
  assert.equal(byPath(r, 'info.alineamiento').to, 'Legal bueno');
  assert.equal(byPath(r, 'info.campana').to, 'La Marca');
  assert.equal(byPath(r, 'mana.current').to, 5);
  assert.equal(byPath(r, 'mana.max').to, 12);
  assert.equal(byPath(r, 'overrides.vel').to, 6);
});

test('habilidad con tilde y en mayúsculas', () => {
  const r = parse('reunir INFORMACION: +6\nTrato con animales: 2');
  assert.equal(byPath(r, 'skills.reunir_informacion.total').to, '6');
  assert.equal(byPath(r, 'skills.trato_animales.total').to, '2');
});

test('«Saber (religión)»: primer hueco libre, o el que ya tenga ese detalle', () => {
  const c = newCharacter('');
  c.skills.saber_1.detail = 'arcano';
  c.skills.saber_3.detail = 'Religion';
  const r = parse('Saber (religión): 7\nSaber (historia): 3\nArtesanía (herrería): 4', c);
  assert.equal(byPath(r, 'skills.saber_3.total').to, '7');
  assert.equal(byPath(r, 'skills.saber_3.detail'), undefined); // ya tenía ese detalle
  assert.equal(byPath(r, 'skills.saber_2.detail').to, 'historia');
  assert.equal(byPath(r, 'skills.saber_2.total').to, '3');
  assert.equal(byPath(r, 'skills.artesania_1.detail').to, 'herrería');
  assert.equal(byPath(r, 'skills.artesania_1.total').to, '4');
});

test('raza conocida y desconocida', () => {
  const c = newCharacter('');
  assert.deepEqual(byPath(parse('Raza: elfo', c), 'race').to, { ...c.race, id: 'elfo', custom: '' });
  assert.deepEqual(byPath(parse('Raza: Medio-dragón', c), 'race').to, { ...c.race, id: null, custom: 'Medio-dragón' });
});

test('clase con dos partes; sin ninguna conocida, quedan como libres', () => {
  const r = parse('Clase: Guerrero 3 / Pícaro 2');
  assert.deepEqual(byPath(r, 'classes').to, [{ id: 'guerrero', custom: '', level: 3 }, { id: 'picaro', custom: '', level: 2 }]);
  const r2 = parse('Clase: Mago 5');
  assert.deepEqual(byPath(r2, 'classes').to, [{ id: 'mago', custom: '', level: 5 }]);
  const r3 = parse('Clase: Artífice 4');
  assert.deepEqual(byPath(r3, 'classes').to, [{ id: null, custom: 'Artífice', level: 4 }]);
});

test('listas: añade sin duplicar (ya presentes, repetidas y en otra línea)', () => {
  const c = newCharacter('');
  c.feats = [{ id: 'x', title: 'Esquiva', text: '', active: true, mods: [] }];
  c.languages = [{ id: 'y', text: 'Común' }];
  const r = parse('Dotes: esquiva, Soltura con arma, Ataque poderoso, soltura con ARMA\nDotes: Alerta\nIdiomas: Común, Élfico\nObjetos: Anillo de protección +1', c);
  const feats = byPath(r, 'feats').to;
  assert.deepEqual(feats.map(f => f.title), ['Esquiva', 'Soltura con arma', 'Ataque poderoso', 'Alerta']);
  assert.deepEqual(Object.keys(feats[1]).sort(), ['active', 'id', 'mods', 'text', 'title']);
  assert.equal(c.feats.length, 1); // no muta el personaje
  assert.deepEqual(byPath(r, 'languages').to.map(l => l.text), ['Común', 'Élfico']);
  assert.deepEqual(Object.keys(byPath(r, 'languages').to[1]).sort(), ['id', 'text']);
  assert.equal(byPath(r, 'items').to[0].title, 'Anillo de protección +1');
  assert.equal(parse('Idiomas: común', c).changes.length, 0); // nada nuevo = sin cambio
});

test('líneas basura y valores ilegibles van a unknown; viñetas y negritas se toleran', () => {
  const r = parse('Hola, aquí tienes:\n- **FUE**: 12\nColor favorito: azul\nCA: muy alta\n```\nCON 14');
  assert.equal(byPath(r, 'abilities.fue.base').to, 12);
  assert.equal(byPath(r, 'abilities.con.base').to, 14);
  assert.deepEqual(r.unknown, ['Hola, aquí tienes:', 'Color favorito: azul', 'CA: muy alta']);
});

test('la misma clave dos veces: gana la última', () => {
  const r = parse('FUE: 12\nFUE: 14');
  assert.equal(r.changes.filter(c => c.path === 'abilities.fue.base').length, 1);
  assert.equal(byPath(r, 'abilities.fue.base').to, 14);
});

test('ACCEPTED_KEYS se usa en el prompt', async () => {
  const { PROMPT } = await import('../js/importer.js');
  for (const k of ['Nombre', 'FUE', 'Clase', 'Dotes', 'Saber (religión)', 'Maná máx.']) assert.ok(PROMPT.includes(k), k);
});

test('applyChanges: aplica solo lo marcado; claves con punto van enteras a overrides', async () => {
  const { applyChanges } = await import('../js/importer.js');
  const c = newCharacter('Ana');
  const r = parse('PG máx.: 30\nToque: 12\nNombre: Bo\nSaber (religión): 5\nDotes: Alerta', c);
  const n = applyChanges(c, r.changes.filter(x => x.path !== 'info.nombre'));
  assert.equal(n, r.changes.length - 1);
  assert.equal(c.overrides['pg.max'], 30);
  assert.equal(c.overrides['ca.toque'], 12);
  assert.equal(c.overrides.pg, undefined);
  assert.equal(c.info.nombre, 'Ana');
  assert.equal(c.skills.saber_1.detail, 'religión');
  assert.equal(c.skills.saber_1.total, '5');
  assert.equal(c.feats[0].title, 'Alerta');
});

test('valores iguales a los actuales no generan fila (pero se reconocen)', () => {
  const r = parse('Nombre: Ana\nFUE: 10\nManá: 0');
  assert.deepEqual(r, { changes: [], unknown: [] });
});

test('claves de Object.prototype no casan: constructor, toString, __proto__', () => {
  const c = newCharacter('Ana');
  const r = parse('constructor: x\ntoString: 3\n__proto__: 1\nhasOwnProperty: 2', c);
  assert.deepEqual(r.changes, []);
  assert.deepEqual(r.unknown, ['constructor: x', 'toString: 3', '__proto__: 1', 'hasOwnProperty: 2']);
  assert.equal(c.info.constructor, Object); // sin tocar
});

test('características fuera de 0–99 se ignoran', () => {
  const r = parse('FUE: 120\nDES: -3\nCON: 0\nINT: 99');
  assert.deepEqual(r.unknown, ['FUE: 120', 'DES: -3']);
  assert.equal(byPath(r, 'abilities.con.base').to, 0);
  assert.equal(byPath(r, 'abilities.int.base').to, 99);
});

test('clase sin ninguna conocida: aviso en la etiqueta', () => {
  assert.equal(byPath(parse('Clase: Artífice 4'), 'classes').label, 'Clase (clase no reconocida)');
  assert.equal(byPath(parse('Clase: Mago 4 / Artífice 1'), 'classes').label, 'Clase');
});

test('applyChanges en listas: añade solo lo nuevo a la lista actual (no la pisa)', async () => {
  const { applyChanges } = await import('../js/importer.js');
  const c = newCharacter('');
  const r = parse('Dotes: Alerta, Esquiva', c);
  c.feats.push({ id: 'z', title: 'Esquiva', text: 'añadida después', active: true, mods: [] }, { id: 'w', title: 'Duro', text: '', active: true, mods: [] });
  applyChanges(c, r.changes);
  assert.deepEqual(c.feats.map(f => f.title), ['Esquiva', 'Duro', 'Alerta']);
  assert.equal(c.feats[0].text, 'añadida después');
});

test('claves flexibles: abreviaturas, sinónimos, erratas y FOR = Fortaleza', () => {
  const r = parse([
    'Nombre del personaje: Brunhilda', 'Raza: Enana', 'Clase: Clerigo nivel 3', 'Dest: 12', 'Const. 16', 'Puntuación de Fuerza: 15',
    'Sabiduría total: 17', 'Carsima: 9', 'FOR +5', 'Refl: +1', 'Volunt. +6', 'Puntos de vida: 24',
    'Concentr.: +7', 'Saber religión +5', 'Mov. sigilosamente: -2', 'Escuchr: +3',
    'Tesoro: Cáliz de plata', 'Botín: Daga', 'Hechizos: Bendecir, Escudo de la fe',
    'Rasgos raciales: Visión en la oscuridad', 'Aptitudes de clase: Expulsar muertos vivientes', 'Piezas de oro: 45',
  ].join('\n'));
  assert.deepEqual(r.unknown, []);
  assert.equal(byPath(r, 'info.nombre').to, 'Brunhilda');
  assert.equal(byPath(r, 'race').to.id, 'enano');
  assert.equal(byPath(r, 'classes').to[0].id, 'clerigo');
  assert.equal(byPath(r, 'abilities.des.base').toText, '12');
  assert.equal(byPath(r, 'abilities.con.base').toText, '16');
  assert.equal(byPath(r, 'abilities.fue.base').toText, '15');
  assert.equal(byPath(r, 'abilities.sab.base').toText, '17');
  assert.equal(byPath(r, 'abilities.car.base').toText, '9');
  assert.equal(byPath(r, 'overrides.fort').to, 5);
  assert.equal(byPath(r, 'overrides.ref').to, 1);
  assert.equal(byPath(r, 'overrides.vol').to, 6);
  assert.equal(byPath(r, 'overrides.pg.max').to, 24);
  assert.equal(byPath(r, 'skills.concentracion.total').to, '7');
  assert.equal(byPath(r, 'skills.moverse_sigilosamente.total').to, '-2');
  assert.equal(byPath(r, 'skills.escuchar.total').to, '3');
  assert.ok(r.changes.some(c => /^skills\..*\.detail$/.test(c.path) && c.to === 'religión'));
  assert.deepEqual(byPath(r, 'belongings').added.map(e => e.obj), ['Cáliz de plata', 'Daga', 'Dinero: 45 po']);
  assert.equal(byPath(r, 'spells.list').to, 'Bendecir\nEscudo de la fe');
  assert.deepEqual(byPath(r, 'racialTraits').added.map(e => e.title), ['Visión en la oscuridad']);
  assert.deepEqual(byPath(r, 'classTraits').added.map(e => e.title), ['Expulsar muertos vivientes']);
});

test('claves flexibles: ningún nombre de habilidad se confunde con otra clave; lo ajeno sigue sin reconocerse', async () => {
  const { canon } = await import('../js/importer.js');
  const { SKILLS } = await import('../js/data/skills.js');
  const { fold } = await import('../js/ui/format.js');
  for (const s of SKILLS.filter(x => !x.custom)) { const k = fold(s.name).trim(); assert.equal(canon(k), k, s.name); }
  assert.deepEqual(parse('Color favorito: azul\nNotas: ninguna\nHola: 3').unknown, ['Color favorito: azul', 'Notas: ninguna', 'Hola: 3']);
});
