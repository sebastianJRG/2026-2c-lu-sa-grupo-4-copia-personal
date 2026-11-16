import { apiCliente, obtenerDatos, usarMocks } from "./apiCliente";
import { personaMock } from "./mocks/authMock";
import { cambiosDeBaja } from "./bajaPostulacion";

const real = {
  actualizar: (id, cambios) => obtenerDatos(apiCliente.patch(`/persona-colaboradora/${id}`, cambios)),
  obtener: (id) => obtenerDatos(apiCliente.get(`/persona-colaboradora/${encodeURIComponent(id)}`)),
  obtenerContacto: (id, colectivoId) =>
    obtenerDatos(apiCliente.get(`/persona-colaboradora/${encodeURIComponent(id)}/contacto`, { params: { colectivoId } })),
  proyectosCompatibles: (id) =>
    obtenerDatos(apiCliente.get(`/persona-colaboradora/${encodeURIComponent(id)}/proyectos-compatibles`)),
  // personaColaboradoraId se infiere del JWT en el backend; no se envía en el body.
  darseDeBaja: async (postulacionId) =>
    cambiosDeBaja(await obtenerDatos(apiCliente.patch("/persona-colaboradora/baja-postulacion", { postulacionId }))),
};

// El mock solo reemplaza lo que simula (la edición del perfil); el resto va al back real.
export const personaColaboradoraService = usarMocks ? { ...real, ...personaMock } : real;
