import { apiCliente, obtenerDatos } from "./apiCliente";

export const proyectoService = {
  crear: (datos) =>
      obtenerDatos(apiCliente.post("/proyecto", datos)),

  actualizar: (id, datos) =>
      obtenerDatos(
          apiCliente.patch(`/proyecto/${encodeURIComponent(id)}`, datos)
      ),

  listar: () =>
      obtenerDatos(apiCliente.get("/proyecto")),

  listarPorColectivo: (colectivoId) =>
      obtenerDatos(
          apiCliente.get("/proyecto", {
            params: { colectivoId },
          })
      ),

  obtenerPorId: (id) =>
      obtenerDatos(
          apiCliente.get(`/proyecto/${encodeURIComponent(id)}`)
      ),

  cerrar: (id) =>
      obtenerDatos(
          apiCliente.patch(`/proyecto/${encodeURIComponent(id)}/cierre`)
      ),
};
