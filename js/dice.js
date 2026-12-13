// Tiradas puras. rng se inyecta para que los tests sean deterministas.
export function roll(sides, rng = Math.random) {
  return Math.floor(rng() * sides) + 1;
}

export function rollWith(sides, mod, rng) {
  const die = roll(sides, rng);
  return { sides, die, mod, total: die + mod, at: Date.now() };
}

// Nueva primero; recorta a max entradas.
export const pushHistory = (history, entry, max = 20) => [entry, ...history].slice(0, max);

// Tirada de salvación contra muerte: 10+ estabiliza, 9- fracasa; tope 3 de cada.
export function deathRoll(death, rng) {
  const r = roll(20, rng);
  const ok = r >= 10;
  return {
    ...death,
    succ: ok ? Math.min(3, death.succ + 1) : death.succ,
    fail: ok ? death.fail : Math.min(3, death.fail + 1),
    log: [...death.log, { roll: r, ok }],
  };
}

// Aleatorio criptográfico en [0,1) si existe; si no, Math.random.
export const cryptoRng = () => (globalThis.crypto?.getRandomValues
  ? globalThis.crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32
  : Math.random());
