import axios from "axios";
import { leerToken, notificarSesionExpirada } from "./sesion";

export const usarMocks = process.env.REACT_APP_MOCK === "true";

export const apiCliente = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "/api",
  timeout: 15000,
});

apiCliente.interceptors.request.use((config) => {
  const token = leerToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiCliente.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => Promise.reject(normalizarError(error)),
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
  if (status === 401 && leerToken()) notificarSesionExpirada();
  if (!error.response) return new ErrorApi("No pudimos conectarnos con el servidor. Revisá tu conexión e intentá de nuevo.", 0);
  const mensaje = error.response.data?.message;
  if (status >= 500 || !mensaje) return new ErrorApi("Algo falló de nuestro lado. Intentá de nuevo en unos minutos.", status);
  return new ErrorApi(mensaje, status);
}

export async function obtenerDatos(peticion) {
  const respuesta = await peticion;
  return respuesta.data?.data ?? respuesta.data;
}
