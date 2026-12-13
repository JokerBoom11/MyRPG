// Conjuros/día: filas = nivel de clase 1..20, columnas = nivel de conjuro 0..9; null = no puede.
// pad() rellena cada fila hasta 10 columnas con null.
const pad = rows => rows.map(r => Array.from({ length: 10 }, (_, i) => r[i] ?? null));
const X = null;

const WIZARD = pad([
  [3,1],[4,2],[4,2,1],[4,3,2],[4,3,2,1],[4,3,3,2],[4,4,3,2,1],[4,4,3,3,2],[4,4,4,3,2,1],[4,4,4,3,3,2],
  [4,4,4,4,3,2,1],[4,4,4,4,3,3,2],[4,4,4,4,4,3,2,1],[4,4,4,4,4,3,3,2],[4,4,4,4,4,4,3,2,1],
  [4,4,4,4,4,4,3,3,2],[4,4,4,4,4,4,4,3,2,1],[4,4,4,4,4,4,4,3,3,2],[4,4,4,4,4,4,4,4,3,3],[4,4,4,4,4,4,4,4,4,4],
]);
// Clérigo y druida (sin el espacio de dominio del clérigo).
const CLERIC = pad([
  [3,1],[4,2],[4,2,1],[5,3,2],[5,3,2,1],[5,3,3,2],[6,4,3,2,1],[6,4,3,3,2],[6,4,4,3,2,1],[6,4,4,3,3,2],
  [6,5,4,4,3,2,1],[6,5,4,4,3,3,2],[6,5,5,4,4,3,2,1],[6,5,5,4,4,3,3,2],[6,5,5,5,4,4,3,2,1],
  [6,5,5,5,4,4,3,3,2],[6,5,5,5,5,4,4,3,2,1],[6,5,5,5,5,4,4,3,3,2],[6,5,5,5,5,5,4,4,3,3],[6,5,5,5,5,5,4,4,4,4],
]);
const SORC = pad([
  [5,3],[6,4],[6,5],[6,6,3],[6,6,4],[6,6,5,3],[6,6,6,4],[6,6,6,5,3],[6,6,6,6,4],[6,6,6,6,5,3],
  [6,6,6,6,6,4],[6,6,6,6,6,5,3],[6,6,6,6,6,6,4],[6,6,6,6,6,6,5,3],[6,6,6,6,6,6,6,4],
  [6,6,6,6,6,6,6,5,3],[6,6,6,6,6,6,6,6,4],[6,6,6,6,6,6,6,6,5,3],[6,6,6,6,6,6,6,6,6,4],[6,6,6,6,6,6,6,6,6,6],
]);
const SORC_KNOWN = pad([
  [4,2],[5,2],[5,3],[6,3,1],[6,4,2],[7,4,2,1],[7,5,3,2],[8,5,3,2,1],[8,5,4,3,2],[9,5,4,3,2,1],
  [9,5,5,4,3,2],[9,5,5,4,3,2,1],[9,5,5,4,4,3,2],[9,5,5,4,4,3,2,1],[9,5,5,4,4,3,3,2],
  [9,5,5,4,4,3,3,2,1],[9,5,5,4,4,3,3,3,2],[9,5,5,4,4,3,3,3,2,1],[9,5,5,4,4,3,3,3,3,2],[9,5,5,4,4,3,3,3,3,3],
]);
const BARD = pad([
  [2],[3,0],[3,1],[3,2,0],[3,3,1],[3,3,2],[3,3,2,0],[3,3,3,1],[3,3,3,2],[3,3,3,2,0],
  [3,3,3,3,1],[3,3,3,3,2],[3,3,3,3,2,0],[4,3,3,3,3,1],[4,4,3,3,3,2],
  [4,4,4,3,3,2,0],[4,4,4,4,3,3,1],[4,4,4,4,4,3,2],[4,4,4,4,4,4,3],[4,4,4,4,4,4,4],
]);
const BARD_KNOWN = pad([
  [4],[5,2],[6,3],[6,3,2],[6,4,3],[6,4,3],[6,4,4,2],[6,4,4,3],[6,4,4,3],[6,4,4,4,2],
  [6,4,4,4,3],[6,4,4,4,3],[6,4,4,4,4,2],[6,4,4,4,4,3],[6,4,4,4,4,3],
  [6,5,5,5,4,4,2],[6,5,5,5,5,4,3],[6,5,5,5,5,5,3],[6,5,5,5,5,5,4],[6,5,5,5,5,5,5],
]);
// Paladín y explorador: sin conjuros hasta nivel 4 (0 = solo bonus), sin trucos.
const HALF = pad([
  [],[],[],[X,0],[X,0],[X,1],[X,1],[X,1,0],[X,1,0],[X,1,1],[X,1,1,0],[X,1,1,1],[X,1,1,1],
  [X,2,1,1,0],[X,2,1,1,1],[X,2,2,1,1],[X,2,2,2,1],[X,3,2,2,1],[X,3,3,3,2],[X,3,3,3,3],
]);
// Embaucador (MJ2 tabla 1-3). Nivel 2 aparece impreso "4, —" en el escaneo (errata): se usa 6,4 como el SRD.
const BEGUILER = pad([
  [5,3],[6,4],[6,5],[6,6,3],[6,6,4],[6,6,5,3],[6,6,6,4],[6,6,6,5,3],[6,6,6,6,4],[6,6,6,6,5,3],
  [6,6,6,6,6,4],[6,6,6,6,6,5,3],[6,6,6,6,6,6,4],[6,6,6,6,6,6,5,3],[6,6,6,6,6,6,6,4],
  [6,6,6,6,6,6,6,5,3],[6,6,6,6,6,6,6,6,4],[6,6,6,6,6,6,6,6,5,3],[6,6,6,6,6,6,6,6,6,4],[6,6,6,6,6,6,6,6,6,5],
]);
// Filo del ocaso (MJ2 tabla 1-4).
const DUSKBLADE = pad([
  [3,2],[4,3],[5,4],[6,5],[6,5,2],[6,6,3],[6,6,5],[6,7,6],[6,7,6,2],[6,8,7,3],
  [6,8,7,5],[6,8,8,6],[6,9,8,6,2],[6,9,8,7,3],[6,9,8,7,5],[6,9,9,8,6],[6,10,9,8,6,2],[6,10,9,8,7,3],[6,10,10,9,7,5],[6,10,10,10,8,6],
]);

const c = (id, name, source, hd, bab, [fort, ref, vol], skillPts, classSkills, caster = null) =>
  ({ id, name, source, hd, bab, saves: { fort, ref, vol }, skillPts, classSkills, caster });
const G = 'good', P = 'poor', M = 'medium';
const sp = (ability, kind, type, perDay, known = null) => ({ ability, kind, type, perDay, known });

export const CLASSES = [
  c('barbaro', 'Bárbaro', 'MJ1', 12, G, [G, P, P], 4,
    ['artesania','trato_animales','intimidar','saltar','escuchar','montar','supervivencia','nadar','trepar']),
  c('bardo', 'Bardo', 'MJ1', 6, M, [P, G, G], 6,
    ['artesania','averiguar_intenciones','concentracion','conocimiento_conjuros','descifrar_escritura','diplomacia',
     'disfrazarse','enganar','equilibrio','escapismo','esconderse','escuchar','interpretar','juego_de_manos',
     'moverse_sigilosamente','nadar','oficio','piruetas','reunir_informacion','saber','saltar','tasacion','trepar','usar_objeto_magico'],
    sp('car', 'arcane', 'spontaneous', BARD, BARD_KNOWN)),
  c('clerigo', 'Clérigo', 'MJ1', 8, M, [G, P, G], 2,
    ['artesania','concentracion','conocimiento_conjuros','diplomacia','sanar','saber','oficio'],
    sp('sab', 'divine', 'prepared', CLERIC)),
  c('druida', 'Druida', 'MJ1', 8, M, [G, P, G], 4,
    ['artesania','concentracion','conocimiento_conjuros','diplomacia','trato_animales','sanar','escuchar','saber',
     'oficio','montar','avistar','supervivencia','nadar'],
    sp('sab', 'divine', 'prepared', CLERIC)),
  c('explorador', 'Explorador', 'MJ1', 8, G, [G, G, P], 6,
    ['artesania','concentracion','escuchar','avistar','buscar','esconderse','moverse_sigilosamente','saber','supervivencia',
     'sanar','montar','nadar','trepar','saltar','trato_animales','oficio','uso_de_cuerdas'],
    sp('sab', 'divine', 'prepared', HALF)),
  c('guerrero', 'Guerrero', 'MJ1', 10, G, [G, P, P], 2,
    ['artesania','trato_animales','intimidar','saltar','montar','nadar','trepar']),
  c('hechicero', 'Hechicero', 'MJ1', 4, P, [P, P, G], 2,
    ['artesania','concentracion','enganar','conocimiento_conjuros','saber','oficio'],
    sp('car', 'arcane', 'spontaneous', SORC, SORC_KNOWN)),
  c('mago', 'Mago', 'MJ1', 4, P, [P, P, G], 2,
    ['artesania','concentracion','descifrar_escritura','conocimiento_conjuros','saber','oficio'],
    sp('int', 'arcane', 'prepared', WIZARD)),
  c('monje', 'Monje', 'MJ1', 8, M, [G, G, G], 4,
    ['artesania','concentracion','diplomacia','equilibrio','escapismo','escuchar','esconderse','moverse_sigilosamente',
     'saber','interpretar','avistar','nadar','piruetas','saltar','trepar','averiguar_intenciones','oficio']),
  c('paladin', 'Paladín', 'MJ1', 10, G, [G, P, P], 2,
    ['artesania','concentracion','diplomacia','trato_animales','sanar','saber','averiguar_intenciones','montar','oficio'],
    sp('sab', 'divine', 'prepared', HALF)),
  c('picaro', 'Pícaro', 'MJ1', 6, M, [P, G, P], 8,
    ['tasacion','equilibrio','trepar','artesania','descifrar_escritura','diplomacia','inutilizar_mecanismo','disfrazarse',
     'escapismo','enganar','esconderse','intimidar','saltar','escuchar','moverse_sigilosamente','abrir_cerraduras','oficio',
     'interpretar','buscar','averiguar_intenciones','juego_de_manos','avistar','nadar','piruetas','usar_objeto_magico',
     'reunir_informacion','falsificar','saber','uso_de_cuerdas']),
  // Manual II (leído del escaneo)
  c('caballero', 'Caballero', 'MJ2', 12, G, [P, P, G], 2,
    ['intimidar','montar','nadar','saber','saltar','trato_animales','trepar']),
  // shortcut: faltan las habilidades de clase extra que da cada tótem dragón, añadirlas a mano en la hoja.
  c('chaman_dragon', 'Chamán del dragón', 'MJ2', 10, M, [G, P, G], 2,
    ['artesania','buscar','intimidar','saber','trepar']),
  c('embaucador', 'Embaucador', 'MJ2', 6, M, [P, P, G], 6,
    ['abrir_cerraduras','averiguar_intenciones','avistar','buscar','concentracion','conocimiento_conjuros','descifrar_escritura',
     'diplomacia','disfrazarse','enganar','equilibrio','escapismo','esconderse','escuchar','falsificar','inutilizar_mecanismo',
     'juego_de_manos','moverse_sigilosamente','nadar','oficio','piruetas','reunir_informacion','saber','saltar','tasacion','trepar',
     'usar_objeto_magico'],
    sp('int', 'arcane', 'spontaneous', BEGUILER)),
  // shortcut: los conjuros conocidos del filo del ocaso no van en tabla (2+Int de nivel 0, 2 de nivel 1, +1 por nivel); known null, se llevan a mano.
  c('filo_ocaso', 'Filo del ocaso', 'MJ2', 8, G, [G, P, G], 2,
    ['artesania','averiguar_intenciones','concentracion','conocimiento_conjuros','descifrar_escritura','montar','nadar','saber','saltar','trepar'],
    sp('int', 'arcane', 'spontaneous', DUSKBLADE)),
];

export const classById = id => CLASSES.find(x => x.id === id);
