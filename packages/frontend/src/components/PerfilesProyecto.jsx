import { useCallback, useEffect, useState } from "react";
import { proyectoService } from "../api/proyectoService";
import { perfilService } from "../api/perfilService";
import { useToast } from "../context/ToastContext";
import { CrearPerfilProyecto } from "./CrearPerfilProyecto";
import { EditarPerfilProyecto } from "./EditarPerfilProyecto";

export function PerfilesProyecto({ proyectoId }) {
    const { mostrar } = useToast();

    const [proyecto, setProyecto] = useState(null);
    const [disponibles, setDisponibles] = useState([]);
    const [perfilId, setPerfilId] = useState("");
    const [limites, setLimites] = useState({});
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState("");
    const [perfilEditando, setPerfilEditando] = useState(null);

    const cargar = useCallback(async () => {
        const [datosProyecto, datosPerfiles] = await Promise.all([
            proyectoService.obtenerPorId(proyectoId),
            perfilService.listar(),
        ]);

        setProyecto(datosProyecto);
        setDisponibles(datosPerfiles);

        const iniciales = {};

        for (const perfil of datosProyecto.perfiles ?? []) {
            iniciales[perfil.id] =
                perfil.limiteColaboraciones == null
                    ? ""
                    : String(perfil.limiteColaboraciones);
        }

        setLimites(iniciales);
    }, [proyectoId]);

    useEffect(() => {
        let activo = true;

        async function iniciar() {
            setCargando(true);

            try {
                const [datosProyecto, datosPerfiles] = await Promise.all([
                    proyectoService.obtenerPorId(proyectoId),
                    perfilService.listar(),
                ]);

                if (!activo) return;

                setProyecto(datosProyecto);
                setDisponibles(datosPerfiles);

                const iniciales = {};

                for (const perfil of datosProyecto.perfiles ?? []) {
                    iniciales[perfil.id] =
                        perfil.limiteColaboraciones == null
                            ? ""
                            : String(perfil.limiteColaboraciones);
                }

                setLimites(iniciales);
                setError("");
            } catch (err) {
                if (activo) setError(err.message);
            } finally {
                if (activo) setCargando(false);
            }
        }

        iniciar();

        return () => {
            activo = false;
        };
    }, [proyectoId]);

    async function agregar(evento) {
        evento.preventDefault();

        if (!perfilId || guardando) return;

        setGuardando(true);
        setError("");

        try {
            await proyectoService.agregarPerfil(proyectoId, perfilId);
            await cargar();

            setPerfilId("");
            mostrar("Perfil agregado al proyecto.");
        } catch (err) {
            setError(err.message || "No se pudo agregar el perfil.");
        } finally {
            setGuardando(false);
        }
    }

    async function guardarLimite(perfil) {
        if (guardando) return;

        const valor = limites[perfil.id] ?? "";

        const limite = valor === "" ? null : Number(valor);

        if (
            limite !== null &&
            (!Number.isInteger(limite) || limite < 1)
        ) {
            setError("El límite debe ser un número entero mayor a cero.");
            return;
        }

        if (
            limite !== null &&
            limite < (perfil.colaboracionesAceptadas ?? 0)
        ) {
            setError(
                "El límite no puede ser menor que las colaboraciones ya aceptadas."
            );
            return;
        }

        setGuardando(true);
        setError("");

        try {
            await proyectoService.actualizarLimitePerfil(
                proyectoId,
                perfil.id,
                limite
            );

            await cargar();
            mostrar("Límite actualizado correctamente.");
        } catch (err) {
            setError(err.message || "No se pudo actualizar el límite.");
        } finally {
            setGuardando(false);
        }
    }

    if (cargando) {
        return <p role="status">Cargando perfiles del proyecto...</p>;
    }

    const perfilesActuales = proyecto?.perfiles ?? [];
    const idsActuales = new Set(perfilesActuales.map((p) => p.id));

    const perfilesParaAgregar = disponibles.filter(
        (perfil) =>
            !idsActuales.has(perfil.id) &&
            !perfil.proyectoId &&
            perfil.colectivo === proyecto?.colectivo?.id
    );

    return (
        <section className="g4-perfiles-admin">
            <h2>Perfiles requeridos</h2>

            <p>
                Administrá los perfiles del proyecto y la cantidad
                máxima de colaboraciones aceptadas.
            </p>

            {error && (
                <p className="g4-proyecto-error" role="alert">
                    {error}
                </p>
            )}

            <div className="g4-perfiles-admin-lista">
                {perfilesActuales.length === 0 ? (
                    <p>Este proyecto todavía no tiene perfiles asociados.</p>
                ) : (
                    perfilesActuales.map((perfil) => (
                        <article className="g4-perfiles-admin-card" key={perfil.id}>
                            <h3>{perfil.nombre}</h3>

                            {perfil.descripcion && <p>{perfil.descripcion}</p>}

                            <p>
                                Colaboraciones aceptadas:{" "}
                                <strong>{perfil.colaboracionesAceptadas ?? 0}</strong>
                            </p>

                            <label className="g4-proyecto-campo">
                                <span>Límite de colaboraciones</span>

                                <input
                                    type="number"
                                    min="1"
                                    step="1"
                                    placeholder="Sin límite"
                                    value={limites[perfil.id] ?? ""}
                                    disabled={guardando}
                                    onChange={(evento) =>
                                        setLimites((actuales) => ({
                                            ...actuales,
                                            [perfil.id]: evento.target.value,
                                        }))
                                    }
                                />

                                <small>
                                    Dejá el campo vacío si no querés establecer un límite.
                                </small>
                            </label>

                            <button
                                type="button"
                                className="g4-proyecto-guardar"
                                disabled={guardando}
                                onClick={() => guardarLimite(perfil)}
                            >
                                Guardar límite
                            </button>

                            <button
                                type="button"
                                className="g4-hitos-secundario"
                                onClick={() => setPerfilEditando(perfil)}
                                disabled={guardando}
                            >
                                Editar perfil
                            </button>
                        </article>
                    ))
                )}
            </div>

            {perfilEditando && (
                <EditarPerfilProyecto
                    key={perfilEditando.id}
                    perfil={perfilEditando}
                    onCancelar={() => setPerfilEditando(null)}
                    onGuardado={async () => {
                        await cargar();
                        setPerfilEditando(null);
                    }}
                />
            )}

            <form onSubmit={agregar} className="g4-perfiles-admin-agregar">
                <h3>Agregar perfil existente</h3>

                <label className="g4-proyecto-campo">
                    <span>Seleccioná un perfil</span>

                    <select
                        value={perfilId}
                        onChange={(evento) => setPerfilId(evento.target.value)}
                        disabled={guardando}
                        required
                    >
                        <option value="">Seleccionar perfil...</option>

                        {perfilesParaAgregar.map((perfil) => (
                            <option key={perfil.id} value={perfil.id}>
                                {perfil.nombre}
                            </option>
                        ))}
                    </select>
                </label>

                <button
                    type="submit"
                    className="g4-proyecto-guardar"
                    disabled={!perfilId || guardando}
                >
                    {guardando ? "Guardando..." : "Agregar perfil"}
                </button>

                {perfilesParaAgregar.length === 0 && (
                    <p>No hay perfiles sin asociar disponibles.</p>
                )}
            </form>

            <CrearPerfilProyecto
                proyectoId={proyectoId}
                onCreado={cargar}
            />
        </section>
    );
}
