import { apiCliente, obtenerDatos } from "./apiCliente";

export const perfilService = {
    listar: () => obtenerDatos(apiCliente.get("/perfil")),

    crear: (datos) =>
        obtenerDatos(apiCliente.post("/perfil", datos)),

    obtener: (id) => obtenerDatos(apiCliente.get(`/perfil/${encodeURIComponent(id)}`)),

    colaboradoresCompatibles: (id) =>
        obtenerDatos(apiCliente.get(`/perfil/${encodeURIComponent(id)}/colaboradores-compatibles`)),

    actualizar: (id, datos) =>
        obtenerDatos(
            apiCliente.patch(
                `/perfil/${encodeURIComponent(id)}`,
                datos
            )
        ),
};
