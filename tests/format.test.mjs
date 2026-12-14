import test from 'node:test';
import assert from 'node:assert/strict';
import { keypadResult, statView, classSummary, profileList } from '../js/ui/format.js';
import { TABS } from '../js/ui/tabs.js';

test('statView: auto y manual', () => {
  assert.deepEqual(statView({ auto: 4, value: 4, manual: false }), { value: '4', manual: false, sub: '' });
  assert.deepEqual(statView({ auto: 4, value: 9, manual: true }), { value: '9', manual: true, sub: 'manual (auto 4)' });
  assert.deepEqual(statView({ auto: 4, manual: 0 }), { value: '0', manual: true, sub: 'manual (auto 4)' });
  assert.equal(statView({ auto: 4, manual: null }).value, '4');
  assert.equal(statView(undefined).sub, '');
});
test('classSummary tolera basura', () => {
  assert.equal(classSummary({ classes: [{ id: 'bardo', level: 3 }, null, { id: null, custom: 'Otra', level: 2 }] }), 'Bardo 3 / Otra 2');
  assert.equal(classSummary({}), 'Sin clase');
  assert.equal(classSummary({ classes: [{ id: null, custom: '', level: 1 }] }), 'Sin clase');
});
test('profileList salta null', () => assert.equal(profileList({ profiles: { a: null, b: {} } }).length, 1));
test('TABS: 18 únicas, 5 en la barra', () => {
  assert.equal(new Set(TABS.map(x => x.id)).size, 18);
  assert.equal(TABS.filter(x => x.main).length, 5);
});
test('keypadResult: «-» incompleto no hace nada', () => {
  assert.deepEqual(keypadResult('-'), { done: false });
  assert.deepEqual(keypadResult(''), { done: true, value: null });
  assert.deepEqual(keypadResult('-3'), { done: true, value: -3 });
});

import { applyHp, clampMana } from '../js/ui/format.js';
test('applyHp: daño gasta temp primero, curación topa en max', () => {
  assert.deepEqual(applyHp({ current: 0, temp: 5, nonlethal: 2 }, -12, 10), { current: -7, temp: 0, nonlethal: 2 });
  assert.deepEqual(applyHp({ current: 8, temp: 5 }, -3, 10), { current: 8, temp: 2 });
  assert.equal(applyHp({ current: -7, temp: 0 }, 20, 10).current, 10);
  assert.equal(applyHp({ current: 12, temp: 0 }, 1, 10).current, 12);
});
test('clampMana', () => {
  assert.equal(clampMana(15, 10), 10);
  assert.equal(clampMana(-1, 10), 0);
  assert.equal(clampMana(15, 0), 15);
});
test('applyHp: max 0 sin tope, delta 0, temp vacío', () => {
  assert.equal(applyHp({ current: 0, temp: 0 }, 3, 0).current, 3);
  assert.deepEqual(applyHp({ current: 4, temp: 1 }, 0, 10), { current: 4, temp: 1 });
  assert.deepEqual(applyHp({ current: 5, temp: '' }, -2, 10), { current: 3, temp: 0 });
});

import { cropRect, traitEntries, numOr } from '../js/ui/format.js';
test('cropRect: sin zoom ni desplazamiento recorta el cuadrado central', () => {
  assert.deepEqual(cropRect({ imgW: 400, imgH: 200, stage: 100, zoom: 1, offsetX: 0, offsetY: 0 }), { sx: 100, sy: 0, sw: 200, sh: 200 });
  assert.deepEqual(cropRect({ imgW: 200, imgH: 400, stage: 100, zoom: 1, offsetX: 0, offsetY: 0 }), { sx: 0, sy: 100, sw: 200, sh: 200 });
});
test('cropRect: zoom y desplazamiento (px del escenario)', () => {
  // 400×400 en escenario de 100: escala 0.25; zoom 2 → 0.5; ver 200×200; mover la imagen 20 px a la derecha = 40 px de imagen a la izquierda
  assert.deepEqual(cropRect({ imgW: 400, imgH: 400, stage: 100, zoom: 2, offsetX: 20, offsetY: -10 }), { sx: 60, sy: 120, sw: 200, sh: 200 });
});
test('cropRect: nunca deja el círculo vacío (se ciñe a la imagen y zoom ≥ 1)', () => {
  assert.deepEqual(cropRect({ imgW: 400, imgH: 200, stage: 100, zoom: 1, offsetX: 999, offsetY: -999 }), { sx: 0, sy: 0, sw: 200, sh: 200 });
  assert.deepEqual(cropRect({ imgW: 400, imgH: 200, stage: 100, zoom: 1, offsetX: -999, offsetY: 999 }), { sx: 200, sy: 0, sw: 200, sh: 200 });
  assert.deepEqual(cropRect({ imgW: 400, imgH: 400, stage: 100, zoom: .2, offsetX: 0, offsetY: 0 }), { sx: 0, sy: 0, sw: 400, sh: 400 });
  const r = cropRect({ imgW: 0, imgH: 0, stage: 0, zoom: NaN, offsetX: NaN, offsetY: 0 });
  assert.ok(Object.values(r).every(Number.isFinite) && r.sw > 0);
});
test('traitEntries: una por rasgo; sin raza, vacío', () => {
  let n = 0;
  const e = traitEntries({ traits: ['a', 'b'] }, () => 'i' + n++);
  assert.deepEqual(e[1], { id: 'i1', title: 'b', text: '', active: true, mods: [] });
  assert.deepEqual(traitEntries(null, () => 'x'), []);
});
test('numOr', () => {
  assert.equal(numOr('+3', 10), 3);
  assert.equal(numOr('', 10), 10);
  assert.equal(numOr('abc', 10), 10);
  assert.equal(numOr('-2', 10), -2);
});

import { classSkillValue, fold, isClassSkill, skillTitle, skillMatches, bonusNote } from '../js/ui/format.js';
import { SKILLS } from '../js/data/skills.js';
test('habilidades: búsqueda, clase y notas', () => {
  const sk = k => SKILLS.find(s => s.key === k);
  assert.equal(fold('Engañar'), 'enganar');
  assert.ok(skillMatches(sk('enganar'), '', 'ENGA'));
  assert.ok(skillMatches(sk('saber_1'), 'Arcano', 'arcá'));
  assert.ok(!skillMatches(sk('saber_1'), 'Arcano', 'historia'));
  assert.equal(skillTitle(sk('saber_1'), ' arcano '), 'Saber (arcano)');
  assert.equal(skillTitle(sk('libre_1'), 'Cocinar'), 'Cocinar');
  const ch = { classes: [{ id: 'mago' }], skills: { saber_1: { classSkill: null }, avistar: { classSkill: true }, concentracion: { classSkill: false } } };
  assert.equal(isClassSkill(ch, sk('saber_1')), true);
  assert.equal(isClassSkill(ch, sk('avistar')), true);
  assert.equal(isClassSkill(ch, sk('concentracion')), false);
  assert.equal(isClassSkill({ classes: [{ id: null }], skills: {} }, sk('saber_1')), false);
  assert.equal(bonusNote(5), '+5 de objetos/efectos');
  assert.equal(bonusNote(-2), '−2 de objetos/efectos');
  assert.equal(bonusNote(0), '');
});

test('classSkillValue: vuelve a auto cuando coincide', () => {
  const sk = SKILLS.find(s => s.key === 'concentracion'), av = SKILLS.find(s => s.key === 'avistar');
  const ch = { classes: [{ id: 'mago' }], skills: {} };
  assert.equal(classSkillValue(ch, sk, true), null);
  assert.equal(classSkillValue(ch, sk, false), false);
  assert.equal(classSkillValue(ch, av, false), null);
  assert.equal(classSkillValue(ch, av, true), true);
});

test('modText y targetLabel', async () => {
  const { modText, targetLabel } = await import('../js/ui/format.js');
  assert.equal(modText({ target: 'init', value: 4 }), '+4 a Iniciativa');
  assert.equal(modText({ target: 'fue', value: -2 }), '−2 a FUE');
  assert.equal(targetLabel('skill:avistar'), 'Habilidad: Avistar');
  assert.equal(targetLabel('skill:artesania_2'), 'Habilidad: Artesanía 2');
  assert.equal(targetLabel('pg.max'), 'PG máx.');
});

import { clampUses, toggleUse, restUses } from '../js/ui/format.js';
test('usos por día: clamp, toggle y descanso', () => {
  assert.deepEqual(clampUses(99, 5), { max: 20, used: 5 });
  assert.deepEqual(clampUses(0, 3), { max: 1, used: 1 });
  assert.deepEqual(clampUses(2, 5), { max: 2, used: 2 });
  assert.deepEqual(clampUses('x', -1), { max: 1, used: 0 });
  assert.equal(toggleUse(0, 2), 2);
  assert.equal(toggleUse(2, 2), 1);
  assert.deepEqual(restUses([{ max: 3, used: 2 }]), [{ max: 3, used: 0 }]);
});

test('rollText y natural', async () => {
  const { rollText, natural } = await import('../js/ui/format.js');
  assert.equal(rollText({ sides: 20, die: 14, mod: 0, total: 14 }), 'd20 = 14');
  assert.equal(rollText({ sides: 20, die: 12, mod: 5, total: 17 }), 'd20 (12) + 5 = 17');
  assert.equal(rollText({ sides: 6, die: 3, mod: -2, total: 1 }), 'd6 (3) − 2 = 1');
  assert.equal(rollText({ sides: 20, die: 1, mod: -3, total: -2 }), 'd20 (1) − 3 = −2');
  assert.equal(natural({ sides: 20, die: 20 }), 'crit');
  assert.equal(natural({ sides: 20, die: 1 }), 'fumble');
  assert.equal(natural({ sides: 12, die: 1 }), null);
  assert.equal(natural({ sides: 20, die: 7 }), null);
  assert.equal(natural(null), null);
});

import { backupName, backupStatus, replaceProfiles } from '../js/ui/format.js';
test('backupName usa fecha local con ceros', () => assert.equal(backupName(new Date(2026, 0, 5)), 'MyRPG-copia-2026-01-05.json'));
test('backupStatus: nunca, hoy, días y aviso a los 14', () => {
  const now = new Date('2026-12-20T12:00:00Z');
  assert.deepEqual(backupStatus(null, now), { text: 'Nunca has guardado una copia', warn: true });
  assert.equal(backupStatus('basura', now).warn, true);
  assert.deepEqual(backupStatus('2026-12-20T08:00:00Z', now), { text: 'Última copia: hoy', warn: false });
  assert.deepEqual(backupStatus('2026-12-19T08:00:00Z', now), { text: 'Última copia: hace 1 día', warn: false });
  assert.deepEqual(backupStatus('2026-12-07T12:00:00Z', now), { text: 'Última copia: hace 13 días', warn: false });
  assert.equal(backupStatus('2026-12-06T12:00:00Z', now).warn, true);
});
test('replaceProfiles conserva settings', () => {
  const db = { schema: 1, activeId: 'a', profiles: { a: {} }, settings: { effects: false } };
  replaceProfiles(db, { schema: 1, activeId: 'b', profiles: { b: {} } });
  assert.deepEqual(db, { schema: 1, activeId: 'b', profiles: { b: {} }, settings: { effects: false } });
});
test('TABS: cada pestaña tiene un icono definido (index.html o decor.js)', async () => {
  const { readFileSync } = await import('node:fs');
  const { DEFS } = await import('../js/ui/decor.js');
  const all = readFileSync(new URL('../index.html', import.meta.url), 'utf8') + DEFS;
  for (const t of TABS) assert.ok(t.icon && all.includes(`id="${t.icon}"`), t.id);
  assert.ok(all.includes('id="i-mas"'));
  assert.ok(!/crown|corona/i.test(DEFS));
});

import { matchesQuery, matchingLines, chipText } from '../js/ui/format.js';
test('matchesQuery: sin tildes ni mayúsculas; vacío coincide con todo', () => {
  assert.equal(matchesQuery('Ataque Poderoso', 'poder'), true);
  assert.equal(matchesQuery('Visión en la oscuridad', 'VISION'), true);
  assert.equal(matchesQuery('Esquiva', 'óscuridad'), false);
  assert.equal(matchesQuery('lo que sea', '  '), true);
  assert.equal(matchesQuery(null, ''), true);
  assert.equal(matchesQuery(undefined, 'x'), false);
});
test('matchingLines: líneas no vacías que coinciden; consulta vacía = ninguna', () => {
  assert.deepEqual(matchingLines('Bola de fuego\nRayo\n\nMuro de FUEGO', 'fuégo'), ['Bola de fuego', 'Muro de FUEGO']);
  assert.deepEqual(matchingLines('Bola de fuego', ' '), []);
  assert.deepEqual(matchingLines(undefined, 'a'), []);
});
test('chipText: «+2 CA», «+4 Saltar», «−1 Reflejos»', () => {
  assert.equal(chipText({ target: 'ca', value: 2 }), '+2 CA');
  assert.equal(chipText({ target: 'skill:saltar', value: 4 }), '+4 Saltar');
  assert.equal(chipText({ target: 'ref', value: -1 }), '−1 Reflejos');
  assert.equal(chipText({ target: 'fue', value: 'x' }), '0 FUE');
});
