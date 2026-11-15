import { Navigate, useLocation } from "react-router-dom";
import { Skeleton } from "../../components/Skeleton";
import { useIdentidad } from "../../hooks/useIdentidad";
import { NotFoundPage } from "../NotFoundPage";

/**
 * Muestra la pantalla solo para el rol indicado.
 * Sin sesión: redirige a /login (no revela nada sobre la pantalla).
 * Con sesión pero rol incorrecto: 404, como cualquier ruta inexistente —
 * no hay por qué confirmarle a una persona colaboradora que esta es una
 * pantalla de colectivos.
 */
export function RequiereRol({ rol, children }) {
  const identidad = useIdentidad();
  const location = useLocation();

  if (identidad.cargando) return <Skeleton variante="texto" cantidad={3} etiqueta="Cargando tu sesión…" />;
  if (!identidad.perfilId) {
    return <Navigate to={`/login?volver=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  }
  if (identidad.rol !== rol) return <NotFoundPage />;
  return children(identidad);
}
