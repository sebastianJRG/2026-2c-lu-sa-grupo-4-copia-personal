import { useAuth } from "../context/AuthContext";
import { ROLES } from "../utils/formato";

// TEMPORAL, mientras el back no tenga autenticación: en desarrollo se puede indicar con qué
// colectivo o persona (id real de Mongo) mirar la app, con REACT_APP_DEV_ROL y
// REACT_APP_DEV_PERFIL_ID (ver .env.development). Pisa al usuario del login mock, cuyos ids
// no existen en el back. Cuando haya auth real, borrar identidadDev.
export function identidadDev(env = process.env) {
  if (env.NODE_ENV === "production") return null;
  const rol = env.REACT_APP_DEV_ROL;
  const perfilId = env.REACT_APP_DEV_PERFIL_ID;
  if (!Object.values(ROLES).includes(rol) || !perfilId) return null;
  return { rol, perfilId };
}

/** Quién está mirando la app: rol y id del colectivo o la persona colaboradora. */
export function useIdentidad() {
  const { usuario, cargando } = useAuth();
  const dev = identidadDev();
  const rol = dev?.rol ?? usuario?.rol ?? null;
  const perfilId = dev?.perfilId ?? usuario?.perfil?.id ?? null;
  return {
    rol,
    perfilId,
    cargando: dev ? false : cargando,
    esColectivo: rol === ROLES.COLECTIVO,
    esPersona: rol === ROLES.PERSONA_COLABORADORA,
  };
}
