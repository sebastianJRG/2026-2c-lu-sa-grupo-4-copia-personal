import { apiCliente, obtenerDatos } from "./apiCliente";

export const postulacionService = {
    crear: ({ personaColaboradoraId, perfilId, esAnonima }) =>
        obtenerDatos(
            apiCliente.post("/postulacion", {
                personaColaboradoraId,
                perfilId,
                esAnonima,
            })
        ),

    listarDePersona: (personaColaboradoraId) =>
        obtenerDatos(apiCliente.get("/postulacion", { params: { personaColaboradoraId } })),

    cambiarEstado: (id, estado) =>
        obtenerDatos(apiCliente.patch(`/postulacion/${encodeURIComponent(id)}/estado`, { estado })),

    darDeBaja: (id, origenBaja) =>
        obtenerDatos(apiCliente.patch(`/postulacion/${encodeURIComponent(id)}/estado`, { estado: "BAJA", origenBaja })),
};
