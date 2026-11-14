import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authService } from "../api/authService";
import { alExpirarSesion, guardarToken, leerToken } from "../api/sesion";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // const [usuario, setUsuario] = useState(null);
    // PARA EL AUTH MOCKEADO
    const [usuario, setUsuario] = useState({
        id: "u-colectivo",
        email: "colectivo@demo.com",
        rol: "COLECTIVO",
        perfil: {
            id: "6af513db83cba6d57835416b",
            nombre: "Fundación Código Solidario",
        },
    });
  const [cargando, setCargando] = useState(() => Boolean(leerToken()));

  useEffect(() => alExpirarSesion(() => setUsuario(null)), []);

  useEffect(() => {
    if (!leerToken()) return;
    let activo = true;
    authService
      .yo()
      .then((yo) => activo && setUsuario(yo))
      .catch(() => {
        guardarToken(null);
        if (activo) setUsuario(null);
      })
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, []);

  const iniciarSesion = useCallback(({ token, usuario: nuevo }) => {
    guardarToken(token);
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
      logout: () => {
        guardarToken(null);
        setUsuario(null);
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
