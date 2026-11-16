import { BadRequestError, NotFoundError } from "../errors/AppError.js";
import { Proyecto } from "../Models/proyecto.js";
import { EstadoPostulacion } from "../Models/estadoPostulacion.js";
import mongoose from "mongoose";
import { verificarPerfilPropio, verificarProyectoPropio } from "../utils/propiedad.js";

export class ProyectoService {
    constructor(proyectoRepository, colectivoRepository, perfilRepository, postulacionRepository) {
        this.proyectoRepository = proyectoRepository;
        this.colectivoRepository = colectivoRepository;
        this.perfilRepository = perfilRepository;
        this.postulacionRepository = postulacionRepository;
    }

    async crear(request, colectivoId) {
        const colectivo = await this.colectivoRepository.buscarPorId(colectivoId);
        if (!colectivo) throw new NotFoundError(`no existe el colectivo con id ${colectivoId}`);

        const perfiles = await Promise.all(
            request.perfiles.map(async id => {
                const perfil = await this.perfilRepository.buscarPorId(id);
                if (!perfil) throw new NotFoundError(`no existe el perfil con id ${id}`);
                if (perfil.proyectoId) throw new BadRequestError(`el perfil con id ${id} ya está asociado a otro proyecto`);
                verificarPerfilPropio(perfil, colectivoId);
                return perfil;
            }),
        );

        const proyecto = new Proyecto(
            request.titulo,
            request.descripcion,
            request.fechaAlta,
            request.fechaCierre,
            colectivo,
            perfiles,
            request.busquedaAbierta,
            request.busquedaAbiertaHasta ?? null,
            request.urlRepositorio ?? null,
            request.urlProduccion ?? null,
        );

        const proyectoCreado = await this.proyectoRepository.crear(proyecto);

        colectivo.proyectos.push(proyectoCreado);
        await this.colectivoRepository.actualizar(colectivo);

        for (const perfil of perfiles) {
            perfil.agregarProyecto(proyectoCreado);
            await this.perfilRepository.actualizar(perfil);
        }

        return proyectoCreado;
    }

    async obtenerProyectos(colectivoId = null) {
        if (colectivoId) {
            return await this.proyectoRepository.buscarPorFiltro({
                colectivo: colectivoId
            });
        }

        return await this.proyectoRepository.obtenerTodos();
    }

    async obtenerPorId(id) {
        const proyecto = await this.proyectoRepository.buscarPorId(id);

        if (!proyecto) {
            throw new NotFoundError(`no existe el proyecto con id ${id}`);
        }

        return proyecto;
    }


    async obtenerDetallePublico(id) {
        const proyecto = await this.obtenerPorId(id);

        const perfilesIds = proyecto.perfiles.map(perfil => perfil.id);

        const postulaciones = await this.postulacionRepository.modelo
            .find({
                perfilId: { $in: perfilesIds },
                estado: EstadoPostulacion.ACEPTADA
            })
            .populate({
                path: "personaColaboradoraId",
                select: "nombreFantasia nombre apellido"
            });

        const perfilesPublicos = proyecto.perfiles.map(perfil => {
            const aceptadas = postulaciones.filter(
                postulacion =>
                    String(postulacion.perfilId) === String(perfil.id)
            );

            const colaboradores = aceptadas.map(postulacion => {
                if (postulacion.esAnonima) {
                    return {
                        nombreVisible: "Colaboración anónima",
                        esAnonima: true
                    };
                }

                const persona = postulacion.personaColaboradoraId;

                const nombreVisible =
                    persona?.nombreFantasia ||
                    [persona?.nombre, persona?.apellido]
                        .filter(Boolean)
                        .join(" ") ||
                    "Persona colaboradora";

                return {
                    nombreVisible,
                    esAnonima: false
                };
            });

            return {
                perfil,
                limiteColaboraciones: perfil.limiteColaboraciones ?? null,
                colaboracionesAceptadas: aceptadas.length,
                colaboradores
            };
        });

        return { proyecto, perfilesPublicos };
    }


    async actualizar(id, request, colectivoId) {
        const proyecto = await this.proyectoRepository.buscarPorId(id);

        if (!proyecto) {
            throw new NotFoundError(`no existe el proyecto con id ${id}`);
        }

        verificarProyectoPropio(proyecto, colectivoId);

        if (proyecto.estaCerrado()) {
            throw new BadRequestError(
                "No se puede editar un proyecto cerrado"
            );
        }

        if (request.titulo !== undefined) {
            proyecto.titulo = request.titulo;
        }

        if (request.descripcion !== undefined) {
            proyecto.descripcion = request.descripcion;
        }

        if (request.busquedaAbierta !== undefined) {
            proyecto.busquedaAbierta = request.busquedaAbierta;
        }

        if (request.busquedaAbiertaHasta !== undefined) {
            proyecto.busquedaAbiertaHasta = request.busquedaAbiertaHasta;
        }

        if (!proyecto.busquedaAbierta) {
            proyecto.busquedaAbiertaHasta = null;
        }

        if (request.urlRepositorio !== undefined) {
            proyecto.urlRepositorio = request.urlRepositorio;
        }

        if (request.urlProduccion !== undefined) {
            proyecto.urlProduccion = request.urlProduccion;
        }

        return await this.proyectoRepository.actualizar(proyecto);
    }

    async cerrar(id, colectivoId) {
        const proyecto = await this.proyectoRepository.buscarPorId(id);

        if (!proyecto) {
            throw new NotFoundError(`no existe el proyecto con id: ${id}`);
        }

        verificarProyectoPropio(proyecto, colectivoId);

        proyecto.cerrar();

        return await this.proyectoRepository.actualizar(proyecto);
    }


    async agregarPerfil(idProyecto, idPerfil, colectivoId) {
        const proyecto = await this.proyectoRepository.buscarPorId(idProyecto);

        if (!proyecto) {
            throw new NotFoundError("No existe el proyecto.");
        }

        verificarProyectoPropio(proyecto, colectivoId);

        if (proyecto.estado === "CERRADO") {
            throw new BadRequestError(
                "No se pueden agregar perfiles a un proyecto cerrado."
            );
        }

        const perfil = await this.perfilRepository.buscarPorId(idPerfil);

        if (!perfil) {
            throw new NotFoundError("No existe el perfil.");
        }

        const yaAsociado = proyecto.perfiles.some(
            (p) => String(p.id) === String(idPerfil)
        );

        if (yaAsociado) {
            throw new BadRequestError(
                "El perfil ya pertenece a este proyecto."
            );
        }

        if (
            perfil.proyectoId &&
            String(perfil.proyectoId.id ?? perfil.proyectoId) !==
            String(idProyecto)
        ) {
            throw new BadRequestError(
                "Este perfil ya está asociado a otro proyecto."
            );
        }

        verificarPerfilPropio(perfil, colectivoId);

        proyecto.perfiles.push(perfil._id);

        await this.proyectoRepository.actualizar(proyecto);

        perfil.proyectoId = proyecto._id;
        await this.perfilRepository.actualizar(perfil);

        return this.proyectoRepository.buscarPorId(idProyecto);
    }

    async actualizarLimitePerfil(idProyecto, idPerfil, limite, colectivoId) {
        const proyecto = await this.proyectoRepository.buscarPorId(idProyecto);

        if (!proyecto) {
            throw new NotFoundError("No existe el proyecto.");
        }

        verificarProyectoPropio(proyecto, colectivoId);

        if (proyecto.estado === "CERRADO") {
            throw new BadRequestError(
                "No se pueden modificar perfiles de un proyecto cerrado."
            );
        }

        const asociado = proyecto.perfiles.some(
            (p) => String(p.id) === String(idPerfil)
        );

        if (!asociado) {
            throw new BadRequestError(
                "El perfil no pertenece a este proyecto."
            );
        }

        const perfil = await this.perfilRepository.buscarPorId(idPerfil);

        if (!perfil) {
            throw new NotFoundError("No existe el perfil.");
        }

        perfil.limiteColaboraciones = limite;

        await this.perfilRepository.actualizar(perfil);

        return perfil;
    }


    async contarPendientesPorProyecto(proyectos) {
        const contador = {};

        for (const proyecto of proyectos) {
            contador[proyecto.id] = 0;
        }

        const perfiles = proyectos.flatMap((proyecto) =>
            (proyecto.perfiles ?? []).map((perfil) => ({
                proyectoId: proyecto.id,
                perfilId: perfil.id,
            }))
        );

        if (perfiles.length === 0) {
            return contador;
        }

        const postulaciones = await this.postulacionRepository.modelo.aggregate([
            {
                $match: {
                    perfilId: {
                        $in: perfiles.map(
                            (perfil) =>
                                new mongoose.Types.ObjectId(perfil.perfilId)
                        ),
                    },
                    estado: "PENDIENTE",
                },
            },
            {
                $group: {
                    _id: "$perfilId",
                    cantidad: { $sum: 1 },
                },
            },
        ]);

        const cantidadesPorPerfil = new Map(
            postulaciones.map((resultado) => [
                String(resultado._id),
                resultado.cantidad,
            ])
        );

        for (const perfil of perfiles) {
            contador[perfil.proyectoId] +=
                cantidadesPorPerfil.get(String(perfil.perfilId)) ?? 0;
        }

        return contador;
    }

    async contarAceptadasPorPerfil(proyectos) {
        const perfilesIds = proyectos.flatMap((proyecto) =>
            (proyecto.perfiles ?? []).map((perfil) => new mongoose.Types.ObjectId(perfil.id))
        );

        if (perfilesIds.length === 0) {
            return {};
        }

        const resultados = await this.postulacionRepository.modelo.aggregate([
            { $match: { perfilId: { $in: perfilesIds }, estado: EstadoPostulacion.ACEPTADA } },
            { $group: { _id: "$perfilId", cantidad: { $sum: 1 } } },
        ]);

        return Object.fromEntries(
            resultados.map((resultado) => [String(resultado._id), resultado.cantidad])
        );
    }
}
