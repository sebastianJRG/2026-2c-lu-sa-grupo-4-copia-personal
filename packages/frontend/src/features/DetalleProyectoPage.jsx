
import { useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { proyectoService } from "../api/proyectoService";
import { useFetch } from "../hooks/useFetch";
import { TituloPagina } from "../components/TituloPagina";
import { EstadoBadge } from "../components/EstadoBadge";
import { EmptyState } from "../components/EmptyState";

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

export function DetalleProyectoPage() {
    const [searchParams] = useSearchParams();
    const proyectoId = searchParams.get("id");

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
            <div className="g4-cargando-pagina" role="status">
                Cargando información del proyecto...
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

                <EstadoBadge estado={proyecto.estado} />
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

                                <p className="g4-detalle-aviso">
                                    La información sobre cupos y postulaciones estará disponible
                                    cuando se complete la integración del backend.
                                </p>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
