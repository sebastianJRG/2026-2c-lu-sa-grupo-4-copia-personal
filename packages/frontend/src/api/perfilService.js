import { apiCliente, obtenerDatos } from "./apiCliente";

export const perfilService = {
    listar: () => obtenerDatos(apiCliente.get("/perfil")),
};