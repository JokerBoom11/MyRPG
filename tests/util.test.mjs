import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseNum, debounce, uid } from '../js/util.js';

test('parseNum', () => {
  assert.equal(parseNum('3'), 3); assert.equal(parseNum('+3'), 3); assert.equal(parseNum('-2'), -2);
  assert.equal(parseNum(' 7 '), 7); assert.equal(parseNum(''), null); assert.equal(parseNum('-'), null);
  assert.equal(parseNum('abc'), null); assert.equal(parseNum('3,5'), 3); assert.equal(parseNum(null), null);
});

test('debounce coalesces calls and flush runs pending call', () => {
  let n = 0;
  const f = debounce(() => n++, 50);
  f(); f(); f.flush();
  assert.equal(n, 1);
  f(); f.cancel(); f.flush();
  assert.equal(n, 1);
});

test('uid returns distinct values', () => {
  assert.notEqual(uid(), uid());
});
