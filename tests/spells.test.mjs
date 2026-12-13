import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spellDC, bonusSpells, spellTable } from '../js/spells.js';

const ab = b => ({ base: b, temp: null });
// Personaje mínimo con una sola clase y puntuaciones base (resto 10), sin raza.
const charWith = (classId, level, scores = {}) => {
  const abilities = { fue: ab(10), des: ab(10), con: ab(10), int: ab(10), sab: ab(10), car: ab(10) };
  for (const [k, v] of Object.entries(scores)) abilities[k] = ab(v);
  return {
    race: { id: null, custom: '', choice: null }, classes: [{ id: classId, custom: '', level }],
    abilities,
    inputs: { natural: 0, desvio: 0, caVarios: 0, initVarios: 0, presaVarios: 0, rc: 0, rd: '',
      saves: { fort: { magico: 0, varios: 0, temp: 0 }, ref: { magico: 0, varios: 0, temp: 0 }, vol: { magico: 0, varios: 0, temp: 0 } } },
    overrides: {}, armor: { bonus: 0, desMax: null }, shield: { bonus: 0 },
    items: [], racialTraits: [], classTraits: [], feats: [], effects: { good: [], bad: [] },
  };
};

test('dc and bonus spells', () => {
  assert.equal(spellDC(1, 3), 14);
  assert.deepEqual([1,2,3,4].map(l=>bonusSpells(3,l)), [1,1,1,0]);
  assert.deepEqual([1,2,5].map(l=>bonusSpells(5,l)), [2,1,1]);
  assert.equal(bonusSpells(-1,1), 0); assert.equal(bonusSpells(3,0), 0);
});

test('spell table for mago and paladin', () => {
  const t = spellTable(charWith('mago',1,{int:16}), {id:'mago',level:1});
  assert.deepEqual([t[0].perDay, t[1].perDay, t[1].bonus, t[1].dc, t[2].perDay], [3,1,1,14,null]);
  assert.equal(spellTable(charWith('paladin',4,{sab:12}),{id:'paladin',level:4})[1].bonus, 1);
  assert.equal(spellTable(charWith('paladin',4,{sab:10}),{id:'paladin',level:4})[1].canCast, false);
});
