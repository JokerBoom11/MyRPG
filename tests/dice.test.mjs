import { test } from 'node:test';
import assert from 'node:assert/strict';
import { roll, rollWith, pushHistory, deathRoll } from '../js/dice.js';

test('roll and history', () => {
  const r = (seq => () => seq.shift())([0, 0.999, 0.5]);
  assert.equal(roll(20, r), 1); assert.equal(roll(20, r), 20); assert.equal(roll(6, r), 4);
  assert.equal(rollWith(20, 3, () => 0.5).total, 14);
  assert.equal(pushHistory(Array(20).fill(0), 1).length, 20);
  let dth = {succ:0, fail:0, log:[]}; dth = deathRoll(dth, () => 0.45); assert.deepEqual([dth.succ, dth.log[0].roll], [1, 10]);
  dth = {succ:0, fail:3, log:[]}; assert.equal(deathRoll(dth, () => 0).fail, 3);
});

test('cryptoRng en [0,1) y rollWith la acepta', async () => {
  const { cryptoRng } = await import('../js/dice.js');
  for (let i = 0; i < 200; i++) { const v = cryptoRng(); assert.ok(v >= 0 && v < 1); }
  for (let i = 0; i < 200; i++) { const r = rollWith(4, 0, cryptoRng); assert.ok(r.die >= 1 && r.die <= 4); }
});
