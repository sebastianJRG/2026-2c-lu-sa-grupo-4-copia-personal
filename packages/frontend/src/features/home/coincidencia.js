export const COINCIDENCIA = {
  TOTAL: "TOTAL",
  PARCIAL: "PARCIAL",
};

export function coincidenciaDeProyecto(proyecto, codigosPersona) {
  const propios = new Set(codigosPersona ?? []);
  let mejor;

  for (const perfil of proyecto.perfiles ?? []) {
    const requeridas = (perfil.habilidadesRequeridas ?? []).map((h) => h.codigo);
    if (!requeridas.length) continue;
    const cumplidas = requeridas.filter((codigo) => propios.has(codigo)).length;
    if (!cumplidas) continue;

    const actual = {
      tipo: cumplidas === requeridas.length ? COINCIDENCIA.TOTAL : COINCIDENCIA.PARCIAL,
      cumplidas,
      requeridas: requeridas.length,
    };
    if (!mejor || esMejor(actual, mejor)) mejor = actual;
  }

  return mejor;
}

function esMejor(a, b) {
  if (a.tipo !== b.tipo) return a.tipo === COINCIDENCIA.TOTAL;
  return a.cumplidas / a.requeridas > b.cumplidas / b.requeridas;
}
