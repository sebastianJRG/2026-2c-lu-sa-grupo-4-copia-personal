import { Outlet, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { AppHeader } from "./AppHeader";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { usarMocks } from "../api/apiCliente";
import { useTema } from "../hooks/useTema";
import { ROLES, nombreVisible } from "../utils/formato";

const LINKS = {
  publico: [{ label: "Inicio", href: "/" }],
  [ROLES.COLECTIVO]: [
    { label: "Proyectos", href: "/" },
    { label: "Mis proyectos", href: "/mis-proyectos" },
    { label: "Postulaciones", href: "/postulaciones" },
    { label: "Mensajes", href: "/mensajes" },
    { label: "Mis datos", href: "/colectivo/editar" },
  ],
  [ROLES.PERSONA_COLABORADORA]: [
    { label: "Proyectos", href: "/" },
    { label: "Buscar proyectos", href: "/buscar-proyectos" },
    { label: "Mis postulaciones", href: "/mis-postulaciones" },
    { label: "Mensajes", href: "/mensajes" },
    { label: "Mi perfil", href: "/colaboradora/editar" },
    { label: "Buscar colaboradoras", href: "/buscar-colaboradoras" },
  ],
  [ROLES.PERSONA_COLABORADORA]: [{ label: "Proyectos", href: "/" }],
};

const PERFIL_HREF = {
  [ROLES.COLECTIVO]: "/colectivo/editar",
  [ROLES.PERSONA_COLABORADORA]: "/colaboradora/editar",
};

export function Layout() {
  const { usuario, logout } = useAuth();
  const { mostrar } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const { tema, alternarTema } = useTema();

  return (
    <>
      {usarMocks ? <p className="g4-aviso-mock">Modo demo: login y registro usan datos de prueba</p> : null}
      <AppHeader
        links={LINKS[usuario?.rol] ?? LINKS.publico}
        busqueda={location.pathname === "/" ? params.get("q") ?? "" : ""}
        onBuscar={(texto) => navigate(texto.trim() ? `/?q=${encodeURIComponent(texto.trim())}` : "/")}
        usuario={usuario ? { nombre: nombreVisible(usuario), perfilHref: PERFIL_HREF[usuario.rol] } : null}
        tema={tema}
        onCambiarTema={alternarTema}
        onSalir={() => {
          logout();
          mostrar("Cerraste sesión");
          navigate("/");
        }}
      />
      <main id="contenido" className="g4-main" tabIndex={-1}>
        <Outlet />
      </main>
    </>
  );
}
