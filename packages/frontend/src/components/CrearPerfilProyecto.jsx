import { useEffect, useState } from "react";
import { habilidadService } from "../api/habilidadService";
import { perfilService } from "../api/perfilService";
import { proyectoService } from "../api/proyectoService";
import { useToast } from "../context/ToastContext";

const INICIAL = {
    nombre: "",
    descripcion: "",
    unidadCompromiso: "HORAS_SEMANALES",
    cantidadHoras: "10",
    modalidadesColaboracion: ["GRATUITA"],
    habilidadesRequeridas: [],
    habilidadesOpcionales: [],
};

const MODALIDADES = [
    ["GRATUITA", "Gratuita"],
    ["CON_INCENTIVO_ECONOMICO", "Con incentivo económico"],
    ["CON_POSIBILIDAD_CONTRATACION", "Con posibilidad de contratación"],
];

export function CrearPerfilProyecto({ proyectoId, onCreado }) {
    const { mostrar } = useToast();

    const [formulario, setFormulario] = useState(INICIAL);
    const [habilidades, setHabilidades] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState("");
    const [perfilPendiente, setPerfilPendiente] = useState(null);

    useEffect(() => {
        let activo = true;

        habilidadService.listar()
            .then((datos) => {
                if (activo) setHabilidades(datos);
            })
            .catch((err) => {
                if (activo) setError(err.message);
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

    function alternar(campo, valor) {
        setFormulario((actual) => {
            const seleccionados = actual[campo];

            return {
                ...actual,
                [campo]: seleccionados.includes(valor)
                    ? seleccionados.filter((item) => item !== valor)
                    : [...seleccionados, valor],
            };
        });
    }

    async function asociar(perfilCreado) {
        if (proyectoId) {
            await proyectoService.agregarPerfil(
                proyectoId,
                perfilCreado.id
            );
        }

        setPerfilPendiente(null);
        setFormulario({
            ...INICIAL,
            modalidadesColaboracion: [...INICIAL.modalidadesColaboracion],
            habilidadesRequeridas: [],
            habilidadesOpcionales: [],
        });
        setError("");

        mostrar(
            proyectoId
                ? "Perfil creado y asociado al proyecto."
                : "Perfil creado y seleccionado para el proyecto."
        );

        onCreado?.(perfilCreado);
    }


    async function guardar(evento) {
        evento.preventDefault();

        if (guardando) return;

        setError("");
        setGuardando(true);

        try {
            if (perfilPendiente) {
                await asociar(perfilPendiente);
                return;
            }

            if (!formulario.nombre.trim()) {
                throw new Error("Ingresá un nombre para el perfil.");
            }

            if (formulario.cantidadHoras.trim() === "") {
                throw new Error("Ingresá una cantidad de horas.");
            }

            const horas = Number(formulario.cantidadHoras);

            if (!Number.isFinite(horas) || horas < 0) {
                throw new Error("Ingresá una cantidad válida de horas.");
            }

            if (formulario.modalidadesColaboracion.length === 0) {
                throw new Error("Seleccioná al menos una modalidad.");
            }

            if (formulario.habilidadesRequeridas.length === 0) {
                throw new Error("Seleccioná al menos una habilidad requerida.");
            }

            const perfilCreado = await perfilService.crear({
                nombre: formulario.nombre.trim(),
                descripcion: formulario.descripcion.trim(),
                unidadCompromiso: formulario.unidadCompromiso,
                cantidadHoras: horas,
                modalidadesColaboracion: formulario.modalidadesColaboracion,
                habilidadesRequeridas: formulario.habilidadesRequeridas,
                habilidadesOpcionales: formulario.habilidadesOpcionales,
            });

            if (proyectoId) {
                // Si falla la asociación, podemos reintentar
                // sin crear otro perfil.
                setPerfilPendiente(perfilCreado);
            }

            await asociar(perfilCreado);
        } catch (err) {
            setError(err.message || "No se pudo guardar el perfil.");
        } finally {
            setGuardando(false);
        }
    }

    if (cargando) {
        return <p role="status">Cargando habilidades...</p>;
    }

    const Contenedor = proyectoId ? "form" : "div";

    return (
        <section className="g4-crear-perfil">
            <h3>Crear nuevo perfil</h3>

            <p>
                Definí el rol que necesitás cubrir en este proyecto.
            </p>

            {perfilPendiente && (
                <p role="status">
                    El perfil ya fue creado, pero falta asociarlo al
                    proyecto. Podés reintentar sin volver a crearlo.
                </p>
            )}

            <Contenedor
                onSubmit={proyectoId ? guardar : undefined}
                className="g4-crear-perfil-form"
            >
                <label className="g4-proyecto-campo">
                    <span>Nombre del perfil *</span>
                    <input
                        required
                        value={formulario.nombre}
                        onChange={(e) => cambiar("nombre", e.target.value)}
                        placeholder="Ej.: Diseñador UX/UI"
                        disabled={guardando || Boolean(perfilPendiente)}
                    />
                </label>

                <label className="g4-proyecto-campo">
                    <span>Descripción</span>
                    <textarea
                        rows={3}
                        value={formulario.descripcion}
                        onChange={(e) => cambiar("descripcion", e.target.value)}
                        placeholder="¿Qué tareas realizará?"
                        disabled={guardando || Boolean(perfilPendiente)}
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
                            disabled={guardando || Boolean(perfilPendiente)}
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
                            required
                            value={formulario.cantidadHoras}
                            onChange={(e) =>
                                cambiar("cantidadHoras", e.target.value)
                            }
                            disabled={guardando || Boolean(perfilPendiente)}
                        />
                    </label>
                </div>

                <fieldset className="g4-crear-perfil-grupo">
                    <legend>Modalidades de colaboración *</legend>

                    {MODALIDADES.map(([valor, etiqueta]) => (
                        <label key={valor} className="g4-crear-perfil-opcion">
                            <input
                                type="checkbox"
                                checked={formulario.modalidadesColaboracion.includes(valor)}
                                onChange={() =>
                                    alternar("modalidadesColaboracion", valor)
                                }
                                disabled={guardando || Boolean(perfilPendiente)}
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
                                    onChange={() => {
                                        alternar("habilidadesRequeridas", habilidad.id);

                                        if (
                                            formulario.habilidadesOpcionales.includes(habilidad.id)
                                        ) {
                                            alternar("habilidadesOpcionales", habilidad.id);
                                        }
                                    }}
                                    disabled={guardando || Boolean(perfilPendiente)}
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
                                    disabled={
                                        guardando ||
                                        Boolean(perfilPendiente) ||
                                        formulario.habilidadesRequeridas.includes(habilidad.id)
                                    }
                                    onChange={() =>
                                        alternar("habilidadesOpcionales", habilidad.id)
                                    }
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

                <button
                    type={proyectoId ? "submit" : "button"}
                    onClick={proyectoId ? undefined : guardar}
                    className="g4-proyecto-guardar"
                    disabled={
                        guardando ||
                        (!perfilPendiente && habilidades.length === 0)
                    }
                >
                    {guardando
                        ? "Guardando..."
                        : perfilPendiente
                            ? "Reintentar asociación"
                            : proyectoId
                                ? "Crear y agregar perfil"
                                : "Crear y seleccionar perfil"}
                </button>
            </Contenedor>
        </section>
    );
}
