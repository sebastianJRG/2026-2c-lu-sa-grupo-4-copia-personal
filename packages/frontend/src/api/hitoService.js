import { apiCliente, obtenerDatos } from "./apiCliente";

export const hitoService = {
    listarPorProyecto: (proyectoId) =>
        obtenerDatos(
            apiCliente.get("/hito", {
                params: { proyectoId },
            })
        ),

    crear: (datos) =>
        obtenerDatos(apiCliente.post("/hito", datos)),

    actualizar: (id, datos) =>
        obtenerDatos(
            apiCliente.patch(`/hito/${encodeURIComponent(id)}`, datos)
        ),

    eliminar: async (id) => {
        await apiCliente.delete(`/hito/${encodeURIComponent(id)}`);
    },
};
