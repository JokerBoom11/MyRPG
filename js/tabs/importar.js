// Pestaña «Subir ficha»: el jugador pasa una foto de su hoja por su propia IA y pega aquí la respuesta («Clave: valor»).
// Sin servidor ni claves: la app solo copia las instrucciones, interpreta el texto y aplica lo que se marque.
import { h } from '../util.js';
import { parseSheetText, applyChanges, undoChanges, PROMPT } from '../importer.js';

export function render(root, ctx) {
  const status = h('p', { class: 'mut', role: 'status' });
  const fallback = h('div', { hidden: true });
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PROMPT);
      status.textContent = 'Instrucciones copiadas ✓';
    } catch {
      // Sin portapapeles: texto seleccionable para copiarlo a mano.
      const ta = h('textarea', { class: 'imp-ta', rows: 8, readonly: true, 'aria-label': 'Instrucciones para la IA' });
      ta.value = PROMPT;
      fallback.replaceChildren(h('p', { class: 'mut' }, 'No se pudo copiar solo. Mantén pulsado el texto para copiarlo:'), ta);
      fallback.hidden = false; ta.focus(); ta.select();
      status.textContent = '';
    }
  };
  const saved = () => (ctx.char.imported && typeof ctx.char.imported === 'object' && typeof ctx.char.imported.text === 'string' ? ctx.char.imported : null);
  const cur = saved();
  const remove = () => {
    if (!confirm('¿Quitar la ficha subida? Se deshacen los cambios que hizo; lo que hayas cambiado tú en otros campos se queda.')) return;
    undoChanges(ctx.char, saved()?.undo);
    ctx.char.imported = null;
    ctx.refresh(); ctx.save();
    render(root, ctx);
    root.querySelector('.imp-done').hidden = false;
  };
  const when = cur ? new Date(cur.at) : null;
  const savedBox = cur ? h('section', { class: 'box pad form' },
    h('h3', { class: 'imp-h' }, 'Ficha subida'),
    h('p', { class: 'mut' }, 'Guardada' + (when && !isNaN(when) ? ` el ${when.toLocaleDateString('es-ES')} a las ${when.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}` : '') + '. Puedes quitarla para poner otra.'),
    (() => { const ta = h('textarea', { class: 'imp-ta', rows: 6, readonly: true, 'aria-label': 'Texto de la ficha subida' }); ta.value = cur.text; return ta; })(),
    h('button', { type: 'button', class: 'btn-sm imp-del', onclick: remove }, '🗑 Quitar ficha subida')) : null;
  const answer = h('textarea', { class: 'imp-ta', id: 'imp-answer', rows: 8, placeholder: 'Nombre: …\nFUE: 16\nAvistar: +5' });
  const preview = h('div', { class: 'imp-prev', 'aria-live': 'polite' });

  const review = () => {
    const { changes, unknown } = parseSheetText(answer.value, ctx.char);
    if (!changes.length && !unknown.length) { preview.replaceChildren(h('p', { class: 'mut' }, 'Pega primero la respuesta de la IA.')); return; }
    const boxes = [];
    const applyBtn = h('button', { type: 'button', class: 'e-confirm', onclick: () => {
      const picked = changes.filter((_, i) => boxes[i].checked);
      if (!picked.length) return;
      const undo = [];
      const n = applyChanges(ctx.char, picked, undo);
      // Se guarda el texto (y cómo deshacerlo) en el personaje; si ya había una ficha subida, esta parte se suma.
      const prev = saved();
      ctx.char.imported = { text: (prev ? prev.text + '\n\n' : '') + answer.value.trim(), at: new Date().toISOString(), undo: [...(prev?.undo ?? []), ...undo] };
      ctx.refresh(); ctx.save(); // un solo guardado
      render(root, ctx);
      const ok = root.querySelector('.imp-ok');
      ok.textContent = `Aplicado ✓ ${n} ${n === 1 ? 'campo' : 'campos'}`;
      ok.hidden = false; ok.nextElementSibling.hidden = false;
      ok.nextElementSibling.focus();
    } });
    const count = () => { const n = boxes.filter(b => b.checked).length; applyBtn.textContent = `Aplicar (${n})`; applyBtn.disabled = !n; };
    preview.replaceChildren(
      changes.length ? h('ul', { class: 'imp-list' }, ...changes.map(c => {
        const cb = h('input', { type: 'checkbox', checked: true, onchange: count });
        boxes.push(cb);
        return h('li', {}, h('label', { class: 'imp-row' }, cb,
          h('span', {}, h('b', {}, c.label + ': '), `${c.fromText} → `, h('b', { class: 'imp-to' }, c.toText),
            c.manual ? h('small', { class: 'mut' }, ' (valor manual)') : null)));
      })) : h('p', { class: 'mut' }, 'No hay cambios que aplicar.'),
      unknown.length ? h('div', { class: 'imp-unk' }, h('p', { class: 'mut' }, `No reconocidas (se ignoran): ${unknown.length}`),
        h('ul', {}, ...unknown.map(l => h('li', {}, l)))) : null,
      changes.length ? h('div', { class: 'ajuste-row' },
        h('button', { type: 'button', class: 'btn-sm', onclick: () => preview.replaceChildren() }, 'Cancelar'), applyBtn) : null);
    count();
    preview.scrollIntoView({ block: 'nearest' });
  };

  root.replaceChildren(
    h('h2', { class: 'tab-h' }, 'Subir ficha'),
    h('p', { class: 'imp-ok', role: 'status', hidden: true }),
    h('button', { type: 'button', class: 'btn-sm', hidden: true, onclick: () => ctx.go('inicio') }, 'Ver la ficha →'),
    h('p', { class: 'imp-done mut', role: 'status', hidden: true }, 'Ficha quitada ✓ Ya puedes pegar otra.'),
    ...(savedBox ? [savedBox] : []),
    h('section', { class: 'box pad form' },
      h('ol', { class: 'imp-steps' },
        h('li', {}, 'Pulsa «Copiar instrucciones» y pégalas en tu IA (ChatGPT, Gemini, Claude…).'),
        h('li', {}, 'Adjunta una foto de tu hoja: entera o solo una parte.'),
        h('li', {}, 'Copia su respuesta, pégala abajo y pulsa «Revisar».')),
      h('button', { type: 'button', class: 'btn-sm', onclick: copy }, 'Copiar instrucciones'), status, fallback),
    h('section', { class: 'box pad form' },
      h('label', { class: 'fld', for: 'imp-answer' }, h('span', { class: 'lab' }, cur ? 'Añadir otra parte (otra foto de la hoja)' : 'Pega aquí la respuesta de la IA')), answer,
      h('button', { type: 'button', class: 'e-confirm', onclick: review }, 'Revisar'),
      preview));
}
