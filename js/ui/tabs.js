// Registro de pestañas (module: ruta para import() desde js/app.js). Cada módulo exporta render(container, ctx, tabId); varios ids pueden compartir módulo.
const t = (id, label, module, icon = null, main = false) => ({ id, label, icon, module: `./tabs/${module}.js`, main });
export const TABS = [
  t('inicio', 'Inicio', 'inicio', 'i-home', true),
  t('caract', 'Caract.', 'caract', 'i-car', true),
  t('habilidades', 'Habilid.', 'habilidades', 'i-hab', true),
  t('equipo', 'Equipo', 'equipo', 'i-eq', true),
  t('dado', 'Dado', 'dado', 'i-dado', true),
  t('personaje', 'Personaje', 'personaje', 'i-pj'),
  t('raza', 'Rasgos raciales', 'rasgos', 'i-raza'),
  t('clase', 'Rasgos de clase', 'rasgos', 'i-clase'),
  t('dotes', 'Dotes', 'rasgos', 'i-dotes'),
  t('usos', 'Usos', 'usos', 'i-usos'),
  t('efectos', 'Efectos', 'efectos', 'i-efe'),
  t('mascotas', 'Mascotas', 'mascotas', 'i-masc'),
  t('conjuros', 'Conjuros', 'conjuros', 'i-con'),
  t('pertenencias', 'Pertenencias', 'texto', 'i-pert'),
  t('idiomas', 'Idiomas', 'texto', 'i-idio'),
  t('notas', 'Notas', 'texto', 'i-notas'),
  t('importar', 'Subir ficha', 'importar', 'i-subir'),
  t('ajustes', 'Ajustes', 'ajustes', 'i-ajus'),
];
