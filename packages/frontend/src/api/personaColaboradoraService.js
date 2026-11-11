import { apiCliente, obtenerDatos, usarMocks } from "./apiCliente";
import { personaMock } from "./mocks/authMock";

const real = {
  actualizar: (id, cambios) => obtenerDatos(apiCliente.patch(`/persona-colaboradora/${id}`, cambios)),
};

export const personaColaboradoraService = usarMocks ? personaMock : real;
