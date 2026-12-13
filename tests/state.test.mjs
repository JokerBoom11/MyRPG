import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadDB, saveDB, migrate, exportBackup, parseBackup, addProfile, removeProfile, activeChar, setPath, getPath, newCharacter } from '../js/state.js';

const fakeStorage = () => { const m = new Map(); return { m, getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => { m.set(k, String(v)); } }; };
const quotaStorage = (base) => ({ getItem: k => base.getItem(k), setItem() { const e = new Error('full'); e.name = 'QuotaExceededError'; throw e; } });

test('guardar, cargar, cuota, copias, migración y perfiles', () => {
  const s = fakeStorage(); const db = loadDB(s); assert.equal(Object.keys(db.profiles).length, 1);
  activeChar(db).info.nombre = 'Thorgar'; assert.deepEqual(saveDB(s, db), { ok: true });
  assert.equal(activeChar(loadDB(s)).info.nombre, 'Thorgar');
  const q = quotaStorage(s); activeChar(db).photo = 'x'.repeat(10); assert.deepEqual(saveDB(q, db), { ok: false, error: 'quota' });
  assert.equal(activeChar(loadDB(s)).info.nombre, 'Thorgar');
  assert.equal(parseBackup('{oops').ok, false); assert.equal(parseBackup('{"foo":1}').ok, false);
  const back = parseBackup(exportBackup(db)); assert.equal(back.ok, true); assert.equal(activeChar(back.db).info.nombre, 'Thorgar');
  const old = { schema: 1, activeId: 'a', profiles: { a: { id: 'a', info: { nombre: 'Viejo' } } } };
  const m = migrate(old); assert.equal(activeChar(m).info.nombre, 'Viejo'); assert.ok(Array.isArray(activeChar(m).feats)); assert.equal(activeChar(m).theme, 'forja');
  assert.equal(activeChar(m).id, 'a'); assert.equal(m.settings.effects, true);
  assert.equal(Object.keys(removeProfile(addProfile(loadDB(fakeStorage()), 'B'), activeChar(db).id).profiles).length >= 1, true);
  const o = { a: { b: [{ c: 1 }] } }; setPath(o, 'a.b.0.c', 5); assert.equal(getPath(o, 'a.b.0.c'), 5);
});

test('loadDB con JSON corrupto no lo pisa: lo aparta', () => {
  const s = fakeStorage(); s.setItem('myrpg', '{roto');
  const db = loadDB(s);
  assert.equal(Object.keys(db.profiles).length, 1);
  assert.ok([...s.m].some(([k, v]) => k.startsWith('myrpg.corrupt.') && v === '{roto'));
});

test('removeProfile del último crea uno nuevo; schema futuro intacto; newCharacter', () => {
  const db = loadDB(fakeStorage()); const id = activeChar(db).id;
  removeProfile(db, id); assert.equal(Object.keys(db.profiles).length, 1); assert.notEqual(activeChar(db).id, id);
  const fut = { schema: 99, x: 1 }; assert.equal(migrate(fut), fut);
  const c = newCharacter('Z'); assert.equal(c.info.nombre, 'Z'); assert.equal(c.skills.avistar.classSkill, null); assert.equal(c.armor.desMax, null);
});

test('fix round 1: perfiles basura, nulls, storage que falla, prototype', () => {
  assert.equal(parseBackup('{"app":"MyRPG","schema":1,"profiles":{"a":null}}').ok, false);
  const m = migrate({ schema: 1, activeId: 'a', profiles: { a: { id: 'a', armor: null, info: null } } });
  assert.equal(activeChar(m).armor.bonus, 0); assert.equal(activeChar(m).info.nombre, '');
  const m2 = migrate({ schema: 1, activeId: 'zz', profiles: { a: null, b: { id: 'b' } } });
  assert.equal(m2.activeId, 'b');
  const m3 = migrate({ schema: 1, activeId: 'a', profiles: { a: null } });
  assert.ok(activeChar(m3) && typeof activeChar(m3) === 'object');
  const bad = { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('y'); } };
  assert.equal(Object.keys(loadDB(bad).profiles).length, 1);
  const s = { getItem: () => '{roto', setItem: () => { throw new Error('y'); } };
  assert.equal(Object.keys(loadDB(s).profiles).length, 1);
  const o = {}; setPath(o, '__proto__.x', 1); setPath(o, 'constructor.prototype.y', 1);
  assert.equal({}.x, undefined); assert.equal({}.y, undefined); assert.equal(getPath(o, '__proto__.x'), undefined);
});

test('migrate: entradas no objeto, null por array, foto y copia corrupta fallida', () => {
  const m = migrate({ schema: 1, activeId: 'a', profiles: { a: { id: 'a', items: [null, { id: 'x', mods: [] }, 5], death: { log: null }, effects: { good: [null], bad: null },
    classes: [null], dice: { history: [null, { total: 3 }] }, photo: 'https://x.test/a.png' } } });
  const c = activeChar(m);
  assert.deepEqual(c.items, [{ id: 'x', mods: [] }]);
  assert.deepEqual(c.death.log, []); assert.deepEqual(c.effects.good, []); assert.deepEqual(c.effects.bad, []);
  assert.deepEqual(c.classes, []); assert.deepEqual(c.dice.history, [{ total: 3 }]);
  assert.equal(c.photo, '');
  assert.equal(activeChar(migrate({ schema: 1, activeId: 'a', profiles: { a: { id: 'a', photo: 'data:image/jpeg;base64,AA' } } })).photo, 'data:image/jpeg;base64,AA');
  const s = fakeStorage(); s.setItem('myrpg', '{roto'); s.setItem = () => { throw new Error('full'); };
  assert.equal(loadDB(s).lostCopy, true);
  assert.equal('lostCopy' in loadDB(fakeStorage()), false);
});

test('loadDB libera before-restore y reintenta la copia corrupta', () => {
  const s = fakeStorage(); s.setItem('myrpg', '{roto'); s.setItem('myrpg.before-restore', 'x');
  const set = s.setItem; s.removeItem = k => s.m.delete(k);
  s.setItem = (k, v) => { if (k.includes('.corrupt.') && s.m.has('myrpg.before-restore')) throw new Error('full'); set(k, v); };
  const db = loadDB(s);
  assert.equal('lostCopy' in db, false);
  assert.ok([...s.m.keys()].some(k => k.startsWith('myrpg.corrupt.')));
});
