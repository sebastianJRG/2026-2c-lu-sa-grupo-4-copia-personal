import { apiCliente, obtenerDatos } from "./apiCliente";

export const perfilService = {
    listar: () => obtenerDatos(apiCliente.get("/perfil")),

    crear: (datos) =>
        obtenerDatos(apiCliente.post("/perfil", datos)),

    actualizar: (id, datos) =>
        obtenerDatos(
            apiCliente.patch(
                `/perfil/${encodeURIComponent(id)}`,
                datos
            )
        ),
};