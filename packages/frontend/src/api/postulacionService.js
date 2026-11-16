import { apiCliente, obtenerDatos } from "./apiCliente";

export const postulacionService = {
    crear: ({ perfilId, esAnonima }) =>
        obtenerDatos(
            apiCliente.post("/postulacion", {
                perfilId,
                esAnonima,
            })
        ),

    listarDePersona: (personaColaboradoraId) =>
        obtenerDatos(apiCliente.get("/postulacion", { params: { personaColaboradoraId } })),

    cambiarEstado: (id, estado) =>
        obtenerDatos(apiCliente.patch(`/postulacion/${encodeURIComponent(id)}/estado`, { estado })),
};
