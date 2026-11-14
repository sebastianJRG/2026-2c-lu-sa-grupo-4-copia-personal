import { apiCliente, obtenerDatos } from "./apiCliente";

export const postulacionService = {
    crear: ({ personaColaboradoraId, perfilId, esAnonima }) =>
        obtenerDatos(
            apiCliente.post("/postulacion", {
                personaColaboradoraId,
                perfilId,
                esAnonima,
            })
        ),
};
