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
