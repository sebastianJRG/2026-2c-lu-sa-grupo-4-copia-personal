import { apiCliente, obtenerDatos } from "./apiCliente";

export const proyectoService = {
  listar: () => obtenerDatos(apiCliente.get("/proyecto")),
};
