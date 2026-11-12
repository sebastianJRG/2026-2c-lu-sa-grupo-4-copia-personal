import { BadRequestError, NotFoundError } from "../errors/AppError.js";
import { Proyecto } from "../Models/proyecto.js";

export class ProyectoService {
    constructor(proyectoRepository, colectivoRepository, perfilRepository) {
        this.proyectoRepository = proyectoRepository;
        this.colectivoRepository = colectivoRepository;
        this.perfilRepository = perfilRepository;
    }

    async crear(request) {
        const colectivo = await this.colectivoRepository.buscarPorId(request.colectivoId);
        if (!colectivo) throw new NotFoundError(`no existe el colectivo con id ${request.colectivoId}`);

        const perfiles = await Promise.all(
            request.perfiles.map(async id => {
                const perfil = await this.perfilRepository.buscarPorId(id);
                if (!perfil) throw new NotFoundError(`no existe el perfil con id ${id}`);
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

    async actualizar(id, request) {
        const proyecto = await this.proyectoRepository.buscarPorId(id);

        if (!proyecto) {
            throw new NotFoundError(`no existe el proyecto con id ${id}`);
        }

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

        return await this.proyectoRepository.actualizar(proyecto);
    }

    async cerrar(id) {
        const proyecto = await this.proyectoRepository.buscarPorId(id);

        if (!proyecto) {
            throw new NotFoundError(`no existe el proyecto con id: ${id}`);
        }

        proyecto.cerrar();

        return await this.proyectoRepository.actualizar(proyecto);
    }
}
