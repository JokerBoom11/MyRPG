import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const listed = new Set([...sw.matchAll(/'([^']+)'/g)].map(m => m[1]));
const walk = d => readdirSync(new URL('../' + d, import.meta.url), { withFileTypes: true })
  .flatMap(e => e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]);

test('sw.js precachea todos los ficheros de la app', () => {
  const files = ['index.html', 'manifest.webmanifest', ...['js', 'css', 'assets'].flatMap(walk)];
  assert.deepEqual(files.filter(f => !listed.has(f)), []);
});
test('sw.js no lista ficheros que no existen', () => {
  const files = new Set(['./', 'index.html', 'manifest.webmanifest', ...['js', 'css', 'assets'].flatMap(walk)]);
  const fileList = sw.match(/const FILES = \[([\s\S]*?)\];/)[1];
  const bad = [...fileList.matchAll(/'([^']+)'/g)].map(m => m[1]).filter(f => !files.has(f));
  assert.deepEqual(bad, []);
});
test('v1.4: el mapa del selector vuelve a ir dentro de picker.js (sin assets/map.svg)', () => {
  assert.ok(!listed.has('assets/map.svg'));
  const picker = readFileSync(new URL('../js/ui/picker.js', import.meta.url), 'utf8');
  assert.ok(!picker.includes('map.svg'));
  assert.ok(!/feTurbulence|feGaussianBlur/.test(picker), 'sin filtros SVG a pantalla completa');
});
