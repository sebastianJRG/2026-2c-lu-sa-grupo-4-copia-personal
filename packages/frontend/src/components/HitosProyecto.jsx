import { useCallback, useState } from "react";
import { hitoService } from "../api/hitoService";
import { useFetch } from "../hooks/useFetch";
import { useToast } from "../context/ToastContext";
import { EmptyState } from "./EmptyState";

const FORMULARIO_VACIO = {
    fecha: "",
    porcentajeConcrecion: "",
    descripcion: "",
};

function fechaParaInput(fecha) {
    return fecha ? String(fecha).slice(0, 10) : "";
}

function formatearFecha(fecha) {
    if (!fecha) return "Sin fecha";

    return new Intl.DateTimeFormat("es-AR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "UTC",
    }).format(new Date(fecha));
}

export function HitosProyecto({ proyectoId }) {
    const { mostrar } = useToast();

    const [formulario, setFormulario] = useState(FORMULARIO_VACIO);
    const [hitoEditando, setHitoEditando] = useState(null);
    const [guardando, setGuardando] = useState(false);
    const [eliminandoId, setEliminandoId] = useState(null);
    const [errorGuardar, setErrorGuardar] = useState("");

    const cargar = useCallback(
        () => hitoService.listarPorProyecto(proyectoId),
        [proyectoId]
    );

    const { data, cargando, error, recargar } = useFetch(cargar);

    const hitos = [...(data ?? [])].sort(
        (a, b) => new Date(b.fecha) - new Date(a.fecha)
    );

    const avanceTotal = hitos.reduce(
        (total, hito) => total + Number(hito.porcentajeConcrecion ?? 0),
        0
    );

    const hitoOriginal = hitos.find(
        (hito) => hito.id === hitoEditando
    );

    const avanceDisponible = Math.max(
        0,
        100 - avanceTotal + Number(hitoOriginal?.porcentajeConcrecion ?? 0)
    );

    function cambiar(campo, valor) {
        setFormulario((actual) => ({
            ...actual,
            [campo]: valor,
        }));
    }

    function cancelarEdicion() {
        setHitoEditando(null);
        setFormulario(FORMULARIO_VACIO);
        setErrorGuardar("");
    }

    function editar(hito) {
        setHitoEditando(hito.id);
        setFormulario({
            fecha: fechaParaInput(hito.fecha),
            porcentajeConcrecion: String(hito.porcentajeConcrecion),
            descripcion: hito.descripcion ?? "",
        });
        setErrorGuardar("");
    }

    async function guardar(evento) {
        evento.preventDefault();

        if (guardando) return;

        const porcentaje = Number(formulario.porcentajeConcrecion);

        if (
            formulario.porcentajeConcrecion.trim() === "" ||
            !Number.isFinite(porcentaje) ||
            porcentaje < 0 ||
            porcentaje > 100
        ) {
            setErrorGuardar("El porcentaje debe estar entre 0 y 100.");
            return;
        }

        if (!formulario.fecha || !formulario.descripcion.trim()) {
            setErrorGuardar("Completá la fecha y la descripción.");
            return;
        }

        if (cargando || error || !data) {
            setErrorGuardar(
                "Esperá a que se carguen los hitos antes de guardar."
            );
            return;
        }

        if (porcentaje > avanceDisponible) {
            setErrorGuardar(
                `El porcentaje supera el avance disponible (${avanceDisponible} %). ` +
                `La suma de los hitos no puede superar el 100 %.`
            );
            return;
        }

        setGuardando(true);
        setErrorGuardar("");

        const datos = {
            fecha: formulario.fecha,
            porcentajeConcrecion: porcentaje,
            descripcion: formulario.descripcion.trim(),
        };

        try {
            if (hitoEditando) {
                await hitoService.actualizar(hitoEditando, datos);
                mostrar("Hito actualizado correctamente.");
            } else {
                await hitoService.crear({
                    ...datos,
                    proyectoId,
                });
                mostrar("Hito creado correctamente.");
            }

            cancelarEdicion();
            recargar();
        } catch (err) {
            setErrorGuardar(
                err.message || "No se pudo guardar el hito."
            );
        } finally {
            setGuardando(false);
        }
    }

    async function eliminar(hito) {
        const confirmado = window.confirm(
            `¿Querés eliminar el hito "${hito.descripcion}"?\n\nEsta acción no se puede deshacer.`
        );

        if (!confirmado) return;

        setEliminandoId(hito.id);
        setErrorGuardar("");

        try {
            await hitoService.eliminar(hito.id);

            if (hitoEditando === hito.id) {
                cancelarEdicion();
            }

            mostrar("Hito eliminado correctamente.");
            recargar();
        } catch (err) {
            setErrorGuardar(
                err.message || "No se pudo eliminar el hito."
            );
        } finally {
            setEliminandoId(null);
        }
    }

    return (
        <section className="g4-hitos" aria-labelledby="titulo-hitos">
            <div className="g4-hitos-encabezado">
                <h2 id="titulo-hitos">Hitos del proyecto</h2>
                <p>
                    Registrá los avances para que aparezcan en la
                    página pública del proyecto.
                </p>
            </div>

            <div className="g4-hitos-contenido">
                <div className="g4-hitos-panel">
                    <h3>
                        {hitoEditando ? "Editar hito" : "Agregar hito"}
                    </h3>

                    <form onSubmit={guardar} className="g4-form">
                        <label className="g4-proyecto-campo">
                            <span>Fecha del hito *</span>
                            <input
                                type="date"
                                value={formulario.fecha}
                                onChange={(e) => cambiar("fecha", e.target.value)}
                                required
                                disabled={guardando}
                            />
                        </label>

                        <label className="g4-proyecto-campo">
                            <span>Porcentaje de concreción *</span>
                            <input
                                type="number"
                                min="0"
                                max="100"
                                step="1"
                                value={formulario.porcentajeConcrecion}
                                onChange={(e) =>
                                    cambiar("porcentajeConcrecion", e.target.value)
                                }
                                placeholder="Ej.: 50"
                                required
                                disabled={guardando}
                            />
                            <small>Ingresá un valor entre 0 y 100.</small>
                        </label>

                        <div className="g4-hitos-resumen">
                            <p>
                                Avance acumulado: <strong>{avanceTotal} %</strong>
                            </p>

                            <p>
                                Disponible para este hito:{" "}
                                <strong>{avanceDisponible} %</strong>
                            </p>

                            <progress
                                value={Math.min(100, avanceTotal)}
                                max="100"
                                aria-label="Avance acumulado del proyecto"
                            />
                        </div>

                        <label className="g4-proyecto-campo">
                            <span>Descripción del avance *</span>
                            <textarea
                                value={formulario.descripcion}
                                onChange={(e) =>
                                    cambiar("descripcion", e.target.value)
                                }
                                placeholder="Ej.: Se completó la interfaz principal"
                                rows={3}
                                required
                                disabled={guardando}
                            />
                        </label>

                        {errorGuardar && (
                            <p className="g4-proyecto-error" role="alert">
                                {errorGuardar}
                            </p>
                        )}

                        <div className="g4-hitos-acciones">
                            {hitoEditando && (
                                <button
                                    type="button"
                                    onClick={cancelarEdicion}
                                    disabled={guardando}
                                    className="g4-hitos-secundario"
                                >
                                    Cancelar edición
                                </button>
                            )}

                            <button
                                type="submit"
                                disabled={
                                    guardando ||
                                    Boolean(eliminandoId) ||
                                    cargando ||
                                    Boolean(error) ||
                                    !data
                                }
                                className="g4-proyecto-guardar"
                            >
                                {guardando
                                    ? "Guardando..."
                                    : hitoEditando
                                        ? "Guardar cambios"
                                        : "Agregar hito"}
                            </button>
                        </div>
                    </form>
                </div>

                <div className="g4-hitos-panel">
                    <h3>Historial de hitos</h3>

                    {cargando ? (
                        <p role="status">Cargando hitos...</p>
                    ) : error ? (
                        <EmptyState
                            titulo="No pudimos cargar los hitos"
                            descripcion={error.message}
                            accion={
                                <button type="button" onClick={recargar}>
                                    Reintentar
                                </button>
                            }
                        />
                    ) : hitos.length === 0 ? (
                        <EmptyState
                            titulo="Todavía no hay hitos"
                            descripcion="Agregá el primer avance del proyecto."
                        />
                    ) : (
                        <ul className="g4-hitos-lista">
                            {hitos.map((hito) => (
                                <li className="g4-hitos-item" key={hito.id}>
                                    <div className="g4-hitos-item-superior">
                                        <strong>
                                            {hito.porcentajeConcrecion}%
                                        </strong>

                                        <time dateTime={hito.fecha}>
                                            {formatearFecha(hito.fecha)}
                                        </time>
                                    </div>

                                    <p>{hito.descripcion}</p>

                                    <div className="g4-hitos-acciones">
                                        <button
                                            type="button"
                                            onClick={() => editar(hito)}
                                            disabled={guardando || Boolean(eliminandoId)}
                                            className="g4-hitos-secundario"
                                        >
                                            Editar
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => eliminar(hito)}
                                            disabled={guardando || Boolean(eliminandoId)}
                                            className="g4-hitos-eliminar"
                                        >
                                            {eliminandoId === hito.id
                                                ? "Eliminando..."
                                                : "Eliminar"}
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </section>
    );
}
