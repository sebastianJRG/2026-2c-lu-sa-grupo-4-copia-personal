import { apiCliente, obtenerDatos } from "./apiCliente";

export const proyectoService = {
  listar: () => obtenerDatos(apiCliente.get("/proyecto")),

  obtenerPorId: (id) =>
      obtenerDatos(apiCliente.get(`/proyecto/${encodeURIComponent(id)}`)),
};
