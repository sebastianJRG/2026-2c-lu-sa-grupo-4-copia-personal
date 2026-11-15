import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authService } from "../api/authService";
import { alExpirarSesion, guardarTokens, leerToken } from "../api/sesion";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(() => Boolean(leerToken()));

  useEffect(() => alExpirarSesion(() => setUsuario(null)), []);

  useEffect(() => {
    if (!leerToken()) return;
    let activo = true;
    authService
      .yo()
      .then((yo) => activo && setUsuario(yo))
      .catch(() => {
        guardarTokens();
        if (activo) setUsuario(null);
      })
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, []);

  // authService ya se encarga de guardar los tokens (login/registro de a 4
  // llamados en el caso del registro); acá solo queda actualizar el estado.
  const iniciarSesion = useCallback((nuevo) => {
    setUsuario(nuevo);
    return nuevo;
  }, []);

  const valor = useMemo(
    () => ({
      usuario,
      cargando,
      login: async (credenciales) => iniciarSesion(await authService.login(credenciales)),
      registrarColectivo: async (datos) => iniciarSesion(await authService.registrarColectivo(datos)),
      registrarPersona: async (datos) => iniciarSesion(await authService.registrarPersona(datos)),
      actualizarPerfil: (perfil) => setUsuario((actual) => (actual ? { ...actual, perfil } : actual)),
      // authService.logout ya borra los tokens locales de forma sincrónica
      // y avisa al backend (que revoca el refreshToken) sin bloquear la UI.
      logout: () => {
        setUsuario(null);
        authService.logout();
      },
    }),
    [usuario, cargando, iniciarSesion],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error("useAuth tiene que usarse dentro de AuthProvider");
  return contexto;
}
