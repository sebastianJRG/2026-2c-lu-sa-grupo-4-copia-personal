import { apiCliente, obtenerDatos } from "./apiCliente";

export const habilidadService = {
    listar: () => obtenerDatos(apiCliente.get("/habilidad")),
};