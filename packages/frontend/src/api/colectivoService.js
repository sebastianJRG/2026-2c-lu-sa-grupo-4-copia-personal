import { apiCliente, obtenerDatos, usarMocks } from "./apiCliente";
import { colectivoMock } from "./mocks/authMock";

const real = {
  actualizar: (id, cambios) => obtenerDatos(apiCliente.patch(`/colectivo/${id}`, cambios)),
};

export const colectivoService = usarMocks ? colectivoMock : real;
