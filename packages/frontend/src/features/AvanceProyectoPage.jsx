
import { useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { proyectoService } from "../api/proyectoService";
import { hitoService } from "../api/hitoService";
import { TituloPagina } from "../components/TituloPagina";
import { EmptyState } from "../components/EmptyState";
import { EstadoBadge } from "../components/EstadoBadge";
import { useFetch } from "../hooks/useFetch";

function formatearFecha(fecha) {
    if (!fecha) return "Sin fecha";

    const valor = new Date(fecha);

    if (Number.isNaN(valor.getTime())) return "Fecha inválida";

    return new Intl.DateTimeFormat("es-AR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    }).format(valor);
}

function ordenarHitos(hitos) {
    return [...hitos].sort(
        (a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
    );
}

export function AvanceProyectoPage() {
    const [searchParams] = useSearchParams();
    const proyectoId = searchParams.get("id");

    const cargar = useCallback(async () => {
        if (!proyectoId) {
            throw new Error("No se indicó qué proyecto consultar.");
        }

        const [proyecto, hitos] = await Promise.all([
            proyectoService.obtenerPorId(proyectoId),
            hitoService.listarPorProyecto(proyectoId),
        ]);

        return {
            proyecto,
            hitos: ordenarHitos(hitos),
        };
    }, [proyectoId]);

    const { data, cargando, error, recargar } = useFetch(cargar);

    if (!proyectoId) {
        return (
            <EmptyState
                titulo="No se indicó un proyecto"
                descripcion="Seleccioná un proyecto para consultar sus avances."
                accion={<Link to="/">Ver proyectos</Link>}
            />
        );
    }

    if (cargando) {
        return (
            <div className="g4-cargando-pagina" role="status">
                Cargando avance del proyecto...
            </div>
        );
    }

    if (error) {
        return (
            <EmptyState
                titulo="No pudimos cargar el avance"
                descripcion={error.message}
                accion={
                    <button
                        type="button"
                        className="g4-avance-reintentar"
                        onClick={recargar}
                    >
                        Reintentar
                    </button>
                }
            />
        );
    }

    const { proyecto, hitos } = data;

    const ultimoHito = hitos[0] ?? null;

    const porcentajeActual = Math.min(
        100,
        hitos.reduce(
            (total, hito) => total + Number(hito.porcentajeConcrecion ?? 0),
            0
        )
    );

    return (
        <div className="g4-avance">
            <Link
                to={`/proyecto?id=${encodeURIComponent(proyectoId)}`}
                className="g4-avance-volver"
            >
                Volver al proyecto
            </Link>

            <div className="g4-avance-encabezado">
                <TituloPagina
                    contador="AVANCE DEL PROYECTO"
                    bajada={proyecto.descripcion}
                >
                    {proyecto.titulo}
                </TituloPagina>

                <EstadoBadge estado={proyecto.estado} />
            </div>

            <section
                className="g4-avance-resumen"
                aria-labelledby="g4-avance-titulo"
            >
                <div className="g4-avance-resumen-cabecera">
                    <h2 id="g4-avance-titulo">Progreso actual</h2>
                    <strong className="g4-avance-porcentaje">
                        {porcentajeActual}%
                    </strong>
                </div>

                <progress
                    className="g4-avance-progreso"
                    value={porcentajeActual}
                    max="100"
                    aria-label="Porcentaje de concreción del proyecto"
                />

                <p className="g4-avance-ayuda">
                    {ultimoHito
                        ? `Último avance registrado: ${formatearFecha(ultimoHito.fecha)}`
                        : "Todavía no se registraron avances."}
                </p>
            </section>


            {(proyecto.urlRepositorio || proyecto.urlProduccion) && (
                <section className="g4-avance-enlaces">
                    <h2>Enlaces del proyecto</h2>

                    <div className="g4-avance-enlaces-lista">
                        {proyecto.urlRepositorio && (
                            <a
                                href={proyecto.urlRepositorio}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="g4-avance-enlace"
                            >
                                Ver repositorio de código
                            </a>
                        )}

                        {proyecto.urlProduccion && (
                            <a
                                href={proyecto.urlProduccion}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="g4-avance-enlace"
                            >
                                Abrir sistema publicado
                            </a>
                        )}
                    </div>
                </section>
            )}


            <section
                className="g4-avance-historial"
                aria-labelledby="g4-avance-historial-titulo"
            >
                <h2 id="g4-avance-historial-titulo">
                    Historial de hitos
                </h2>

                {hitos.length === 0 ? (
                    <EmptyState
                        titulo="Sin hitos registrados"
                        descripcion="Este proyecto todavía no tiene avances publicados."
                    />
                ) : (
                    <ol className="g4-avance-lista">
                        {hitos.map((hito) => (
                            <li className="g4-avance-hito" key={hito.id}>
                                <div className="g4-avance-hito-cabecera">
                                    <time dateTime={hito.fecha}>
                                        {formatearFecha(hito.fecha)}
                                    </time>

                                    <strong className="g4-avance-hito-porcentaje">
                                        {hito.porcentajeConcrecion}%
                                    </strong>
                                </div>

                                <p>{hito.descripcion}</p>
                            </li>
                        ))}
                    </ol>
                )}
            </section>
        </div>
    );
}
