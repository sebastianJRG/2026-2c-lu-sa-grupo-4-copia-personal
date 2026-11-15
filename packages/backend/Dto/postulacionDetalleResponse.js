/**
 * Convierte una postulación traída con PostulacionRepository.buscarConDetalle
 * (perfil + proyecto y persona + habilidades poblados) en la respuesta de la API.
 * Nunca incluye los medios de contacto de la persona (ver /persona-colaboradora/:id/contacto).
 * esAnonima solo afecta lo que se muestra públicamente; el colectivo siempre ve quién se postuló.
 */
export function aPostulacionDetalleResponse(postulacion) {
    const perfil = postulacion.perfilId;
    const proyecto = perfil?.proyectoId;
    const persona = postulacion.personaColaboradoraId;
    return {
        id: postulacion.id,
        estado: postulacion.estado,
        esAnonima: postulacion.esAnonima,
        fechaPostulacion: postulacion.fechaPostulacion,
        fechaRevision: postulacion.fechaRevision ?? null,
        fechaBaja: postulacion.fechaBaja ?? null,
        origenBaja: postulacion.origenBaja ?? null,
        personaColaboradoraId: persona?.id ?? null,
        persona: persona ? {
            id: persona.id,
            nombreFantasia: persona.nombreFantasia,
            nombre: persona.nombre,
            apellido: persona.apellido,
            pronombres: persona.pronombres,
            presentacion: persona.presentacion,
            aceptaMensajeriaInterna: persona.aceptaMensajeriaInterna,
            habilidades: (persona.habilidades ?? []).map((habilidad) => ({
                id: habilidad.id,
                titulo: habilidad.titulo,
                codigo: habilidad.codigo,
            })),
        } : null,
        perfilId: perfil?.id ?? null,
        perfil: perfil ? {
            id: perfil.id,
            nombre: perfil.nombre,
            limiteColaboraciones: perfil.limiteColaboraciones ?? null,
        } : null,
        proyecto: proyecto ? { id: proyecto.id, titulo: proyecto.titulo } : null,
    };
}
