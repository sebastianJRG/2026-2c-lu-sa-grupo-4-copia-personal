import axios from "axios";
import { guardarTokens, leerRefreshToken, leerToken, notificarSesionExpirada } from "./sesion";

export const usarMocks = process.env.REACT_APP_MOCK === "true";

const BASE_URL = process.env.REACT_APP_API_URL || "/api";

export const apiCliente = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
});

apiCliente.interceptors.request.use((config) => {
  const token = leerToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Un 401 acá nunca significa "se venció la sesión": es login con credenciales
// malas, el propio refresh fallando, el registro, o un logout que ya se maneja
// solo. No hay que intentar renovar tokens ni avisar que la sesión expiró.
const RUTAS_SIN_REFRESH = ["/usuario/login", "/usuario/refresh", "/usuario", "/usuario/logout"];

// Varias requests pueden vencer casi al mismo tiempo (una pantalla que dispara
// 2-3 fetch juntos); comparten este mismo refresh en vez de pedir cada una el
// suyo, porque el backend rota el refreshToken en cada uso y el segundo pedido
// en paralelo fallaría contra uno que el primero ya dejó obsoleto.
let refrescando = null;

function refrescarTokens() {
  const refreshToken = leerRefreshToken();
  if (!refreshToken) return Promise.reject(new Error("No hay refresh token guardado"));

  // axios "pelado", no apiCliente: si esta llamada también da 401, no queremos
  // que este mismo interceptor se dispare de nuevo sobre ella.
  return axios
    .post(`${BASE_URL}/usuario/refresh`, undefined, { headers: { "x-refresh-token": refreshToken } })
    .then(({ data }) => {
      guardarTokens(data);
      return data.accessToken;
    });
}

apiCliente.interceptors.response.use(
  (respuesta) => respuesta,
  async (error) => {
    const { config, response } = error;
    const yaReintentado = config?._reintentadoTrasRefresh;

    if (response?.status === 401 && config && !yaReintentado && !RUTAS_SIN_REFRESH.includes(config.url)) {
      config._reintentadoTrasRefresh = true;

      // Si ya hay guardado un access token distinto del que mandó esta
      // request, es porque otra request en vuelo venció al mismo tiempo y ya
      // renovó la sesión mientras esta esperaba su respuesta: alcanza con
      // reintentar con el que ya está, sin pedir otro refresh (el backend
      // rota el refreshToken en cada uso, así que pedir dos a la vez es
      // trabajo de más, no un problema de corrección, pero se evita fácil).
      const tokenUsado = config.headers?.Authorization;
      const tokenActual = leerToken();
      if (tokenActual && tokenUsado !== `Bearer ${tokenActual}`) {
        config.headers.Authorization = `Bearer ${tokenActual}`;
        return apiCliente(config);
      }

      if (leerRefreshToken()) {
        try {
          refrescando = refrescando ?? refrescarTokens().finally(() => (refrescando = null));
          const accessToken = await refrescando;
          config.headers.Authorization = `Bearer ${accessToken}`;
          return apiCliente(config);
        } catch {
          // El refresh token también venció o es inválido: ahí sí, se acabó la sesión.
          notificarSesionExpirada();
        }
      } else if (leerToken()) {
        notificarSesionExpirada();
      }
    } else if (response?.status === 401 && yaReintentado && leerToken()) {
      // El reintento (ya con el token renovado) también dio 401: ahí sí se acabó.
      notificarSesionExpirada();
    }

    return Promise.reject(normalizarError(error));
  },
);

export class ErrorApi extends Error {
  constructor(mensaje, status) {
    super(mensaje);
    this.status = status;
  }
}

export function normalizarError(error) {
  if (error instanceof ErrorApi) return error;
  const status = error.response?.status;
  if (!error.response) return new ErrorApi("No pudimos conectarnos con el servidor. Revisá tu conexión e intentá de nuevo.", 0);
  const mensaje = error.response.data?.message;
  if (status >= 500 || !mensaje) return new ErrorApi("Algo falló de nuestro lado. Intentá de nuevo en unos minutos.", status);
  return new ErrorApi(mensaje, status);
}

export async function obtenerDatos(peticion) {
  const respuesta = await peticion;
  return respuesta.data?.data ?? respuesta.data;
}
