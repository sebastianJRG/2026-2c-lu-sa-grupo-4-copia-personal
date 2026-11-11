import { Link } from "react-router-dom";
import { TituloPagina } from "../components/TituloPagina";
import { EmptyState } from "../components/EmptyState";

export function NotFoundPage() {
  return (
    <>
      <TituloPagina bajada="Puede que el link esté mal escrito o que la página todavía no exista.">Página no encontrada</TituloPagina>
      <EmptyState
        titulo="No hay nada por acá"
        descripcion="Volvé al inicio para ver los proyectos que están buscando gente."
        accion={
          <Link to="/" className="g4-btn g4-btn-secondary g4-btn-md">
            Ir al inicio
          </Link>
        }
      />
    </>
  );
}
