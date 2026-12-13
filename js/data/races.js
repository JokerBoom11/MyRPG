// Razas Pathfinder (38). Velocidad en metros. mods = solo bonos incondicionales; el tamaño lo deriva la calculadora.
const sk = (v, ...keys) => keys.map(k => ({ target: `skill:${k}`, value: v }));
const PERC = v => sk(v, 'avistar', 'escuchar');
const SIGI = v => sk(v, 'esconderse', 'moverse_sigilosamente');
const ACRO = v => sk(v, 'equilibrio', 'piruetas', 'saltar');
const SAVES = v => ['fort', 'ref', 'vol'].map(t => ({ target: t, value: v }));
const NAT = { target: 'ca.natural', value: 1 };
const r = (id, name, group, size, speed, abil, languages, traits, mods = [], extra = {}) =>
  ({ id, name, group, size, speed, abil, choice: 0, languages, traits, mods, skillBonusPerLevel: 0, ...extra });
const B = 'Básicas', G = 'Guía de razas', B1 = 'Bestiario 1', B2 = 'Bestiario 2', B3 = 'Bestiario 3';
const M = 'Mediano', P = 'Pequeño';

export const RACES = [
  r('elfo', 'Elfo', B, M, 9, { des: 2, int: 2, con: -2 }, ['Común', 'Élfico'], [
    'Visión en la penumbra', 'Inmune al sueño mágico; +2 a salvaciones contra encantamientos',
    '+2 a pruebas de lanzador para vencer RC y a Conocimiento de conjuros con objetos', '+2 a Percepción (Avistar y Escuchar)',
    'Competente con arcos, espada larga y estoque'], PERC(2)),
  r('enano', 'Enano', B, M, 6, { con: 2, sab: 2, car: -2 }, ['Común', 'Enano'], [
    'Visión en la oscuridad 18 m', 'Velocidad no reducida por armadura ni carga', '+4 esquiva a la CA contra gigantes',
    '+2 a Tasación con metales y gemas', '+1 al ataque contra orcos y goblinoides', '+2 a salvaciones contra veneno, conjuros y aptitudes sortílegas',
    '+4 DMC contra embestida y derribo en tierra', '+2 a Percepción con cantería (Avistar/Escuchar)', 'Competente con hacha de batalla, pico pesado y martillo de guerra']),
  r('gnomo', 'Gnomo', B, P, 6, { con: 2, car: 2, fue: -2 }, ['Común', 'Gnomo', 'Silvano'], [
    '+4 esquiva a la CA contra gigantes', '+1 a la CD de ilusiones lanzadas; magia innata con Car 11+', '+1 al ataque contra reptiles y goblinoides',
    '+2 a salvaciones contra ilusiones', '+2 a Percepción (Avistar y Escuchar)', '+2 a una habilidad de Artesanía o Oficio', 'Visión en la penumbra'], PERC(2)),
  r('humano', 'Humano', B, M, 9, {}, ['Común'], ['+2 a una característica a elegir', 'Una dote adicional al nivel 1', '+1 rango de habilidad por nivel'],
    [], { choice: 2, skillBonusPerLevel: 1 }),
  r('mediano', 'Mediano', B, P, 6, { des: 2, car: 2, fue: -2 }, ['Común', 'Mediano'], [
    '+1 a todas las salvaciones (suerte)', '+2 a salvaciones contra miedo', '+2 a Percepción (Avistar y Escuchar)',
    '+2 a Acrobacias y Trepar', 'Competente con honda'], [...SAVES(1), ...PERC(2), ...ACRO(2), ...sk(2, 'trepar')]),
  r('semielfo', 'Semielfo', B, M, 9, {}, ['Común', 'Élfico'], [
    '+2 a una característica a elegir', 'Visión en la penumbra', 'Dote Soltura con una habilidad al nivel 1', 'Cuenta como elfo y humano',
    'Inmune al sueño mágico; +2 a salvaciones contra encantamientos', '+2 a Percepción (Avistar y Escuchar)', 'Dos clases predilectas (+1 pg o rango)'],
    PERC(2), { choice: 2 }),
  r('semiorco', 'Semiorco', B, M, 9, {}, ['Común', 'Orco'], [
    '+2 a una característica a elegir', 'Visión en la oscuridad 18 m', '+2 a Intimidar', 'Cuenta como humano y orco',
    'Ferocidad: una vez al día sigue luchando un asalto bajo 0 pg', 'Competente con hacha grande'], sk(2, 'intimidar'), { choice: 2 }),

  r('replicante', 'Replicante', G, M, 9, { sab: 2, car: 2, con: -2 }, ['Común', 'Idioma de su sociedad adoptiva'], [
    'Subtipo cambiante', 'Herencia de bruja a elegir (daño, Engañar o aguantar el aliento)', 'Dos garras 1d4', '+1 armadura natural', 'Visión en la oscuridad 18 m'], [NAT]),
  r('branquial', 'Branquial', G, M, 9, { con: 2, car: 2, sab: -2 }, ['Común', 'Aboleth'], [
    '+2 a salvaciones contra encantamientos (-2 contra aboleths)', 'Debe sumergirse a diario', 'Anfibio', 'Nada sin pruebas; Nadar siempre de clase', 'Velocidad de natación 9 m']),
  r('estricido', 'Estrícido', G, M, 9, { des: 2, car: -2 }, ['Estrícido'], [
    '+2 a salvaciones contra ilusiones', '+2 a Percepción y Sigilo con luz tenue u oscuridad', '+1 al ataque contra humanos',
    'Visión en la oscuridad 18 m', 'Visión en la penumbra', 'Vuelo 18 m (regular)']),
  r('kitsune', 'Kitsune', G, M, 9, { des: 2, car: 2, fue: -2 }, ['Común', 'Silvano'], [
    '+2 a Acrobacias', 'Cambio de forma a humano concreto (+10 Disfrazarse)', '+1 CD a encantamientos propios; luces danzantes con Car 11+',
    'Mordisco 1d4', 'Visión en la penumbra'], ACRO(2)),
  r('nagaji', 'Nagaji', G, M, 9, { fue: 2, car: 2, int: -2 }, ['Común', 'Dracónico'], [
    '+1 armadura natural', '+2 a salvaciones contra enajenación y veneno', '+2 a Trato con animales contra reptiles; +2 a Percepción', 'Visión en la penumbra'],
    [NAT, ...PERC(2)]),
  r('samsarano', 'Samsarano', G, M, 9, { int: 2, sab: 2, con: -2 }, ['Común', 'Samsarano'], [
    '+2 a salvaciones contra muerte y energía negativa, y a estabilizarse', '+2 a dos habilidades a elegir, siempre de clase',
    'Visión en la penumbra', 'Magia innata con Car 11+ (1/día)']),
  r('wayang', 'Wayang', G, P, 6, { des: 2, int: 2, sab: -2 }, ['Común', 'Wayang'], [
    '+2 a salvaciones contra conjuros de sombra', '+2 a Percepción y Sigilo', '+1 CD a conjuros de sombra; magia innata con Car 11+',
    'Visión en la oscuridad 18 m', 'Luz y oscuridad: reacciona como un no muerto 1/día'], [...PERC(2), ...SIGI(2)]),

  r('aasimar', 'Aasimar', B1, M, 9, { sab: 2, car: 2 }, ['Común', 'Celestial'], [
    'Ajeno (nativo)', 'Visión en la oscuridad 18 m', '+2 a Diplomacia y Percepción', 'Luz del día 1/día', 'Resistencia 5 a ácido, frío y electricidad'],
    [...sk(2, 'diplomacia'), ...PERC(2)]),
  r('drow', 'Drow', B1, M, 9, { des: 2, car: 2, con: -2 }, ['Élfico', 'Infracomún'], [
    'Visión en la oscuridad 36 m', 'Inmune al sueño; +2 a salvaciones contra encantamientos', '+2 a Percepción', 'RC 6 + nivel de personaje',
    'Luces danzantes, oscuridad y fuego feérico 1/día', 'Ceguera a la luz', 'Usa veneno sin riesgo', 'Competente con ballesta de mano, estoque y espada corta'], PERC(2)),
  r('drow_noble', 'Drow noble', B1, M, 9, { des: 4, int: 2, sab: 2, car: 2, con: -2 }, ['Élfico', 'Infracomún'], [
    'RC 11 + nivel de personaje', 'Aptitudes sortílegas a voluntad y diarias; detectar magia constante', 'Visión en la oscuridad 36 m',
    'Inmune al sueño; +2 a salvaciones contra encantamientos', '+2 a Percepción', 'Ceguera a la luz', 'Usa veneno sin riesgo'], PERC(2)),
  r('duergar', 'Duergar', B1, M, 6, { con: 2, sab: 2, car: -4 }, ['Común', 'Enano', 'Infracomún'], [
    'Velocidad no reducida por armadura ni carga', 'Visión en la oscuridad 36 m', 'Inmune a parálisis, fantasmas y veneno; +2 a salvaciones contra conjuros y sortílegas',
    '+4 DMC contra embestida y derribo en tierra', 'Agrandar persona e invisibilidad 1/día', 'Deslumbrado con luz brillante']),
  r('svirfneblin', 'Svirfneblin', B1, P, 6, { des: 2, sab: 2, fue: -2, car: -4 }, ['Gnomo', 'Infracomún'], [
    '+2 esquiva a la CA', 'Visión en la oscuridad 36 m y en la penumbra', '+2 a todas las salvaciones', '+2 a Sigilo (+4 bajo tierra), Percepción y Alquimia',
    '+1 al ataque contra reptiles y enanos', 'RC 11 + nivel', 'Magia innata (no detección constante)'], [...SAVES(2), { target: 'ca', value: 2 }, ...PERC(2), ...SIGI(2)]),
  r('gran_trasgo', 'Gran trasgo', B1, M, 9, { des: 2, con: 2 }, ['Común', 'Trasgo'], ['Visión en la oscuridad 18 m', '+4 a Sigilo'], SIGI(4)),
  r('kobold', 'Kobold', B1, P, 9, { des: 2, fue: -4, con: -2 }, ['Dracónico'], [
    'Visión en la oscuridad 18 m', '+1 armadura natural', '+2 a Percepción, Artesanía (trampas) y Oficio (minero)', 'Sigilo siempre de clase', 'Deslumbrado con luz brillante'],
    [NAT, ...PERC(2)]),
  r('orco', 'Orco', B1, M, 9, { fue: 4, int: -2, sab: -2, car: -2 }, ['Común', 'Orco'], [
    'Visión en la oscuridad 18 m', 'Ferocidad: sigue luchando bajo 0 pg perdiendo 1 por asalto', 'Deslumbrado con luz brillante', 'Competente con hacha grande y falcata']),
  r('tengu', 'Tengu', B1, M, 9, { des: 2, sab: 2, con: -2 }, ['Común', 'Tengu'], [
    'Visión en la penumbra', '+2 a Percepción y Sigilo', '+4 a Lingüística; cada rango da 2 idiomas', 'Competente con armas tipo espada', 'Mordisco 1d6'], [...PERC(2), ...SIGI(2)]),
  r('sirenido', 'Sirénido', B1, M, 1.5, { des: 2, con: 2, car: 2 }, ['Común', 'Acuano'], ['Respira bajo el agua', 'Natación 15 m, 1,5 m en tierra', 'Visión en la penumbra']),
  r('tiflin', 'Tiflin', B1, M, 9, { des: 2, int: 2, car: -2 }, ['Común', 'Abisal o Infernal'], [
    'Ajeno (nativo)', 'Visión en la oscuridad 18 m', '+2 a Engañar y Sigilo', 'Oscuridad 1/día', 'Resistencia 5 a frío, electricidad y fuego'], [...sk(2, 'enganar'), ...SIGI(2)]),
  r('trasgo', 'Trasgo', B1, P, 9, { des: 4, fue: -2, car: -2 }, ['Trasgo'], ['Visión en la oscuridad 18 m', '+4 a Montar y Sigilo'], [...sk(4, 'montar'), ...SIGI(4)]),

  r('aparecido', 'Aparecido', B2, M, 9, { des: 2, car: 2, sab: -2 }, ['Común'], [
    'Visión en la oscuridad 18 m y en la penumbra', '+2 a Saber (los planos) y Sigilo', '50% de fallo contra él con luz tenue', 'Resistencia 5 a frío y electricidad',
    'Disfrazarse, caminar por la sombra y desplazamiento de plano 1/día'], SIGI(2)),
  r('dhampiro', 'Dhampiro', B2, M, 9, { des: 2, car: 2, con: -2 }, ['Común'], [
    'Visión en la oscuridad 18 m y en la penumbra', '+2 a Engañar y Percepción', '+2 a salvaciones contra enfermedad y enajenación', 'Deslumbrado con luz brillante',
    'La energía positiva le daña y la negativa le cura', 'Detectar muertos vivientes 3/día'], [...sk(2, 'enganar'), ...PERC(2)]),
  r('efrit', 'Efrit', B2, M, 9, { des: 2, car: 2, sab: -2 }, ['Común', 'Ígneo'], [
    'Visión en la oscuridad 18 m', 'Manos ardientes 1/día', 'Resistencia al fuego 5', 'Afinidad con el fuego (linaje y dominio)']),
  r('gripo', 'Gripo', B2, P, 9, { des: 2, sab: 2, fue: -2 }, ['Común', 'Gripo'], [
    'Velocidad 9 m y trepar 6 m', 'Visión en la oscuridad 18 m', '+4 a Sigilo en pantano o bosque', 'Ignora terreno difícil de pantano', 'Competente con redes']),
  r('oreade', 'Oréade', B2, M, 9, { fue: 2, sab: 2, car: -2 }, ['Común', 'Térreo'], [
    'Visión en la oscuridad 18 m', 'Piedra mágica 1/día', 'Resistencia al ácido 5', 'Afinidad con la tierra (linaje y dominio)']),
  r('silfo', 'Silfo', B2, M, 9, { des: 2, int: 2, con: -2 }, ['Común', 'Aurano'], [
    'Visión en la oscuridad 18 m', 'Caída de pluma 1/día', 'Resistencia a la electricidad 5', 'Afinidad con el aire (linaje y dominio)']),
  r('ondina', 'Ondina', B2, M, 9, { des: 2, sab: 2, fue: -2 }, ['Común', 'Acuano'], [
    'Empuje hidráulico 1/día', 'Resistencia al frío 5', 'Visión en la oscuridad 18 m', 'Natación 9 m', 'Afinidad con el agua (linaje y dominio)']),

  r('felido', 'Félido', B3, M, 9, { des: 2, car: 2, sab: -2 }, ['Común', 'Félido'], [
    'Visión en la penumbra', 'Suerte felina: repite una salvación de Reflejos 1/día', 'Esprínter: +3 m al cargar, correr o retirarse', '+2 a Percepción, Sigilo y Supervivencia'],
    [...PERC(2), ...SIGI(2), ...sk(2, 'supervivencia')]),
  r('ratido', 'Rátido', B3, P, 9, { des: 2, int: 2, fue: -2 }, ['Común'], [
    'Visión en la oscuridad 18 m', '+2 a Artesanía (alquimia), Percepción y Usar objeto mágico', '+4 a Trato con animales con roedores', 'Enjambre: dos rátidos comparten casilla y flanquean'],
    [...PERC(2), ...sk(2, 'usar_objeto_magico')]),
  r('suli', 'Suli', B3, M, 9, { fue: 2, car: 2, int: -2 }, ['Común', 'Idioma elemental'], [
    'Visión en la penumbra', '+2 a Diplomacia y Averiguar intenciones', 'Asalto elemental 1/día: +1d6 de energía', 'Resistencia 5 a ácido, frío, electricidad y fuego'],
    sk(2, 'diplomacia', 'averiguar_intenciones')),
  r('vanara', 'Vanara', B3, M, 9, { des: 2, sab: 2, car: -2 }, ['Común', 'Vanara'], [
    'Trepar 6 m', 'Visión en la penumbra', '+2 a Acrobacias y Sigilo', 'Cola prensil'], [...ACRO(2), ...SIGI(2)]),
  r('vishkanya', 'Vishkanya', B3, M, 9, { des: 2, car: 2, sab: -2 }, ['Común', 'Vishkanya'], [
    'Visión en la penumbra', '+2 a Percepción, Escapismo y Sigilo', 'Bono a salvaciones contra veneno igual a sus DG', 'Usa veneno sin riesgo',
    'Tóxico: envenena armas con saliva o sangre', 'Competente con cerbatana, kukri y shuriken'], [...PERC(2), ...sk(2, 'escapismo'), ...SIGI(2)]),
];

export const raceById = id => RACES.find(x => x.id === id) ?? null;
