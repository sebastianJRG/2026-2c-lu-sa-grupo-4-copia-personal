import { apiCliente, obtenerDatos } from "./apiCliente";

export const hitoService = {
    listarPorProyecto: (proyectoId) =>
        obtenerDatos(
            apiCliente.get("/hito", {
                params: { proyectoId },
            })
        ),
};
