const ESTADOS_CON_BAJA_PERSONA = ["PENDIENTE", "ACEPTADA"];

/** La persona puede darse de baja de una postulación pendiente o aceptada (ver Postulacion.darDeBaja en el back). */
export function puedeDarseDeBaja(postulacion) {
  return ESTADOS_CON_BAJA_PERSONA.includes(postulacion.estado);
}

/** El colectivo solo puede desasociar a alguien aceptado; una pendiente se rechaza. */
export function puedeDesasociar(postulacion) {
  return postulacion.estado === "ACEPTADA";
}

export function masRecientesPrimero(postulaciones) {
  return [...postulaciones].sort((a, b) => new Date(b.fechaPostulacion) - new Date(a.fechaPostulacion));
}

/**
 * Cupo de cada perfil: cuántas postulaciones aceptadas tiene y su límite (null = sin límite).
 * @returns {Record<string, { aceptadas: number, limite: number | null, lleno: boolean }>}
 */
export function cupoPorPerfil(postulaciones) {
  const cupos = {};
  postulaciones.forEach((p) => {
    if (!p.perfil) return;
    const cupo = (cupos[p.perfil.id] ??= { aceptadas: 0, limite: p.perfil.limiteColaboraciones ?? null, lleno: false });
    if (p.estado === "ACEPTADA") cupo.aceptadas += 1;
  });
  Object.values(cupos).forEach((cupo) => {
    cupo.lleno = cupo.limite !== null && cupo.aceptadas >= cupo.limite;
  });
  return cupos;
}

/** Filtra por proyecto, perfil y estado; un filtro vacío no filtra. */
export function filtrarPostulaciones(postulaciones, { proyectoId = "", perfilId = "", estado = "" } = {}) {
  return postulaciones.filter(
    (p) =>
      (!proyectoId || p.proyecto?.id === proyectoId) &&
      (!perfilId || p.perfil?.id === perfilId) &&
      (!estado || p.estado === estado),
  );
}
