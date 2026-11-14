import { apiCliente, obtenerDatos } from "./apiCliente";

export const notificacionService = {
  enviar: ({ personaColaboradoraId, colectivoId, perfilId, contenido }) =>
    obtenerDatos(apiCliente.post("/notificaciones", { personaColaboradoraId, colectivoId, perfilId, contenido })),

  listar: ({ personaColaboradoraId, colectivoId }) =>
    obtenerDatos(
      apiCliente.get("/notificaciones", {
        params: colectivoId ? { colectivoId } : { personaColaboradoraId },
      }),
    ),
};
