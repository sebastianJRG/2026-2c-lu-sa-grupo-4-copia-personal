import { CrearProyectoRequest } from "../Dto/crearProyectoRequest.js";
import { ActualizarProyectoRequest } from "../Dto/actualizarProyectoRequest.js";

export class ProyectoController {
    constructor(proyectoService) {
        this.proyectoService = proyectoService;
    }

    crearProyecto = async (req, res, next) => {
        console.log("BODY RECIBIDO:", req.body);

        let proyecto;
        try {
            proyecto = new CrearProyectoRequest(req.body ?? {});

            const proyectoCreado = await this.proyectoService.crear(proyecto);

            return res.status(201).json({
                id: proyectoCreado.id,
                titulo: proyectoCreado.titulo,
                descripcion: proyectoCreado.descripcion,
                estado: proyectoCreado.estado,
                fechaAlta: proyectoCreado.fechaAlta,
                fechaCierre: proyectoCreado.fechaCierre,
                colectivo: { id: proyectoCreado.colectivo.id, nombre: proyectoCreado.colectivo.nombre },
                perfiles: proyectoCreado.perfiles.map(perfil => ({
                    id: perfil.id,
                    nombre: perfil.nombre,
                    descripcion: perfil.descripcion,
                    unidadCompromiso: perfil.unidadCompromiso,
                    cantidadHoras: perfil.cantidadHoras,
                    modalidadesColaboracion: perfil.modalidadesColaboracion,
                    habilidadesRequeridas: perfil.habilidadesRequeridas.map(habilidad => ({
                        id: habilidad.id,
                        titulo: habilidad.titulo,
                        codigo: habilidad.codigo,
                    })),
                    habilidadesOpcionales: perfil.habilidadesOpcionales.map(habilidad => ({
                        id: habilidad.id,
                        titulo: habilidad.titulo,
                        codigo: habilidad.codigo,
                    })),
                })),
                busquedaAbierta: proyectoCreado.busquedaAbierta,
                busquedaAbiertaHasta: proyectoCreado.busquedaAbiertaHasta,
            });
        } catch (error) {
            return next(error);
        }
    };

    obtenerProyectos = async (req, res, next) => {
        try {
            const proyectos = await this.proyectoService.obtenerProyectos(
                req.query.colectivoId
            );

            const data = proyectos.map(proyecto => ({
                id: proyecto.id,
                titulo: proyecto.titulo,
                descripcion: proyecto.descripcion,
                estado: proyecto.estado,
                fechaAlta: proyecto.fechaAlta,
                fechaCierre: proyecto.fechaCierre,
                colectivo: { id: proyecto.colectivo.id, nombre: proyecto.colectivo.nombre },
                perfiles: proyecto.perfiles.map(perfil => ({
                    id: perfil.id,
                    nombre: perfil.nombre,
                    descripcion: perfil.descripcion,
                    unidadCompromiso: perfil.unidadCompromiso,
                    cantidadHoras: perfil.cantidadHoras,
                    modalidadesColaboracion: perfil.modalidadesColaboracion,
                    habilidadesRequeridas: perfil.habilidadesRequeridas.map(habilidad => ({
                        id: habilidad.id,
                        titulo: habilidad.titulo,
                        codigo: habilidad.codigo,
                    })),
                    habilidadesOpcionales: perfil.habilidadesOpcionales.map(habilidad => ({
                        id: habilidad.id,
                        titulo: habilidad.titulo,
                        codigo: habilidad.codigo,
                    })),
                })),
                busquedaAbierta: proyecto.busquedaAbierta,
                busquedaAbiertaHasta: proyecto.busquedaAbiertaHasta,
            }));

            return res.status(200).json({ data });
        } catch (error) {
            return next(error);
        }
    };

    obtenerProyectoPorId = async (req, res, next) => {
        try {
            const proyecto = await this.proyectoService.obtenerPorId(
                req.params.id
            );

            return res.status(200).json({
                id: proyecto.id,
                titulo: proyecto.titulo,
                descripcion: proyecto.descripcion,
                estado: proyecto.estado,
                fechaAlta: proyecto.fechaAlta,
                fechaCierre: proyecto.fechaCierre,
                colectivo: {
                    id: proyecto.colectivo.id,
                    nombre: proyecto.colectivo.nombre
                },
                perfiles: proyecto.perfiles.map(perfil => ({
                    id: perfil.id,
                    nombre: perfil.nombre,
                    descripcion: perfil.descripcion,
                    unidadCompromiso: perfil.unidadCompromiso,
                    cantidadHoras: perfil.cantidadHoras,
                    modalidadesColaboracion: perfil.modalidadesColaboracion,
                    habilidadesRequeridas: perfil.habilidadesRequeridas.map(
                        habilidad => ({
                            id: habilidad.id,
                            titulo: habilidad.titulo,
                            codigo: habilidad.codigo
                        })
                    ),
                    habilidadesOpcionales: perfil.habilidadesOpcionales.map(
                        habilidad => ({
                            id: habilidad.id,
                            titulo: habilidad.titulo,
                            codigo: habilidad.codigo
                        })
                    )
                })),
                hitos: proyecto.hitos.map(hito => ({
                    id: hito.id,
                    fecha: hito.fecha,
                    porcentajeConcrecion: hito.porcentajeConcrecion,
                    descripcion: hito.descripcion
                })),
                busquedaAbierta: proyecto.busquedaAbierta,
                busquedaAbiertaHasta: proyecto.busquedaAbiertaHasta
            });
        } catch (error) {
            return next(error);
        }
    };


    obtenerProyectoPorId = async (req, res, next) => {
        try {
            const { proyecto, perfilesPublicos } =
                await this.proyectoService.obtenerDetallePublico(
                    req.params.id
                );

            return res.status(200).json({
                id: proyecto.id,
                titulo: proyecto.titulo,
                descripcion: proyecto.descripcion,
                estado: proyecto.estado,
                fechaAlta: proyecto.fechaAlta,
                fechaCierre: proyecto.fechaCierre,
                colectivo: {
                    id: proyecto.colectivo.id,
                    nombre: proyecto.colectivo.nombre
                },
                perfiles: perfilesPublicos.map(item => ({
                    id: item.perfil.id,
                    nombre: item.perfil.nombre,
                    descripcion: item.perfil.descripcion,
                    unidadCompromiso: item.perfil.unidadCompromiso,
                    cantidadHoras: item.perfil.cantidadHoras,
                    modalidadesColaboracion:
                    item.perfil.modalidadesColaboracion,
                    habilidadesRequeridas:
                        item.perfil.habilidadesRequeridas.map(habilidad => ({
                            id: habilidad.id,
                            titulo: habilidad.titulo,
                            codigo: habilidad.codigo
                        })),
                    habilidadesOpcionales:
                        item.perfil.habilidadesOpcionales.map(habilidad => ({
                            id: habilidad.id,
                            titulo: habilidad.titulo,
                            codigo: habilidad.codigo
                        })),
                    limiteColaboraciones: item.limiteColaboraciones,
                    colaboracionesAceptadas: item.colaboracionesAceptadas,
                    colaboradores: item.colaboradores
                })),
                hitos: (proyecto.hitos ?? []).map(hito => ({
                    id: hito.id,
                    fecha: hito.fecha,
                    porcentajeConcrecion: hito.porcentajeConcrecion,
                    descripcion: hito.descripcion
                })),
                busquedaAbierta: proyecto.busquedaAbierta,
                busquedaAbiertaHasta: proyecto.busquedaAbiertaHasta
            });
        } catch (error) {
            return next(error);
        }
    };


    actualizarProyecto = async (req, res, next) => {
        try {
            const request = new ActualizarProyectoRequest(req.body);

            const proyecto = await this.proyectoService.actualizar(
                req.params.id,
                request
            );

            return res.status(200).json({
                id: proyecto.id,
                titulo: proyecto.titulo,
                descripcion: proyecto.descripcion,
                estado: proyecto.estado,
                fechaAlta: proyecto.fechaAlta,
                fechaCierre: proyecto.fechaCierre,
                colectivo: {
                    id: proyecto.colectivo.id,
                    nombre: proyecto.colectivo.nombre
                },
                perfiles: proyecto.perfiles.map(perfil => ({
                    id: perfil.id,
                    nombre: perfil.nombre
                })),
                busquedaAbierta: proyecto.busquedaAbierta,
                busquedaAbiertaHasta: proyecto.busquedaAbiertaHasta
            });
        } catch (error) {
            return next(error);
        }
    };

    cerrarProyecto = async (req, res, next) => {
        try {
            const proyectoCerrado = await this.proyectoService.cerrar(req.params.id);

            return res.status(200).json({
                id: proyectoCerrado.id,
                titulo: proyectoCerrado.titulo,
                estado: proyectoCerrado.estado,
                fechaCierre: proyectoCerrado.fechaCierre,
            });
        } catch (error) {
            return next(error);
        }
    };


    agregarPerfil = async (req, res, next) => {
        try {
            const { perfilId } = req.body ?? {};

            if (typeof perfilId !== "string" || !perfilId.trim()) {
                return res.status(400).json({
                    message: "perfilId es obligatorio.",
                });
            }

            const proyecto = await this.proyectoService.agregarPerfil(
                req.params.id,
                perfilId
            );

            return res.status(200).json({
                id: proyecto.id,
                perfiles: proyecto.perfiles.map((perfil) => ({
                    id: perfil.id,
                    nombre: perfil.nombre,
                    limiteColaboraciones: perfil.limiteColaboraciones ?? null,
                })),
            });
        } catch (error) {
            next(error);
        }
    };

    actualizarLimitePerfil = async (req, res, next) => {
        try {
            const { limiteColaboraciones } = req.body ?? {};

            const valido =
                limiteColaboraciones === null ||
                (Number.isInteger(limiteColaboraciones) &&
                    limiteColaboraciones >= 1);

            if (!valido) {
                return res.status(400).json({
                    message:
                        "El límite debe ser un entero positivo o null.",
                });
            }

            const perfil = await this.proyectoService.actualizarLimitePerfil(
                req.params.id,
                req.params.perfilId,
                limiteColaboraciones
            );

            return res.status(200).json({
                id: perfil.id,
                nombre: perfil.nombre,
                limiteColaboraciones: perfil.limiteColaboraciones ?? null,
            });
        } catch (error) {
            next(error);
        }
    };

}
