import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abilityMod, derive, skillBonuses } from '../js/calc.js';
import { raceById } from '../js/data/races.js';

const ab = b => ({ base: b, temp: null });
const blank = () => ({
  race: { id: null, custom: '', choice: null }, classes: [{ id: null, custom: '', level: 1 }],
  abilities: { fue: ab(10), des: ab(10), con: ab(10), int: ab(10), sab: ab(10), car: ab(10) },
  inputs: { natural: 0, desvio: 0, caVarios: 0, initVarios: 0, presaVarios: 0, rc: 0, rd: '',
    saves: { fort: { magico: 0, varios: 0, temp: 0 }, ref: { magico: 0, varios: 0, temp: 0 }, vol: { magico: 0, varios: 0, temp: 0 } } },
  overrides: {}, armor: { bonus: 0, desMax: null }, shield: { bonus: 0 },
  items: [], racialTraits: [], classTraits: [], feats: [], effects: { good: [], bad: [] },
});
const thorgar = () => {
  const c = blank();
  c.race = { id: 'humano', custom: '', choice: 'fue' };
  c.classes = [{ id: 'guerrero', level: 3 }, { id: 'picaro', level: 2 }];
  Object.assign(c.abilities, { fue: ab(14), des: ab(14), con: ab(14), int: ab(10), sab: ab(12), car: ab(8) });
  c.armor = { bonus: 5, desMax: 1 }; c.shield = { bonus: 1 };
  return c;
};

test('derive thorgar', () => {
  assert.deepEqual([1,8,9,10,11,12,18].map(abilityMod), [-5,-1,-1,0,0,1,4]);
  const d = derive(thorgar());
  assert.equal(d.fue.value, 16); assert.equal(d['fue.mod'].value, 3);
  assert.equal(d.bab.value, 4);
  assert.equal(d.fort.value, 3+2);
  assert.equal(d.ref.value, 4+2);
  assert.equal(d.vol.value, 1+1);
  assert.equal(d['ca.des'].value, 1);
  assert.equal(d.ca.value, 17); assert.equal(d['ca.toque'].value, 11); assert.equal(d['ca.desprev'].value, 16);
  assert.equal(d.init.value, 2); assert.equal(d.presa.value, 4+3);
  assert.equal(d['pg.max'].value, 10 + 2*6 + 2*4 + 2*5);
  assert.equal(d.skillpts.value, (2+0+1)*4 + (2+0+1)*2 + (8+0+1)*2);
  assert.deepEqual([d['ranks.class'].value, d['ranks.cross'].value], [8, 4]);
  assert.equal(d.vel.value, 9);
});

test('overrides', () => {
  const c = thorgar(); c.overrides['ca.des'] = 0;
  assert.equal(derive(c).ca.value, 16); assert.equal(derive(c).ca.manual, false);
  c.overrides.ca = 25;
  assert.deepEqual([derive(c).ca.value, derive(c).ca.auto, derive(c).ca.manual], [25,16,true]);
});

test('mod lines', () => {
  const e = thorgar(); e.feats.push({id:'f',title:'Iniciativa mejorada',text:'',mods:[{target:'init',value:4}]});
  e.effects.bad.push({id:'x',title:'Fatigado',active:true,mods:[{target:'fue',value:-2}]});
  e.effects.good.push({id:'y',title:'Bendecir',active:false,mods:[{target:'bab',value:1}]});
  assert.equal(derive(e).init.value, 6); assert.equal(derive(e).fue.value, 14); assert.equal(derive(e).bab.value, 4);
});

test('size, negative DES, blanks, temp, skill lines', () => {
  const s = thorgar(); s.abilities.des.base = 6; s.race = {id:'mediano', custom:'', choice:null};
  assert.equal(derive(s)['ca.desprev'].value, 10 + 5 + 1 - 1 + 1);
  assert.equal(derive(s).presa.value, 4 + abilityMod(s.abilities.fue.base + (raceById('mediano').abil.fue||0)) - 4);
  const z = blank(); const dz = derive(z);
  assert.deepEqual([dz.bab.value, dz.fort.value, dz['tam.ca'].value, dz.ca.value], [0, 0, 0, 10]);
  z.classes = [{id:null, custom:'Mi clase', level:3}]; assert.equal(derive(z).bab.value, 0);
  const t = thorgar(); t.abilities.fue.temp = 20; assert.equal(derive(t)['fue.mod'].value, 5);
  assert.equal(skillBonuses({...thorgar(), items:[{active:true,mods:[{target:'skill:esconderse',value:5}]}]}).esconderse, 5);
});

test('char.size explícito pisa el tamaño de la raza', () => {
  const c = blank(); c.size = 'Grande';
  assert.equal(derive(c)['tam.ca'].value, -1);
  c.size = ''; assert.equal(derive(c)['tam.ca'].value, 0);
});

test('mods malformados y size con claves de prototipo no rompen derive', () => {
  const c = blank(); c.items = [{ mods: [null] }, { mods: 5 }, { mods: [{ target: 'ca', value: 2 }] }];
  assert.doesNotThrow(() => derive(c));
  c.size = 'toString'; assert.equal(derive(c)['tam.ca'].value, 0);
});
