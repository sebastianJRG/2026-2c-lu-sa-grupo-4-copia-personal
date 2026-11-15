import { apiCliente, obtenerDatos, usarMocks } from "./apiCliente";
import { authMock } from "./mocks/authMock";
import { guardarTokens, leerRefreshToken } from "./sesion";

// El campo "Email" del formulario se manda al backend como nombreUsuario:
// Usuario no tiene un campo email propio, y nombreUsuario no exige formato
// de email (solo largo), así que un email entra sin problema como valor.
function conToken(accessToken) {
  return { headers: { Authorization: `Bearer ${accessToken}` } };
}

async function perfilPropio(configExtra) {
  const usuario = await obtenerDatos(apiCliente.get("/usuario/perfil", configExtra));
  return { ...usuario, email: usuario.nombreUsuario };
}

// El backend separa registro en dos pasos: crear el usuario (credenciales + rol,
// sin perfil todavía) y despues crear el colectivo o la persona colaboradora ya
// autenticado, para luego linkearlos con PATCH /usuario/perfil. Esta función
// orquesta esos 4 llamados para que, de cara al formulario, siga pareciendo un
// solo paso.
async function registrar({ email, password, rol, rutaPerfil, datosPerfil }) {
  // Por si quedaba una sesión sin terminar de un intento de registro anterior:
  // así el interceptor de apiCliente no pisa el token temporal de este flujo.
  guardarTokens();

  await obtenerDatos(apiCliente.post("/usuario", { nombreUsuario: email, contrasenia: password, rol }));

  const { accessToken: tokenTemporal } = await obtenerDatos(
    apiCliente.post("/usuario/login", { nombreUsuario: email, contrasenia: password }),
  );

  const perfilCreado = await obtenerDatos(apiCliente.post(rutaPerfil, datosPerfil, conToken(tokenTemporal)));

  const { accessToken, refreshToken } = await obtenerDatos(
    apiCliente.patch("/usuario/perfil", { perfilId: perfilCreado.id }, conToken(tokenTemporal)),
  );

  guardarTokens({ accessToken, refreshToken });
  return perfilPropio();
}

const real = {
  login: async ({ email, password }) => {
    const { accessToken, refreshToken } = await obtenerDatos(
      apiCliente.post("/usuario/login", { nombreUsuario: email, contrasenia: password }),
    );
    guardarTokens({ accessToken, refreshToken });
    return perfilPropio();
  },

  yo: () => perfilPropio(),

  registrarColectivo: ({ email, password, ...datosColectivo }) =>
    registrar({ email, password, rol: "COLECTIVO", rutaPerfil: "/colectivo", datosPerfil: datosColectivo }),

  registrarPersona: ({ email, password, ...datosPersona }) =>
    registrar({
      email,
      password,
      rol: "PERSONA_COLABORADORA",
      rutaPerfil: "/persona-colaboradora",
      datosPerfil: datosPersona,
    }),

  // Borra la sesión local antes de avisarle al backend: así la UI reacciona
  // al toque y no depende de la red. El backend revoca el refreshToken con
  // el header x-refresh-token (no usa Authorization para este endpoint); si
  // ese llamado falla (sin conexión, token ya vencido), no hay nada que
  // deshacer del lado del usuario, la sesión local ya está cerrada.
  logout: () => {
    const refreshToken = leerRefreshToken();
    guardarTokens();
    if (!refreshToken) return Promise.resolve();
    return apiCliente.post("/usuario/logout", undefined, { headers: { "x-refresh-token": refreshToken } }).catch(() => {});
  },
};

export const authService = usarMocks ? authMock : real;
