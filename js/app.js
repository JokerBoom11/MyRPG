// Arranque, navegación, tema, autoguardado y ctx.
import { h, debounce } from './util.js';
import { loadDB, saveDB, activeChar, setPath, newCharacter, SCHEMA, STORAGE_KEY, BEFORE_RESTORE, exportBackup } from './state.js';
import { derive } from './calc.js';
import { paintAll } from './ui/stat.js';
import { classSummary, replaceProfiles } from './ui/format.js';
import { TABS } from './ui/tabs.js';
import { injectDefs, ambient, ring, tabFx, valueFx } from './ui/decor.js';
import { openPicker } from './ui/picker.js';

export { TABS };
export { statField, keypad } from './ui/stat.js';

const $ = id => document.getElementById(id);
const THEMES = ['forja', 'infernal', 'arcano', 'celestial', 'runa', 'obsidiana', 'dragon', 'muerte'];

let storage = null;
try { storage = window.localStorage; } catch { /* almacenamiento bloqueado */ }
const memory = { getItem: () => null, setItem() { throw new Error('sin almacenamiento'); } };
const db = loadDB(storage ?? memory);
const readOnly = db.schema > SCHEMA || !!db.lostCopy; // datos de una versión más nueva o ilegibles sin copia: nunca guardar encima
let quotaShown = false;

function banner(text) { const b = $('banner'); b.textContent = text; b.hidden = false; }
if (db.lostCopy) banner('Los datos guardados no se pueden leer y no hay espacio para apartar una copia. No se guardará nada hasta que restaures una copia en Ajustes o liberes espacio en el navegador.');
else if (readOnly) banner('Estos datos son de una versión más nueva de MyRPG. Puedes verlos, pero no se guardará ningún cambio.');
else if (!storage) banner('El navegador bloquea el almacenamiento: los cambios no se guardarán.');

const persist = debounce(() => {
  if (readOnly || !storage) return;
  const r = saveDB(storage, db);
  if (r.ok) { quotaShown = false; if ($('banner').dataset.save) { $('banner').hidden = true; delete $('banner').dataset.save; } return; }
  if (quotaShown) return;
  quotaShown = true;
  banner(r.error === 'quota'
    ? 'Memoria llena: el último cambio no se pudo guardar (se conserva la versión anterior). Libera espacio, por ejemplo quitando la foto.'
    : 'No se pudo guardar. Haz una copia de seguridad cuando puedas.');
  $('banner').dataset.save = '1';
}, 300);
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') persist.flush(); });
addEventListener('pagehide', () => persist.flush());
// Otra pestaña/instancia guardó: no pisar sus datos con los nuestros; recargar para ver lo último.
addEventListener('storage', e => {
  if (readOnly || e.key !== STORAGE_KEY || (storage && e.storageArea !== storage)) return;
  persist.cancel(); location.reload();
});

const ctx = {
  // solo lectura: si no hay personaje usable, uno desechable solo para pintar (persist no guarda)
  db, char: (c => c && typeof c === 'object' ? c : readOnly ? newCharacter('') : c)(activeChar(db)), derived: {},
  // Escribe en el personaje de quien llama (cada pestaña va atada al suyo, ver show): nunca en otro aunque se haya cambiado.
  set(path, value) { setPath(this?.char ?? ctx.char, path, value); ctx.refresh(); ctx.save(); valueFx(); },
  refresh() {
    ctx.derived = derive(ctx.char);
    const root = document.documentElement;
    root.dataset.theme = THEMES.includes(ctx.char.theme) ? ctx.char.theme : 'forja';
    root.dataset.fx = db.settings?.effects === false ? 'off' : 'on';
    ambient(root.dataset.theme, root.dataset.fx === 'on');
    paintAll(document, ctx);
    paintHeader();
  },
  go: id => { location.hash = id; },
  // «¿Quién juega hoy?»: al elegir, entra en ese personaje y va a target (null = la pestaña del enlace actual).
  pick(target = null) {
    const opened = openPicker(ctx, id => {
      const ok = db.profiles[id] && typeof db.profiles[id] === 'object';
      ctx.switchProfile(id); // pinta la pestaña si el personaje es válido
      if (target && location.hash.slice(1) !== target) ctx.go(target);
      else if (!ok) show(); // nunca quedarse sin pintar
    }, { readOnly });
    if (!opened) show(); // sin botones que mostrar: directo a la ficha
  },
  save() { persist(); },
  // Cambia de personaje: tema, cabecera y pestaña actual se rehacen.
  switchProfile(id) {
    const c = db.profiles[id];
    if (!c || typeof c !== 'object') return;
    db.activeId = id; ctx.char = c;
    ctx.save(); show();
  },
  // Aplica una copia ya validada (parseBackup) y guarda en seguida.
  replaceAll(backupDb) {
    try { storage.setItem(BEFORE_RESTORE, exportBackup(db)); } catch { /* mejor esfuerzo */ }
    replaceProfiles(db, backupDb);
    if (readOnly) { // persist no guarda en solo lectura: escribir directo y recargar para arrancar con lo restaurado
      if (storage && saveDB(storage, db).ok) location.reload(); else banner('No se pudo guardar la copia restaurada. Libera espacio en el navegador e inténtalo de nuevo.');
      return;
    }
    ctx.switchProfile(db.activeId); persist.flush();
  },
  installEvent: null,
};
// Android/Chrome: guardar el evento de instalación (hay que registrarlo al arrancar).
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ctx.installEvent = e; dispatchEvent(new Event('myrpg:installable')); });

function paintHeader() {
  const c = ctx.char;
  $('who-name').textContent = c.info?.nombre || 'Sin nombre';
  $('who').setAttribute('aria-label', `Ver personaje: ${$('who-name').textContent}`);
  $('who-class').textContent = classSummary(c);
  const p = $('who-photo');
  if (c.photo && p.dataset.src !== c.photo) { p.dataset.src = c.photo; p.replaceChildren(h('img', { src: c.photo, alt: '' })); }
  else if (!c.photo && p.querySelector('img')) { delete p.dataset.src; p.replaceChildren(); }
  // anillo premium (Dracónico / Muerte) sobre la foto; se rehace solo si cambia el tema
  const want = THEMES.includes(c.theme) ? c.theme : 'forja', cur = p.querySelector('.pring');
  if ((cur?.dataset.theme ?? 'forja') !== want) { cur?.remove(); const r = ring(want); if (r) p.append(r); }
}

// ---- navegación ----
const view = $('view');
let navToken = 0, lastTab = null;
const ICON = id => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 46 46'); s.setAttribute('aria-hidden', 'true'); const u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#' + id); s.append(u); return s; };

function buildNav() {
  $('nav').replaceChildren(
    ...TABS.filter(t => t.main).map(t => h('button', { type: 'button', class: 'it', dataset: { tab: t.id }, onclick: () => ctx.go(t.id) },
      h('span', { class: 'ic' }, ICON(t.icon)), h('span', { class: 'nl' }, t.label))),
    h('button', { type: 'button', class: 'it', dataset: { tab: 'mas' }, 'aria-haspopup': 'dialog', onclick: () => toggleMore(true) },
      h('span', { class: 'ic' }, ICON('i-mas')), h('span', { class: 'nl' }, 'Más')));
  $('more-grid').replaceChildren(...TABS.filter(t => !t.main).map(t =>
    h('button', { type: 'button', class: 'more-it', dataset: { tab: t.id }, onclick: () => ctx.go(t.id) },
      h('span', { class: 'ic' }, ICON(t.icon)), h('span', { class: 'nl' }, t.label))));
}

function toggleMore(open) {
  const m = $('more');
  if (!open && m.hidden) return;
  m.hidden = false;
  // doble frame para que la transición de entrada se vea
  requestAnimationFrame(() => requestAnimationFrame(() => m.classList.toggle('open', open)));
  if (!open) setTimeout(() => { if (!m.classList.contains('open')) m.hidden = true; }, 260);
  else m.querySelector('.more-it')?.focus();
}
$('more').addEventListener('click', e => { if (e.target.closest('[data-close]')) toggleMore(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && $('more').classList.contains('open')) toggleMore(false); });
$('logo').addEventListener('click', () => ctx.go('inicio'));
$('who').addEventListener('click', () => ctx.go('personaje'));

const soon = tab => h('section', { class: 'soon' }, h('h2', {}, tab.label), h('p', {}, 'Próximamente'));

async function show() {
  const tab = TABS.find(t => t.id === location.hash.slice(1)) ?? TABS[0];
  const token = ++navToken;
  toggleMore(false);
  for (const b of document.querySelectorAll('[data-tab]')) {
    const on = b.dataset.tab === tab.id || (b.dataset.tab === 'mas' && !tab.main);
    b.classList.toggle('on', on);
    if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  }
  let mod = null;
  try { mod = await import(tab.module); } catch { /* módulo aún no existe */ }
  if (token !== navToken) return;
  const body = h('div', { class: 'tab', dataset: { tab: tab.id } });
  view.replaceChildren(body);
  // La pestaña recibe un ctx atado a ESTE personaje: si algo suyo guarda tarde (tras cambiar de personaje), va a su dueño.
  const own = Object.create(ctx, { char: { value: ctx.char, enumerable: true } });
  try {
    if (mod?.render) mod.render(body, own, tab.id); else body.append(soon(tab));
  } catch (err) {
    console.error(err);
    body.replaceChildren(h('section', { class: 'soon' }, h('p', {}, 'No se pudo mostrar esta pestaña.')));
  }
  try { ctx.refresh(); } catch (err) { console.error(err); }
  if (lastTab && lastTab !== tab.id) tabFx(); // efecto premium al cambiar de pestaña (no al arrancar)
  lastTab = tab.id;
  scrollTo(0, 0);
  view.focus({ preventScroll: true });
}

injectDefs();
buildNav();
try { ctx.refresh(); } catch (err) { console.error(err); banner('Hay datos dañados y no se pudo pintar la ficha. Abre Ajustes para restaurar una copia.'); }
addEventListener('hashchange', show);
// Al abrir: siempre la pantalla de personajes; luego Inicio o la pestaña del enlace (#caract…).
try { ctx.pick(); } catch (err) { console.error(err); show(); }
globalThis.myrpg = ctx; // depuración desde la consola

// ---- PWA: sin conexión + aviso de versión nueva ----
// En este ordenador (localhost) sin service worker: la caché impediría ver los cambios al probar.
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
  const askUpdate = reg => {
    $('update').hidden = false;
    $('update-btn').onclick = () => reg.waiting?.postMessage({ type: 'SKIP_WAITING' });
  };
  let had = !!navigator.serviceWorker.controller; // en la primera instalación claim() no debe recargar
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!had) { had = true; return; } // 1.ª instalación: claim() no recarga, pero la siguiente actualización sí
    if (reloaded) return;
    reloaded = true; persist.flush(); location.reload();
  });
  navigator.serviceWorker.register('sw.js').then(reg => {
    if (reg.waiting && navigator.serviceWorker.controller) askUpdate(reg);
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) askUpdate(reg); });
    });
  }).catch(err => console.warn('Service worker no disponible', err));
}
