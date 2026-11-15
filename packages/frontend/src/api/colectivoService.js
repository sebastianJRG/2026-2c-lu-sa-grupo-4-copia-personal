import { apiCliente, obtenerDatos, usarMocks } from "./apiCliente";
import { colectivoMock } from "./mocks/authMock";
import { cambiosDeBaja } from "./bajaPostulacion";

const real = {
  actualizar: (id, cambios) => obtenerDatos(apiCliente.patch(`/colectivo/${id}`, cambios)),
  postulaciones: (id) => obtenerDatos(apiCliente.get(`/colectivo/${encodeURIComponent(id)}/postulaciones`)),
  desasociar: async (personaColaboradoraId, postulacionId) =>
    cambiosDeBaja(await obtenerDatos(apiCliente.patch("/colectivo/baja-colaborador", { personaColaboradoraId, postulacionId }))),
};

// El mock solo reemplaza lo que simula (la edición del perfil); el resto va al back real.
export const colectivoService = usarMocks ? { ...real, ...colectivoMock } : real;
