// Utilidades compartidas. h() solo se usa en navegador; el resto es puro y se testea en Node.

// Entero con signo opcional; coma o punto decimal que se trunca. Cualquier otra cosa → null (nunca NaN).
export function parseNum(str) {
  if (typeof str !== 'string') return null;
  const s = str.trim();
  if (!/^[+-]?\d+([.,]\d*)?$/.test(s)) return null;
  return Math.trunc(Number(s.replace(',', '.'))) + 0; // + 0 evita -0
}

export function debounce(fn, ms) {
  let timer = null;
  let pending = null;
  const run = () => {
    clearTimeout(timer);
    timer = null;
    if (pending) { const args = pending; pending = null; fn(...args); }
  };
  const debounced = (...args) => {
    pending = args;
    clearTimeout(timer);
    timer = setTimeout(run, ms);
  };
  debounced.flush = () => { if (pending) run(); };
  debounced.cancel = () => { clearTimeout(timer); timer = null; pending = null; };
  return debounced;
}

let counter = 0;
export function uid() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${(counter++).toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

// Crea un elemento: attrs.class, attrs.on<evento>, attrs.dataset, el resto como atributos. Hijos: nodos, texto, arrays o null/false (se ignoran).
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}
