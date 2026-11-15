import { Alert } from "../../components/Alert";
import { Skeleton } from "../../components/Skeleton";
import { useIdentidad } from "../../hooks/useIdentidad";
import { ROLES } from "../../utils/formato";

const QUIEN = {
  [ROLES.COLECTIVO]: "colectivos",
  [ROLES.PERSONA_COLABORADORA]: "personas colaboradoras",
};

/**
 * Muestra la pantalla solo para el rol indicado. Mientras no haya login real no redirige:
 * explica para quién es la pantalla.
 */
export function RequiereRol({ rol, children }) {
  const identidad = useIdentidad();
  if (identidad.cargando) return <Skeleton variante="texto" cantidad={3} etiqueta="Cargando tu sesión…" />;
  if (identidad.rol !== rol || !identidad.perfilId) {
    return (
      <Alert tono="info" titulo={`Esta pantalla es para ${QUIEN[rol]}`}>
        Ingresá con una cuenta de {QUIEN[rol].slice(0, -1)} para verla.
      </Alert>
    );
  }
  return children(identidad);
}
