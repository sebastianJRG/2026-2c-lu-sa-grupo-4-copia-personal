/** Los endpoints de baja responden { resultado: postulación }; devolvemos solo lo que cambia. */
export function cambiosDeBaja(respuesta) {
  const postulacion = respuesta?.resultado ?? respuesta ?? {};
  return { estado: postulacion.estado, fechaBaja: postulacion.fechaBaja ?? null, origenBaja: postulacion.origenBaja ?? null };
}
