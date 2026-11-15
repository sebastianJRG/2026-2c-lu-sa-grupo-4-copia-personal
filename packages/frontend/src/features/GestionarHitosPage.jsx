import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ROLES } from "../utils/formato";
import { TituloPagina } from "../components/TituloPagina";
import { EmptyState } from "../components/EmptyState";
import { HitosProyecto } from "../components/HitosProyecto";
import { NotFoundPage } from "./NotFoundPage";

export function GestionHitosPage() {
    const [params] = useSearchParams();
    const proyectoId = params.get("id");

    const { usuario, cargando } = useAuth();

    if (cargando) {
        return (
            <div className="g4-cargando-pagina">
                Cargando...
            </div>
        );
    }

    if (!usuario) {
        return (
            <EmptyState
                titulo="Iniciá sesión"
                descripcion="Necesitás iniciar sesión para administrar los hitos."
                accion={<Link to="/login">Iniciar sesión</Link>}
            />
        );
    }

    if (usuario.rol !== ROLES.COLECTIVO) {
        return <NotFoundPage />;
    }

    if (!proyectoId) {
        return (
            <EmptyState
                titulo="No se indicó un proyecto"
                descripcion="Seleccioná un proyecto para administrar sus hitos."
                accion={<Link to="/mis-proyectos">Mis proyectos</Link>}
            />
        );
    }

    return (
        <div className="g4-proyecto-formulario">
            <Link
                to={`/proyecto/editar?id=${encodeURIComponent(proyectoId)}`}
            >
                Volver a editar proyecto
            </Link>

            <TituloPagina
                contador="ADMINISTRACIÓN"
                bajada="Registrá y administrá los avances del proyecto."
            >
                Gestionar hitos
            </TituloPagina>

            <HitosProyecto proyectoId={proyectoId} />

            <Link
                to={`/proyecto/avance?id=${encodeURIComponent(proyectoId)}`}
            >
                Ver avance público
            </Link>
        </div>
    );
}
