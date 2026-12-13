import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SKILLS } from '../js/data/skills.js';
import { CLASSES, classById } from '../js/data/classes.js';
import { RACES, raceById } from '../js/data/races.js';

test('datos de clases y habilidades', () => {
  assert.equal(CLASSES.length, 15);
  assert.equal(SKILLS.filter(s=>s.base==='saber').length, 5);
  assert.equal(SKILLS.find(s=>s.key==='nadar').armor, 2);
  const g = classById('guerrero'); assert.deepEqual([g.hd, g.bab, g.skillPts], [10,'good',2]);
  assert.deepEqual(g.saves, {fort:'good', ref:'poor', vol:'poor'});
  const m = classById('mago'); assert.equal(m.caster.perDay[0][0], 3); assert.equal(m.caster.perDay[0][1], 1);
  assert.equal(m.caster.perDay[19][9], 4);
  const hz = classById('hechicero'); assert.deepEqual(hz.caster.known[0].slice(0,2), [4,2]);
  assert.equal(classById('paladin').caster.perDay[3][1], 0);
  assert.equal(classById('paladin').caster.perDay[2][1], null);
  for (const c of CLASSES) {
    assert.ok(c.classSkills.every(k => SKILLS.some(s=>s.base===k)), c.id);
    if (c.caster) assert.equal(c.caster.perDay.length, 20);
    if (c.caster) assert.ok(c.caster.perDay.every(r => r.length === 10), c.id);
  }
  for (const id of ['caballero','chaman_dragon','embaucador','filo_ocaso']) assert.equal(classById(id).source,'MJ2');
});

test('datos de razas', () => {
  assert.equal(RACES.length, 38);
  const e = raceById('enano'); assert.deepEqual(e.abil, {con:2, sab:2, car:-2}); assert.equal(e.speed, 6);
  const hu = raceById('humano'); assert.equal(hu.choice, 2); assert.equal(hu.skillBonusPerLevel, 1);
  assert.equal(raceById('mediano').size, 'Pequeño');
  for (const r of RACES) { assert.ok(r.traits.length > 0, r.id); assert.ok(r.speed > 0, r.id); }
  assert.equal(new Set(RACES.map(r => r.id)).size, 38);
  const keys = new Set(SKILLS.map(s => s.key));
  for (const r of RACES) for (const m of r.mods) if (m.target.startsWith('skill:')) assert.ok(keys.has(m.target.slice(6)), r.id + m.target);
});
