import { useEffect, useState } from "react";

import { perfilService } from "../api/perfilService";
import { habilidadService } from "../api/habilidadService";
import { useToast } from "../context/ToastContext";

const MODALIDADES = [
    ["GRATUITA", "Gratuita"],
    ["CON_INCENTIVO_ECONOMICO", "Con incentivo económico"],
    ["CON_POSIBILIDAD_CONTRATACION", "Con posibilidad de contratación"],
];

function crearFormulario(perfil) {
    return {
        nombre: perfil.nombre ?? "",
        descripcion: perfil.descripcion ?? "",
        unidadCompromiso: perfil.unidadCompromiso ?? "HORAS_SEMANALES",
        cantidadHoras: String(perfil.cantidadHoras ?? 0),
        modalidadesColaboracion: [...(perfil.modalidadesColaboracion ?? [])],
        habilidadesRequeridas: (perfil.habilidadesRequeridas ?? []).map(
            (habilidad) => habilidad.id
        ),
        habilidadesOpcionales: (perfil.habilidadesOpcionales ?? []).map(
            (habilidad) => habilidad.id
        ),
    };
}

export function EditarPerfilProyecto({
                                         perfil,
                                         onCancelar,
                                         onGuardado,
                                     }) {
    const { mostrar } = useToast();

    const [formulario, setFormulario] = useState(() =>
        crearFormulario(perfil)
    );

    const [habilidades, setHabilidades] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let activo = true;

        habilidadService
            .listar()
            .then((datos) => {
                if (activo) setHabilidades(datos);
            })
            .catch((err) => {
                if (activo) {
                    setError(
                        err.message || "No pudimos cargar las habilidades."
                    );
                }
            })
            .finally(() => {
                if (activo) setCargando(false);
            });

        return () => {
            activo = false;
        };
    }, []);

    function cambiar(campo, valor) {
        setFormulario((actual) => ({
            ...actual,
            [campo]: valor,
        }));
    }

    function alternarModalidad(valor) {
        setFormulario((actual) => ({
            ...actual,
            modalidadesColaboracion:
                actual.modalidadesColaboracion.includes(valor)
                    ? actual.modalidadesColaboracion.filter(
                        (item) => item !== valor
                    )
                    : [...actual.modalidadesColaboracion, valor],
        }));
    }

    function alternarHabilidad(tipo, id) {
        setFormulario((actual) => {
            const seleccionadas = actual[tipo];
            const estabaSeleccionada = seleccionadas.includes(id);

            const nuevas = estabaSeleccionada
                ? seleccionadas.filter((item) => item !== id)
                : [...seleccionadas, id];

            const otroTipo =
                tipo === "habilidadesRequeridas"
                    ? "habilidadesOpcionales"
                    : "habilidadesRequeridas";

            return {
                ...actual,
                [tipo]: nuevas,
                [otroTipo]: !estabaSeleccionada
                    ? actual[otroTipo].filter((item) => item !== id)
                    : actual[otroTipo],
            };
        });
    }

    async function guardar(evento) {
        evento.preventDefault();

        if (guardando) return;

        setError("");

        const horas = Number(formulario.cantidadHoras);

        if (!formulario.nombre.trim()) {
            setError("Ingresá un nombre para el perfil.");
            return;
        }

        if (
            formulario.cantidadHoras.trim() === "" ||
            !Number.isFinite(horas) ||
            horas < 0
        ) {
            setError("Ingresá una cantidad válida de horas.");
            return;
        }

        if (formulario.modalidadesColaboracion.length === 0) {
            setError("Seleccioná al menos una modalidad.");
            return;
        }

        if (formulario.habilidadesRequeridas.length === 0) {
            setError("Seleccioná al menos una habilidad requerida.");
            return;
        }

        setGuardando(true);

        try {
            await perfilService.actualizar(perfil.id, {
                nombre: formulario.nombre.trim(),
                descripcion: formulario.descripcion.trim(),
                unidadCompromiso: formulario.unidadCompromiso,
                cantidadHoras: horas,
                modalidadesColaboracion: formulario.modalidadesColaboracion,
                habilidadesRequeridas: formulario.habilidadesRequeridas,
                habilidadesOpcionales: formulario.habilidadesOpcionales,
            });

            mostrar("Perfil actualizado correctamente.");
            await onGuardado();
        } catch (err) {
            setError(err.message || "No pudimos actualizar el perfil.");
        } finally {
            setGuardando(false);
        }
    }

    return (
        <section className="g4-editar-perfil">
            <h3>Editar perfil: {perfil.nombre}</h3>

            {cargando ? (
                <p role="status">Cargando habilidades...</p>
            ) : (
                <form onSubmit={guardar} className="g4-crear-perfil-form">
                    <label className="g4-proyecto-campo">
                        <span>Nombre del perfil *</span>
                        <input
                            type="text"
                            value={formulario.nombre}
                            onChange={(e) => cambiar("nombre", e.target.value)}
                            required
                            disabled={guardando}
                        />
                    </label>

                    <label className="g4-proyecto-campo">
                        <span>Descripción</span>
                        <textarea
                            rows={3}
                            value={formulario.descripcion}
                            onChange={(e) => cambiar("descripcion", e.target.value)}
                            disabled={guardando}
                        />
                    </label>

                    <div className="g4-crear-perfil-dos-columnas">
                        <label className="g4-proyecto-campo">
                            <span>Unidad de compromiso *</span>
                            <select
                                value={formulario.unidadCompromiso}
                                onChange={(e) =>
                                    cambiar("unidadCompromiso", e.target.value)
                                }
                                disabled={guardando}
                            >
                                <option value="HORAS_TOTALES">Horas totales</option>
                                <option value="HORAS_SEMANALES">Horas semanales</option>
                                <option value="HORAS_MENSUALES">Horas mensuales</option>
                            </select>
                        </label>

                        <label className="g4-proyecto-campo">
                            <span>Cantidad de horas *</span>
                            <input
                                type="number"
                                min="0"
                                step="0.5"
                                value={formulario.cantidadHoras}
                                onChange={(e) =>
                                    cambiar("cantidadHoras", e.target.value)
                                }
                                required
                                disabled={guardando}
                            />
                        </label>
                    </div>

                    <fieldset className="g4-crear-perfil-grupo">
                        <legend>Modalidades de colaboración *</legend>

                        {MODALIDADES.map(([valor, etiqueta]) => (
                            <label
                                key={valor}
                                className="g4-crear-perfil-opcion"
                            >
                                <input
                                    type="checkbox"
                                    checked={formulario.modalidadesColaboracion.includes(valor)}
                                    onChange={() => alternarModalidad(valor)}
                                    disabled={guardando}
                                />
                                <span>{etiqueta}</span>
                            </label>
                        ))}
                    </fieldset>

                    <fieldset className="g4-crear-perfil-grupo">
                        <legend>Habilidades requeridas *</legend>

                        <div className="g4-crear-perfil-opciones">
                            {habilidades.map((habilidad) => (
                                <label
                                    key={habilidad.id}
                                    className="g4-crear-perfil-opcion"
                                >
                                    <input
                                        type="checkbox"
                                        checked={formulario.habilidadesRequeridas.includes(habilidad.id)}
                                        onChange={() =>
                                            alternarHabilidad(
                                                "habilidadesRequeridas",
                                                habilidad.id
                                            )
                                        }
                                        disabled={guardando}
                                    />
                                    <span>{habilidad.titulo}</span>
                                </label>
                            ))}
                        </div>
                    </fieldset>

                    <fieldset className="g4-crear-perfil-grupo">
                        <legend>Habilidades opcionales</legend>

                        <div className="g4-crear-perfil-opciones">
                            {habilidades.map((habilidad) => (
                                <label
                                    key={habilidad.id}
                                    className="g4-crear-perfil-opcion"
                                >
                                    <input
                                        type="checkbox"
                                        checked={formulario.habilidadesOpcionales.includes(habilidad.id)}
                                        onChange={() =>
                                            alternarHabilidad(
                                                "habilidadesOpcionales",
                                                habilidad.id
                                            )
                                        }
                                        disabled={guardando}
                                    />
                                    <span>{habilidad.titulo}</span>
                                </label>
                            ))}
                        </div>
                    </fieldset>

                    {error && (
                        <p role="alert" className="g4-proyecto-error">
                            {error}
                        </p>
                    )}

                    <div className="g4-hitos-acciones">
                        <button
                            type="button"
                            className="g4-hitos-secundario"
                            onClick={onCancelar}
                            disabled={guardando}
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            className="g4-proyecto-guardar"
                            disabled={guardando || habilidades.length === 0}
                        >
                            {guardando ? "Guardando..." : "Guardar cambios"}
                        </button>
                    </div>
                </form>
            )}
        </section>
    );
}
