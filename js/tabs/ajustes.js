// Pestaña Ajustes: tema, efectos, personajes, copias de seguridad e instalación.
import { h } from '../util.js';
import { exportBackup, parseBackup, addProfile, removeProfile } from '../state.js';
import { BEFORE_RESTORE } from '../state.js';
import { profileList, backupName, backupStatus } from '../ui/format.js';

// Emblema dentro de la muestra premium: el dragón o la calavera (símbolos de DEFS).
const EMBLEM = { dragon: ['0 0 200 120', 'd-dragon'], muerte: ['0 0 24 26', 'skull'] };
const emblem = id => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', EMBLEM[id][0]); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
  const u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#' + EMBLEM[id][1]);
  s.append(u); return s;
};

const THEMES = [['forja', 'Forja y brasas'], ['infernal', 'Infernal'], ['arcano', 'Arcano'], ['celestial', 'Celestial'], ['runa', 'Runa esmeralda'], ['obsidiana', 'Obsidiana y oro']];
// «Premium» es solo el aspecto: son gratis como los demás.
const PREMIUM = [['dragon', 'Dracónico'], ['muerte', 'Muerte']];
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

export function render(root, ctx) {
  const db = ctx.db;
  const settings = () => (db.settings ??= { effects: true, lastBackup: null, installHintShown: false });
  const msg = h('p', { class: 'ajuste-msg', role: 'status' });
  const say = (t, bad) => { msg.textContent = t; msg.classList.toggle('warn', !!bad); };

  // ---- instalación (solo la primera vez) ----
  const hint = h('section', { class: 'box pad ajuste-hint' });
  const drawHint = () => {
    const s = settings();
    const ios = isIOS() && !standalone();
    if (s.installHintShown || standalone() || (!ios && !ctx.installEvent)) { hint.hidden = true; return; }
    hint.hidden = false;
    hint.replaceChildren(
      h('h3', {}, 'Instala la app'),
      h('p', {}, ios ? 'Pulsa Compartir → Añadir a pantalla de inicio.' : 'Instálala para abrirla como una app, sin conexión.'),
      h('p', { class: 'mut' }, 'Es importante: iPhone y iPad pueden borrar los datos de una web no instalada si pasan 7 días sin abrirla. Haz también copias de seguridad.'),
      h('div', { class: 'ajuste-row' },
        !ios && ctx.installEvent ? h('button', { type: 'button', class: 'btn-sm', onclick: async () => {
          try { await ctx.installEvent.prompt(); } catch { /* ya usado */ }
          ctx.installEvent = null; dismiss();
        } }, 'Instalar') : null,
        h('button', { type: 'button', class: 'btn-sm', onclick: dismiss }, 'Entendido')));
  };
  const dismiss = () => { settings().installHintShown = true; ctx.save(); drawHint(); };
  const onInstallable = () => { if (root.isConnected) drawHint(); else removeEventListener('myrpg:installable', onInstallable); };
  addEventListener('myrpg:installable', onInstallable);

  // ---- tema y efectos ----
  const themes = h('div', { role: 'radiogroup', 'aria-label': 'Tema del personaje' });
  const swatch = ([id, name], premium) => {
    const on = (ctx.char.theme ?? 'forja') === id;
    const b = h('button', { type: 'button', class: 'swatch' + (on ? ' on' : ''), role: 'radio', 'aria-checked': String(on), dataset: { theme: id },
      'aria-label': premium ? `${name} (premium)` : null, onclick: () => { ctx.set('theme', id); drawThemes(); } },
      h('span', { class: 'swatch-dot' }, premium ? emblem(id) : null), h('span', { class: 'swatch-name' }, name));
    return premium ? h('div', { class: 'swatch-p' }, b, h('span', { class: 'ribbon', 'aria-hidden': 'true' }, 'PREMIUM')) : b;
  };
  const drawThemes = () => themes.replaceChildren(
    h('div', { class: 'swatches' }, ...THEMES.map(t => swatch(t, false))),
    h('h3', { class: 'swatch-h' }, 'Premium'),
    h('div', { class: 'swatches' }, ...PREMIUM.map(t => swatch(t, true))));
  drawThemes();
  const fx = h('button', { type: 'button', role: 'switch', class: 'sw', 'aria-labelledby': 'fx-l', 'aria-checked': String(settings().effects !== false),
    onclick: e => { const v = e.currentTarget.getAttribute('aria-checked') !== 'true'; e.currentTarget.setAttribute('aria-checked', String(v)); settings().effects = v; ctx.refresh(); ctx.save(); } });

  // ---- personajes ----
  const profiles = h('div', { class: 'plist' });
  let renaming = null;
  const drawProfiles = () => {
    const list = profileList(db);
    profiles.replaceChildren(...list.map(p => {
      const name = p.info?.nombre || 'Sin nombre';
      const active = p.id === db.activeId;
      const photo = h('span', { class: 'p-photo' }, p.photo ? h('img', { src: p.photo, alt: '' }) : '⚔');
      if (renaming === p.id) {
        const inp = h('input', { type: 'text', class: 'e-title', autocomplete: 'off', 'aria-label': 'Nombre del personaje', value: p.info?.nombre ?? '' });
        const done = () => {
          if (renaming !== p.id) return;
          renaming = null;
          if (!p.info || typeof p.info !== 'object') p.info = {};
          p.info.nombre = inp.value.trim(); ctx.save(); if (active) ctx.refresh(); drawProfiles();
        };
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') done(); else if (e.key === 'Escape') { renaming = null; drawProfiles(); } });
        inp.addEventListener('blur', done);
        queueMicrotask(() => { inp.focus(); inp.select(); });
        return h('div', { class: 'box pad p-row' }, photo, inp);
      }
      return h('div', { class: 'box pad p-row' + (active ? ' sel' : '') },
        h('button', { type: 'button', class: 'p-main', 'aria-current': active ? 'true' : null, onclick: () => { if (!active) ctx.switchProfile(p.id); } },
          photo, h('span', { class: 'p-name' }, name), active ? h('span', { class: 'p-on' }, 'Activo') : null),
        h('button', { type: 'button', class: 'btn-sm p-ren', 'aria-label': `Renombrar ${name}`, onclick: () => { renaming = p.id; drawProfiles(); } }, '✎'),
        h('button', { type: 'button', class: 'e-del', 'aria-label': `Borrar ${name}`, onclick: () => {
          if (!confirm(`¿Borrar a «${name}»? No se puede deshacer (haz antes una copia si dudas).`)) return;
          removeProfile(db, p.id); ctx.switchProfile(db.activeId);
        } }, '🗑'));
    }),
    h('button', { type: 'button', class: 'btn-add', onclick: () => { addProfile(db, 'Nuevo personaje'); ctx.switchProfile(db.activeId); } }, '+ Nuevo personaje'));
  };
  drawProfiles();

  // ---- copias ----
  const status = h('p', { class: 'ajuste-status' });
  const drawStatus = () => { const s = backupStatus(settings().lastBackup); status.textContent = (s.warn ? 'Aviso: ' : '') + s.text; status.classList.toggle('warn', s.warn); };
  drawStatus();
  const download = (text, name) => {
    const a = h('a', { href: URL.createObjectURL(new Blob([text], { type: 'application/json' })), download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  };
  const stored = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const prev = h('div', { class: 'ajuste-row' });
  const drawPrev = () => {
    const t = stored(BEFORE_RESTORE);
    prev.hidden = !t;
    prev.replaceChildren(...(t ? [h('span', {}, 'Respaldo previo a la última restauración'),
      h('button', { type: 'button', class: 'btn-sm', onclick: () => download(t, backupName(new Date()).replace('.json', '-previo.json')) }, 'Descargar'),
      h('button', { type: 'button', class: 'btn-sm', onclick: () => {
        if (!confirm('¿Borrar el respaldo previo? No se puede deshacer.')) return;
        try { localStorage.removeItem(BEFORE_RESTORE); } catch { /* sin acceso */ }
        drawPrev();
      } }, 'Borrar')] : []));
  };
  drawPrev();
  const saveBackup = () => {
    download(exportBackup(db), backupName(new Date()));
    settings().lastBackup = new Date().toISOString(); ctx.save(); drawStatus();
    say('Copia guardada. Guárdala en un sitio seguro (nube o correo).');
  };
  const file = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async e => {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f) return;
    let text = '';
    try { text = await f.text(); } catch { say('No se pudo leer el archivo.', true); return; }
    const r = parseBackup(text);
    if (!r.ok) { say(r.error, true); return; }
    if (!confirm('Esto reemplaza todos tus personajes por los de la copia. Si dudas, cancela y pulsa antes «Guardar copia». (Se guarda un respaldo automático del estado actual; podrás descargarlo en esta sección.) ¿Continuar?')) { say('No se ha cambiado nada.'); return; }
    ctx.replaceAll(r.db);
  } });

  root.replaceChildren(
    h('h2', { class: 'ajuste-h' }, 'Ajustes'),
    hint,
    h('section', { class: 'box pad' }, h('h3', {}, 'Tema de este personaje'), themes),
    h('section', { class: 'box pad ajuste-row' }, h('span', { id: 'fx-l' }, 'Efectos animados'), fx),
    h('section', {}, h('div', { class: 'ajuste-row' }, h('h3', {}, 'Personajes'),
      h('button', { type: 'button', class: 'btn-sm pk-open', onclick: () => ctx.pick('inicio') }, '⇄ Cambiar de personaje')), profiles),
    h('section', { class: 'box pad' }, h('h3', {}, 'Copia de seguridad'), status,
      h('p', { class: 'mut' }, 'Tus personajes viven solo en este dispositivo. Guarda copias a menudo.'),
      h('div', { class: 'ajuste-row' },
        h('button', { type: 'button', class: 'btn-sm', onclick: saveBackup }, 'Guardar copia'),
        h('button', { type: 'button', class: 'btn-sm', onclick: () => file.click() }, 'Cargar copia')),
      prev,
      file, msg),
    h('p', { class: 'ver' }, 'MyRPG v1.4.1'));
  drawHint();
}
