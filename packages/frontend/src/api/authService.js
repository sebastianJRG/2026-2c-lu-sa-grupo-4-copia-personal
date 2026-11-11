import { apiCliente, obtenerDatos, usarMocks } from "./apiCliente";
import { authMock } from "./mocks/authMock";

const real = {
  login: (credenciales) => obtenerDatos(apiCliente.post("/auth/login", credenciales)),
  yo: () => obtenerDatos(apiCliente.get("/auth/me")),
  registrarColectivo: (datos) => obtenerDatos(apiCliente.post("/auth/registro/colectivo", datos)),
  registrarPersona: (datos) => obtenerDatos(apiCliente.post("/auth/registro/persona-colaboradora", datos)),
};

export const authService = usarMocks ? authMock : real;
