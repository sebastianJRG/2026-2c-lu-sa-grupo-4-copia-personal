import { useCallback, useState } from "react";
import { Link } from "react-router-dom";

import { proyectoService } from "../api/proyectoService";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useFetch } from "../hooks/useFetch";
import { ROLES } from "../utils/formato";
import { TituloPagina } from "../components/TituloPagina";
import { EstadoBadge } from "../components/EstadoBadge";
import { EmptyState } from "../components/EmptyState";
import { NotFoundPage } from "./NotFoundPage";

function formatearFecha(fecha) {
    if (!fecha) return "Sin fecha";

    const valor = new Date(fecha);

    if (Number.isNaN(valor.getTime())) {
        return "Fecha inválida";
    }

    return new Intl.DateTimeFormat("es-AR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "UTC",
    }).format(valor);
}

export function MisProyectosPage() {
    const { usuario, cargando: cargandoSesion } = useAuth();
    const { mostrar } = useToast();

    const [proyectoParaCerrar, setProyectoParaCerrar] = useState(null);
    const [cerrando, setCerrando] = useState(false);
    const [errorCierre, setErrorCierre] = useState("");

    // El ID definitivo depende del contrato de Auth.
    const colectivoId =
        usuario?.rol === ROLES.COLECTIVO
            ? usuario?.perfil?.id
            : null;

    const cargar = useCallback(async () => {
        if (cargandoSesion || !colectivoId) return [];

        return proyectoService.listarPorColectivo(colectivoId);
    }, [cargandoSesion, colectivoId]);

    const {
        data: proyectos,
        cargando,
        error,
        recargar,
    } = useFetch(cargar);

    async function confirmarCierre() {
        if (!proyectoParaCerrar || cerrando) return;

        setCerrando(true);
        setErrorCierre("");

        try {
            await proyectoService.cerrar(proyectoParaCerrar.id);

            setProyectoParaCerrar(null);
            mostrar("El proyecto se cerró correctamente.");
            recargar();
        } catch (err) {
            setErrorCierre(
                err.message || "No se pudo cerrar el proyecto."
            );
        } finally {
            setCerrando(false);
        }
    }

    if (cargandoSesion) {
        return (
            <div className="g4-cargando-pagina" role="status">
                Verificando sesión...
            </div>
        );
    }

    if (!usuario) {
        return (
            <EmptyState
                titulo="Iniciá sesión"
                descripcion="Necesitás ingresar con una cuenta de colectivo para administrar proyectos."
                accion={<Link to="/login">Iniciar sesión</Link>}
            />
        );
    }

    // Rol incorrecto (ya logueado, pero no como colectivo): 404, no un mensaje
    // que le confirme a una persona colaboradora que esto es cosa de colectivos.
    if (usuario.rol !== ROLES.COLECTIVO) {
        return <NotFoundPage />;
    }

    if (!colectivoId) {
        return (
            <EmptyState
                titulo="No pudimos identificar el colectivo"
                descripcion="La sesión no incluye el identificador necesario para consultar sus proyectos."
            />
        );
    }

    const lista = proyectos ?? [];

    return (
        <div className="g4-mis-proyectos">
            <div className="g4-mis-proyectos-cabecera">
                <TituloPagina
                    contador="GESTIÓN DE PROYECTOS"
                    bajada="Administrá los proyectos de tu colectivo."
                >
                    Mis proyectos
                </TituloPagina>

                <Link
                    to="/proyecto/nuevo"
                    className="g4-mis-proyectos-crear"
                >
                    Crear proyecto
                </Link>
            </div>

            {cargando ? (
                <div className="g4-cargando-pagina" role="status">
                    Cargando proyectos...
                </div>
            ) : error ? (
                <EmptyState
                    titulo="No pudimos cargar los proyectos"
                    descripcion={error.message}
                    accion={
                        <button type="button" onClick={recargar}>
                            Reintentar
                        </button>
                    }
                />
            ) : lista.length === 0 ? (
                <EmptyState
                    titulo="Todavía no tenés proyectos"
                    descripcion="Creá tu primer proyecto para comenzar a buscar colaboraciones."
                    accion={
                        <Link to="/proyecto/nuevo">
                            Crear proyecto
                        </Link>
                    }
                />
            ) : (
                <div className="g4-mis-proyectos-grilla">
                    {lista.map((proyecto) => {
                        const cerrado = proyecto.estado === "CERRADO";
                        const perfiles = proyecto.perfiles ?? [];
                        const cuposAlcanzados =
                            perfiles.length > 0 &&
                            perfiles.every(
                                (p) =>
                                    p.limiteColaboraciones != null &&
                                    (p.colaboracionesAceptadas ?? 0) >= p.limiteColaboraciones
                            );
                        const estadoBadge =
                            proyecto.estado === "PUBLICADO" && cuposAlcanzados
                                ? "CUPOS_ALCANZADOS"
                                : proyecto.estado;

                        return (
                            <article
                                key={proyecto.id}
                                className="g4-mis-proyectos-tarjeta"
                            >
                                <div className="g4-mis-proyectos-tarjeta-cabecera">
                                    <h2>{proyecto.titulo}</h2>
                                    <EstadoBadge estado={estadoBadge} />
                                </div>

                                <p className="g4-mis-proyectos-descripcion">
                                    {proyecto.descripcion ||
                                        "Este proyecto no tiene descripción."}
                                </p>

                                <dl className="g4-mis-proyectos-datos">
                                    <div>
                                        <dt>Publicado</dt>
                                        <dd>{formatearFecha(proyecto.fechaAlta)}</dd>
                                    </div>

                                    <div>
                                        <dt>Perfiles requeridos</dt>
                                        <dd>{proyecto.perfiles?.length ?? 0}</dd>
                                    </div>

                                    <div>
                                        <dt>Postulaciones pendientes</dt>
                                        <dd>{proyecto.postulacionesPendientes ?? 0}</dd>
                                    </div>

                                    {cerrado && (
                                        <div>
                                            <dt>Fecha de cierre</dt>
                                            <dd>{formatearFecha(proyecto.fechaCierre)}</dd>
                                        </div>
                                    )}
                                </dl>

                                <div className="g4-mis-proyectos-acciones">
                                    <Link
                                        to={`/proyecto?id=${encodeURIComponent(proyecto.id)}`}
                                    >
                                        Ver detalle
                                    </Link>

                                    <Link
                                        to={`/proyecto/avance?id=${encodeURIComponent(proyecto.id)}`}
                                    >
                                        Ver avances
                                    </Link>

                                    {!cerrado && (
                                        <>
                                            <Link
                                                to={`/proyecto/editar?id=${encodeURIComponent(proyecto.id)}`}
                                            >
                                                Editar
                                            </Link>

                                            <Link
                                                to={`/proyecto/hitos?id=${encodeURIComponent(proyecto.id)}`}
                                            >
                                                Gestionar hitos
                                            </Link>

                                            <button
                                                type="button"
                                                className="g4-mis-proyectos-cerrar"
                                                onClick={() => {
                                                    setErrorCierre("");
                                                    setProyectoParaCerrar(proyecto);
                                                }}
                                            >
                                                Cerrar proyecto
                                            </button>
                                        </>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            {proyectoParaCerrar && (
                <div className="g4-mis-proyectos-fondo">
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="titulo-cierre-proyecto"
                        className="g4-mis-proyectos-modal"
                    >
                        <h2 id="titulo-cierre-proyecto">
                            Cerrar proyecto
                        </h2>

                        <p>
                            ¿Querés cerrar el proyecto{" "}
                            <strong>{proyectoParaCerrar.titulo}</strong>?
                        </p>

                        <p>
                            El proyecto conservará su historial y sus
                            avances, pero dejará de estar publicado
                            como proyecto activo.
                        </p>

                        {errorCierre && (
                            <p role="alert" className="g4-mis-proyectos-error">
                                {errorCierre}
                            </p>
                        )}

                        <div className="g4-mis-proyectos-modal-acciones">
                            <button
                                type="button"
                                disabled={cerrando}
                                onClick={() => setProyectoParaCerrar(null)}
                            >
                                Cancelar
                            </button>

                            <button
                                type="button"
                                disabled={cerrando}
                                className="g4-mis-proyectos-confirmar"
                                onClick={confirmarCierre}
                            >
                                {cerrando ? "Cerrando..." : "Confirmar cierre"}
                            </button>
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}
