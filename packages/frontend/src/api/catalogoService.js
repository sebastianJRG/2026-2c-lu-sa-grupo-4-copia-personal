import { apiCliente, obtenerDatos } from "./apiCliente";

export const catalogoService = {
  paises: () => obtenerDatos(apiCliente.get("/pais")),
  provincias: () => obtenerDatos(apiCliente.get("/provincia")),
  tiposColectivo: () => obtenerDatos(apiCliente.get("/tipo-colectivo")),
  habilidades: () => obtenerDatos(apiCliente.get("/habilidad")),
};
