import { useCallback, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { ROLES } from "../utils/formato";
import { ModalPostulacion } from "../components/ModalPostulacion";
import { proyectoService } from "../api/proyectoService";
import { postulacionService } from "../api/postulacionService";
import { useFetch } from "../hooks/useFetch";
import { TituloPagina } from "../components/TituloPagina";
import { EstadoBadge } from "../components/EstadoBadge";
import { EmptyState } from "../components/EmptyState";
import { Skeleton } from "../components/Skeleton";

function formatearFecha(fecha) {
    if (!fecha) return null;

    const valor = new Date(fecha);
    if (Number.isNaN(valor.getTime())) return null;

    return new Intl.DateTimeFormat("es-AR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    }).format(valor);
}

function busquedaDisponible(proyecto) {
    if (proyecto.estado === "CERRADO" || !proyecto.busquedaAbierta) {
        return false;
    }

    if (!proyecto.busquedaAbiertaHasta) {
        return true;
    }

    const fin = new Date(proyecto.busquedaAbiertaHasta);
    fin.setUTCHours(23, 59, 59, 999);

    return new Date() <= fin;
}

// Una postulación PENDIENTE, ACEPTADA o RECHAZADA a cualquier perfil del
// proyecto impide postularse de nuevo (el backend valida lo mismo). Solo una
// BAJA deja volver a postularse.
const MOTIVO_POR_POSTULACION_PREVIA = {
    PENDIENTE: "Ya tenés una postulación pendiente en este proyecto.",
    ACEPTADA: "Ya formás parte de este proyecto.",
    RECHAZADA: "Tu postulación a este proyecto fue rechazada.",
};

export function DetalleProyectoPage() {
    const [searchParams] = useSearchParams();
    const proyectoId = searchParams.get("id");

    const { usuario, cargando: cargandoSesion } = useAuth();
    const { mostrar } = useToast();

    const [perfilSeleccionado, setPerfilSeleccionado] = useState(null);

    const personaColaboradoraId =
        usuario?.rol === ROLES.PERSONA_COLABORADORA
            ? usuario?.perfil?.id
            : null;

    const cargarMisPostulaciones = useCallback(
        () =>
            personaColaboradoraId
                ? postulacionService.listarDePersona(personaColaboradoraId)
                : Promise.resolve([]),
        [personaColaboradoraId]
    );

    const {
        data: misPostulaciones,
        cargando: cargandoMisPostulaciones,
        recargar: recargarMisPostulaciones,
    } = useFetch(cargarMisPostulaciones);

    const cargar = useCallback(() => {
        if (!proyectoId) {
            return Promise.reject(new Error("No se indicó qué proyecto consultar."));
        }

        return proyectoService.obtenerPorId(proyectoId);
    }, [proyectoId]);

    const { data: proyecto, cargando, error, recargar } = useFetch(cargar);

    if (!proyectoId) {
        return (
            <EmptyState
                titulo="No se indicó un proyecto"
                descripcion="Seleccioná un proyecto para consultar su información."
                accion={<Link to="/">Ver proyectos</Link>}
            />
        );
    }

    if (cargando) {
        return (
            <div className="g4-detalle">
                <Skeleton variante="texto" cantidad={3} etiqueta="Cargando información del proyecto…" />
                <Skeleton variante="card" cantidad={2} etiqueta="Cargando perfiles requeridos…" />
            </div>
        );
    }

    if (error) {
        return (
            <EmptyState
                titulo="No pudimos cargar el proyecto"
                descripcion={error.message}
                accion={
                    <button type="button" onClick={recargar}>
                        Reintentar
                    </button>
                }
            />
        );
    }

    const abierta = busquedaDisponible(proyecto);
    const perfiles = proyecto.perfiles ?? [];
    const cuposAlcanzados =
        perfiles.length > 0 &&
        perfiles.every(
            (p) =>
                p.limiteColaboraciones != null &&
                (p.colaboracionesAceptadas ?? 0) >= p.limiteColaboraciones
        );
    const estadoProyecto =
        proyecto.estado === "PUBLICADO" && cuposAlcanzados
            ? "CUPOS_ALCANZADOS"
            : proyecto.estado;
    const postulacionPrevia = (misPostulaciones ?? []).find(
        (postulacion) =>
            postulacion.proyecto?.id === (proyecto.id ?? proyectoId) &&
            MOTIVO_POR_POSTULACION_PREVIA[postulacion.estado]
    );

    function motivoPostulacion(perfil) {
        if (!abierta) {
            return "La búsqueda de postulaciones está cerrada.";
        }

        if (
            perfil.limiteColaboraciones != null &&
            (perfil.colaboracionesAceptadas ?? 0) >= perfil.limiteColaboraciones
        ) {
            return "No quedan cupos disponibles para este perfil.";
        }

        if (cargandoSesion) {
            return "Estamos verificando tu sesión.";
        }

        if (!usuario) {
            return "Iniciá sesión para postularte.";
        }

        if (usuario.rol !== ROLES.PERSONA_COLABORADORA) {
            return "Solo las personas colaboradoras pueden postularse.";
        }

        if (!personaColaboradoraId) {
            return "No pudimos identificar tu perfil de colaboradora.";
        }

        if (cargandoMisPostulaciones) {
            return "Estamos verificando tus postulaciones.";
        }

        if (postulacionPrevia) {
            return MOTIVO_POR_POSTULACION_PREVIA[postulacionPrevia.estado];
        }

        return null;
    }

    return (
        <div className="g4-detalle">
            <Link to="/" className="g4-detalle-volver">
                Volver a proyectos
            </Link>

            <div className="g4-detalle-encabezado">
                <TituloPagina
                    contador="DETALLE DEL PROYECTO"
                    bajada={proyecto.colectivo?.nombre}
                >
                    {proyecto.titulo}
                </TituloPagina>

                <EstadoBadge estado={estadoProyecto} />
            </div>

            <section className="g4-detalle-seccion">
                <h2>Acerca del proyecto</h2>

                <p>
                    {proyecto.descripcion || "Este proyecto no tiene descripción."}
                </p>

                <div className="g4-detalle-datos">
                    <div>
                        <strong>Colectivo</strong>
                        <span>{proyecto.colectivo?.nombre ?? "Sin información"}</span>
                    </div>

                    <div>
                        <strong>Fecha de publicación</strong>
                        <span>{formatearFecha(proyecto.fechaAlta) ?? "Sin fecha"}</span>
                    </div>

                    <div>
                        <strong>Búsqueda de colaboraciones</strong>
                        <span>{abierta ? "Abierta" : "Cerrada"}</span>
                    </div>

                    {abierta && proyecto.busquedaAbiertaHasta && (
                        <div>
                            <strong>Abierta hasta</strong>
                            <span>{formatearFecha(proyecto.busquedaAbiertaHasta)}</span>
                        </div>
                    )}
                </div>

                <Link
                    className="g4-detalle-enlace-avance"
                    to={`/proyecto/avance?id=${encodeURIComponent(proyectoId)}`}
                >
                    Ver avance del proyecto
                </Link>
            </section>

            <section className="g4-detalle-perfiles" aria-labelledby="perfiles-titulo">
                <h2 id="perfiles-titulo">Perfiles requeridos</h2>

                {perfiles.length === 0 ? (
                    <EmptyState
                        titulo="Sin perfiles publicados"
                        descripcion="Este proyecto todavía no tiene perfiles requeridos."
                    />
                ) : (
                    <div className="g4-detalle-grilla">
                        {perfiles.map((perfil) => (
                            <article className="g4-detalle-perfil" key={perfil.id}>
                                <div className="g4-detalle-perfil-encabezado">
                                    <h3>{perfil.nombre}</h3>
                                    <span className="g4-detalle-estado">
                    {abierta ? "Búsqueda abierta" : "Búsqueda cerrada"}
                  </span>
                                </div>

                                {perfil.descripcion && <p>{perfil.descripcion}</p>}

                                <dl className="g4-detalle-compromiso">
                                    <div>
                                        <dt>Compromiso</dt>
                                        <dd>{perfil.cantidadHoras} horas</dd>
                                    </div>

                                    <div>
                                        <dt>Frecuencia</dt>
                                        <dd>
                                            {perfil.unidadCompromiso === "HORAS_SEMANALES"
                                                ? "Semanales"
                                                : perfil.unidadCompromiso === "HORAS_MENSUALES"
                                                    ? "Mensuales"
                                                    : "Totales"}
                                        </dd>
                                    </div>
                                </dl>

                                <div>
                                    <h4>Habilidades requeridas</h4>
                                    <div className="g4-detalle-habilidades">
                                        {(perfil.habilidadesRequeridas ?? []).map((habilidad) => (
                                            <span className="g4-detalle-habilidad" key={habilidad.id}>
                        {habilidad.titulo}
                      </span>
                                        ))}
                                    </div>
                                </div>

                                {(perfil.habilidadesOpcionales ?? []).length > 0 && (
                                    <div>
                                        <h4>Habilidades opcionales</h4>
                                        <div className="g4-detalle-habilidades">
                                            {perfil.habilidadesOpcionales.map((habilidad) => (
                                                <span className="g4-detalle-habilidad" key={habilidad.id}>
                          {habilidad.titulo}
                        </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <h4>Modalidades de colaboración</h4>
                                    <p>
                                        {(perfil.modalidadesColaboracion ?? [])
                                            .map((modalidad) =>
                                                modalidad === "GRATUITA"
                                                    ? "Gratuita"
                                                    : modalidad === "CON_INCENTIVO_ECONOMICO"
                                                        ? "Con incentivo económico"
                                                        : modalidad === "CON_POSIBILIDAD_CONTRATACION"
                                                            ? "Con posibilidad de contratación"
                                                            : modalidad
                                            )
                                            .join(", ") || "No especificadas"}
                                    </p>
                                </div>


                                <div className="g4-detalle-cupos">
                                    <h4>Cupos de colaboración</h4>

                                    <p>
                                        {perfil.limiteColaboraciones == null
                                            ? `${perfil.colaboracionesAceptadas ?? 0} colaboraciones aceptadas · Sin límite`
                                            : `${perfil.colaboracionesAceptadas ?? 0} de ${perfil.limiteColaboraciones} cupos ocupados`}
                                    </p>

                                    {perfil.limiteColaboraciones != null && (
                                        <progress
                                            value={Math.min(
                                                perfil.colaboracionesAceptadas ?? 0,
                                                perfil.limiteColaboraciones
                                            )}
                                            max={Math.max(perfil.limiteColaboraciones, 1)}
                                            aria-label={`Cupos ocupados para ${perfil.nombre}`}
                                        />
                                    )}
                                </div>

                                <div className="g4-detalle-colaboradores">
                                    <h4>Personas colaboradoras</h4>

                                    {(perfil.colaboradores ?? []).length === 0 ? (
                                        <p>Todavía no hay colaboraciones aceptadas.</p>
                                    ) : (
                                        <ul>
                                            {perfil.colaboradores.map((colaborador, indice) => (
                                                <li key={indice}>
                                                    {colaborador.esAnonima
                                                        ? "Colaboración anónima"
                                                        : colaborador.nombreVisible}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>

                                <div className="g4-detalle-postulacion">
                                    {motivoPostulacion(perfil) && (
                                        <p className="g4-detalle-postulacion-ayuda">
                                            {motivoPostulacion(perfil)}
                                        </p>
                                    )}

                                    <button
                                        type="button"
                                        className="g4-detalle-postular"
                                        disabled={Boolean(motivoPostulacion(perfil))}
                                        title={motivoPostulacion(perfil) || "Postularme a este perfil"}
                                        onClick={() => setPerfilSeleccionado(perfil)}
                                    >
                                        Postularme
                                    </button>
                                </div>

                            </article>
                        ))}
                    </div>
                )}
            </section>

            {perfilSeleccionado && (
                <ModalPostulacion
                    perfil={perfilSeleccionado}
                    onCerrar={() => setPerfilSeleccionado(null)}
                    onExito={() => {
                        recargarMisPostulaciones();

                        setPerfilSeleccionado(null);
                        mostrar("Tu postulación se envió correctamente.");
                    }}
                />
            )}
        </div>
    );
}
