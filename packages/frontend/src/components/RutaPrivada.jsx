import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Skeleton } from "./Skeleton";
import { NotFoundPage } from "../features/NotFoundPage";

export function RutaPrivada({ rol, children }) {
  const { usuario, cargando } = useAuth();
  const location = useLocation();

  if (cargando) {
    return (
      <div className="g4-cargando-pagina">
        <Skeleton variante="texto" cantidad={4} etiqueta="Cargando tu sesión…" />
      </div>
    );
  }
  if (!usuario) {
    return <Navigate to={`/login?volver=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  }
  if (rol && usuario.rol !== rol) return <NotFoundPage />;
  return children;
}
