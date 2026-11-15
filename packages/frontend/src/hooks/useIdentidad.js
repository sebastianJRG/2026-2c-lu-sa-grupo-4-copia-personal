import { useAuth } from "../context/AuthContext";
import { ROLES } from "../utils/formato";

export function identidadDev(env = process.env) {
  if (env.NODE_ENV === "production") return null;
  const rol = env.REACT_APP_DEV_ROL;
  const perfilId = env.REACT_APP_DEV_PERFIL_ID;
  if (!Object.values(ROLES).includes(rol) || !perfilId) return null;
  return { rol, perfilId };
}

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
