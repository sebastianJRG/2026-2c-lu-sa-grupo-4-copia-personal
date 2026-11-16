import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import { proyectoService } from "../api/proyectoService";
import { perfilService } from "../api/perfilService";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useFetch } from "../hooks/useFetch";
import { ROLES } from "../utils/formato";
import { TituloPagina } from "../components/TituloPagina";
import { EmptyState } from "../components/EmptyState";
import { PerfilesProyecto } from "../components/PerfilesProyecto";
import { CrearPerfilProyecto } from "../components/CrearPerfilProyecto";
import { NotFoundPage } from "./NotFoundPage";

const FORMULARIO_INICIAL = {
    titulo: "",
    descripcion: "",
    busquedaAbierta: true,
    busquedaAbiertaHasta: "",
    perfiles: [],
    urlRepositorio: "",
    urlProduccion: "",
};

function fechaLocal() {
    const ahora = new Date();
    const local = new Date(
        ahora.getTime() - ahora.getTimezoneOffset() * 60000
    );
    return local.toISOString().slice(0, 10);
}

export function FormularioProyectoPage({ modo = "crear" }) {
    const [params] = useSearchParams();
    const proyectoId = params.get("id");
    const editando = modo === "editar";

    const navigate = useNavigate();
    const { usuario, cargando: cargandoSesion } = useAuth();
    const { mostrar } = useToast();

    const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);
    const [guardando, setGuardando] = useState(false);
    const [errorGuardar, setErrorGuardar] = useState("");
    const [cargadoId, setCargadoId] = useState(null);
    const [perfilesNuevos, setPerfilesNuevos] = useState([]);

    const colectivoId =
        usuario?.rol === ROLES.COLECTIVO
            ? usuario?.perfil?.id
            : null;

    const cargar = useCallback(async () => {
        const [perfiles, proyecto] = await Promise.all([
            perfilService.listar(),
            editando && proyectoId
                ? proyectoService.obtenerPorId(proyectoId)
                : Promise.resolve(null),
        ]);

        return { perfiles, proyecto };
    }, [editando, proyectoId]);

    const { data, cargando, error, recargar } = useFetch(cargar);

    useEffect(() => {
        if (!data) return;

        if (!editando) {
            setFormulario({ ...FORMULARIO_INICIAL, perfiles: [] });
            setCargadoId(null);
            return;
        }

        const proyecto = data.proyecto;
        if (!proyecto || cargadoId === proyecto.id) return;

        setFormulario({
            titulo: proyecto.titulo ?? "",
            descripcion: proyecto.descripcion ?? "",
            busquedaAbierta: Boolean(proyecto.busquedaAbierta),
            busquedaAbiertaHasta:
                proyecto.busquedaAbiertaHasta?.slice(0, 10) ?? "",
            perfiles: (proyecto.perfiles ?? []).map((perfil) => perfil.id),
            urlRepositorio: proyecto.urlRepositorio ?? "",
            urlProduccion: proyecto.urlProduccion ?? "",
        });

        setCargadoId(proyecto.id);
    }, [data, editando, cargadoId]);

    function cambiar(campo, valor) {
        setFormulario((actual) => ({
            ...actual,
            [campo]: valor,
        }));
    }

    function alternarPerfil(perfilId) {
        setFormulario((actual) => ({
            ...actual,
            perfiles: actual.perfiles.includes(perfilId)
                ? actual.perfiles.filter((id) => id !== perfilId)
                : [...actual.perfiles, perfilId],
        }));
    }

    function registrarPerfilNuevo(perfil) {
        setPerfilesNuevos((actuales) =>
            actuales.some((item) => item.id === perfil.id)
                ? actuales
                : [...actuales, perfil]
        );

        setFormulario((actual) => ({
            ...actual,
            perfiles: actual.perfiles.includes(perfil.id)
                ? actual.perfiles
                : [...actual.perfiles, perfil.id],
        }));

        setErrorGuardar("");
    }

    async function guardar(evento) {
        evento.preventDefault();
        if (guardando) return;

        if (!colectivoId) {
            setErrorGuardar(
                "No pudimos identificar el colectivo de tu sesión."
            );
            return;
        }

        if (!formulario.titulo.trim()) {
            setErrorGuardar("Ingresá un título para el proyecto.");
            return;
        }

        if (!editando && formulario.perfiles.length === 0) {
            setErrorGuardar(
                "Seleccioná al menos un perfil requerido."
            );
            return;
        }

        setGuardando(true);
        setErrorGuardar("");

        try {
            const datosGenerales = {
                titulo: formulario.titulo.trim(),
                descripcion: formulario.descripcion.trim(),
                busquedaAbierta: formulario.busquedaAbierta,
                busquedaAbiertaHasta:
                    formulario.busquedaAbierta &&
                    formulario.busquedaAbiertaHasta
                        ? formulario.busquedaAbiertaHasta
                        : null,
                urlRepositorio: formulario.urlRepositorio.trim() || null,
                urlProduccion: formulario.urlProduccion.trim() || null,
            };

            let proyectoGuardado;

            if (editando) {
                proyectoGuardado = await proyectoService.actualizar(
                    proyectoId,
                    datosGenerales
                );
            } else {
                proyectoGuardado = await proyectoService.crear({
                    ...datosGenerales,
                    fechaAlta: fechaLocal(),
                    colectivoId,
                    perfiles: formulario.perfiles,
                });
            }

            mostrar(
                editando
                    ? "Proyecto actualizado correctamente."
                    : "Proyecto creado correctamente."
            );

            navigate(
                `/proyecto/editar?id=${encodeURIComponent(proyectoGuardado.id)}`
            );
        } catch (err) {
            setErrorGuardar(
                err.message || "No pudimos guardar el proyecto."
            );
        } finally {
            setGuardando(false);
        }
    }

    if (cargandoSesion || cargando) {
        return (
            <div className="g4-cargando-pagina" role="status">
                Cargando formulario...
            </div>
        );
    }

    if (!usuario) {
        return (
            <EmptyState
                titulo="Iniciá sesión"
                descripcion="Necesitás una cuenta de colectivo para administrar proyectos."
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
                descripcion="La sesión todavía no proporciona el ID del colectivo."
            />
        );
    }

    if (editando && !proyectoId) {
        return (
            <EmptyState
                titulo="Falta el proyecto"
                descripcion="No se indicó qué proyecto editar."
            />
        );
    }

    if (error) {
        return (
            <EmptyState
                titulo="No pudimos cargar el formulario"
                descripcion={error.message}
                accion={
                    <button type="button" onClick={recargar}>
                        Reintentar
                    </button>
                }
            />
        );
    }

    if (
        editando &&
        data.proyecto?.colectivo?.id !== colectivoId
    ) {
        return (
            <EmptyState
                titulo="No podés editar este proyecto"
                descripcion="El proyecto no pertenece a tu colectivo."
            />
        );
    }

    if (editando && data.proyecto?.estado === "CERRADO") {
        return (
            <EmptyState
                titulo="Proyecto cerrado"
                descripcion="No se pueden modificar los datos generales de un proyecto cerrado."
                accion={
                    <Link to={`/proyecto?id=${encodeURIComponent(proyectoId)}`}>
                        Ver proyecto
                    </Link>
                }
            />
        );
    }

    const perfilesDisponibles = [
        ...(data?.perfiles ?? []).filter(
            (perfil) => !perfil.proyectoId && perfil.colectivo === colectivoId
        ),
        ...perfilesNuevos.filter(
            (nuevo) =>
                !(data?.perfiles ?? []).some(
                    (existente) => existente.id === nuevo.id
                )
        ),
    ];

    return (
        <div className="g4-proyecto-formulario">
            <Link to="/mis-proyectos">Volver a mis proyectos</Link>

            <TituloPagina
                contador="ADMINISTRACIÓN"
                bajada={
                    editando
                        ? "Modificá la información general de tu proyecto."
                        : "Completá los datos para publicar un nuevo proyecto."
                }
            >
                {editando ? "Editar proyecto" : "Crear proyecto"}
            </TituloPagina>

            <form onSubmit={guardar} className="g4-form">
                <fieldset className="g4-form-seccion">
                    <legend>Datos generales</legend>

                    <label className="g4-proyecto-campo">
                        <span>Título del proyecto *</span>
                        <input
                            type="text"
                            value={formulario.titulo}
                            onChange={(e) => cambiar("titulo", e.target.value)}
                            required
                            maxLength={150}
                            placeholder="Ej.: Plataforma de Donaciones Solidarias"
                        />
                    </label>

                    <label className="g4-proyecto-campo">
                        <span>Descripción</span>
                        <textarea
                            value={formulario.descripcion}
                            onChange={(e) => cambiar("descripcion", e.target.value)}
                            rows={5}
                            placeholder="Contá qué busca lograr el proyecto..."
                        />
                    </label>
                </fieldset>


                <fieldset className="g4-form-seccion">
                    <legend>Enlaces del proyecto</legend>

                    <p className="g4-texto-ayuda">
                        Estos enlaces son opcionales y serán visibles
                        públicamente en la página de avances del proyecto.
                    </p>

                    <label className="g4-proyecto-campo">
                        <span>Repositorio de código</span>

                        <input
                            type="url"
                            value={formulario.urlRepositorio}
                            onChange={(e) =>
                                cambiar("urlRepositorio", e.target.value)
                            }
                            placeholder="https://github.com/usuario/proyecto"
                            pattern="https://.+"
                            title="Ingresá una URL que comience con https://"
                        />
                    </label>

                    <label className="g4-proyecto-campo">
                        <span>Sistema publicado</span>

                        <input
                            type="url"
                            value={formulario.urlProduccion}
                            onChange={(e) =>
                                cambiar("urlProduccion", e.target.value)
                            }
                            placeholder="https://mi-proyecto.com"
                            pattern="https://.+"
                            title="Ingresá una URL que comience con https://"
                        />
                    </label>
                </fieldset>

                <fieldset className="g4-form-seccion">
                    <legend>Búsqueda de colaboraciones</legend>

                    <label className="g4-check">
                        <input
                            type="checkbox"
                            checked={formulario.busquedaAbierta}
                            onChange={(e) =>
                                cambiar("busquedaAbierta", e.target.checked)
                            }
                        />

                        <span className="g4-check-texto">
              <strong>Mantener abierta la búsqueda</strong>
              <span>
                Permite recibir postulaciones mientras el
                proyecto esté publicado.
              </span>
            </span>
                    </label>

                    {formulario.busquedaAbierta && (
                        <label className="g4-proyecto-campo">
              <span>
                Fecha límite para postularse (opcional)
              </span>

                            <input
                                type="date"
                                value={formulario.busquedaAbiertaHasta}
                                min={fechaLocal()}
                                onChange={(e) =>
                                    cambiar("busquedaAbiertaHasta", e.target.value)
                                }
                            />

                            <small>
                                Si no seleccionás una fecha, la búsqueda no
                                tendrá un vencimiento automático.
                            </small>
                        </label>
                    )}
                </fieldset>


                <fieldset className="g4-form-seccion">
                    <legend>Perfiles requeridos</legend>

                    {editando ? (
                        <>
                            <p className="g4-texto-ayuda">
                                Estos son los perfiles asociados al proyecto.
                                Podés administrarlos desde la sección de
                                perfiles que aparece más abajo.
                            </p>

                            <ul className="g4-proyecto-perfiles-lista">
                                {(data.proyecto?.perfiles ?? []).map((perfil) => (
                                    <li key={perfil.id}>
                                        {perfil.nombre}
                                    </li>
                                ))}
                            </ul>
                        </>
                    ) : (
                        <>
                            <h3>Seleccionar perfiles existentes</h3>

                            <p className="g4-texto-ayuda">
                                Podés seleccionar perfiles existentes o crear
                                nuevos sin salir de esta página.
                            </p>

                            {perfilesDisponibles.length === 0 ? (
                                <div className="g4-perfiles-vacio">
                                    <h3>Todavía no hay perfiles disponibles</h3>

                                    <p>
                                        Tu proyecto necesita al menos un perfil
                                        para recibir postulaciones.
                                    </p>

                                    <p>
                                        Podés crear uno completando el formulario
                                        que aparece a continuación.
                                    </p>
                                </div>
                            ) : (
                                <div className="g4-proyecto-perfiles-lista">
                                    {perfilesDisponibles.map((perfil) => (
                                        <label
                                            className="g4-check"
                                            key={perfil.id}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={formulario.perfiles.includes(
                                                    perfil.id
                                                )}
                                                onChange={() =>
                                                    alternarPerfil(perfil.id)
                                                }
                                            />

                                            <span className="g4-check-texto">
                                <strong>{perfil.nombre}</strong>

                                                {perfil.descripcion && (
                                                    <span>
                                        {perfil.descripcion}
                                    </span>
                                                )}
                            </span>
                                        </label>
                                    ))}
                                </div>
                            )}

                            <p className="g4-texto-ayuda">
                                Perfiles seleccionados:{" "}
                                <strong>{formulario.perfiles.length}</strong>
                            </p>


                        </>
                    )}
                </fieldset>

                {errorGuardar && (
                    <p role="alert" className="g4-proyecto-error">
                        {errorGuardar}
                    </p>
                )}

                <div className="g4-acciones">
                    <Link to="/mis-proyectos">Cancelar</Link>

                    <button
                        type="submit"
                        className="g4-proyecto-guardar"
                        disabled={ guardando }
                    >
                        {guardando
                            ? "Guardando..."
                            : editando
                                ? "Guardar cambios"
                                : "Crear proyecto"}
                    </button>
                </div>
            </form>

            {!editando && (
                <div className="g4-form">
                    <CrearPerfilProyecto
                        onCreado={registrarPerfilNuevo}
                    />
                </div>
            )}

            {editando && proyectoId && (
                <>
                    <PerfilesProyecto proyectoId={proyectoId} />

                    <div className="g4-form-seccion">
                        <h2>Avances del proyecto</h2>

                        <p className="g4-texto-ayuda">
                            Registrá nuevos hitos, actualizá los existentes
                            y administrá el progreso del proyecto desde
                            una pantalla independiente.
                        </p>

                        <Link
                            to={`/proyecto/hitos?id=${encodeURIComponent(proyectoId)}`}
                            className="g4-btn g4-btn-primary g4-btn-md"
                        >
                            Gestionar hitos
                        </Link>
                    </div>
                </>
            )}
        </div>
    );
}