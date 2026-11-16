import { Hito } from "../Models/hito.js";
import { NotFoundError } from "../errors/AppError.js";
import { idDeReferencia, verificarProyectoPropio } from "../utils/propiedad.js";

export class HitoService {

    constructor(hitoRepository, proyectoRepository) {
        this.hitoRepository = hitoRepository;
        this.proyectoRepository = proyectoRepository;
    }

    async crear(request, colectivoId) {
        const proyecto = await this.proyectoRepository.buscarPorId(request.proyectoId);

        if (!proyecto) {
            throw new NotFoundError(
                `no existe el proyecto con id ${request.proyectoId}`
            );
        }

        verificarProyectoPropio(proyecto, colectivoId);

        const hito = new Hito(
            request.fecha,
            request.porcentajeConcrecion,
            request.descripcion,
            proyecto
        );

        const hitoCreado = await this.hitoRepository.crear(hito);

        proyecto.agregarHito(hitoCreado);
        await this.proyectoRepository.actualizar(proyecto);

        return hitoCreado;
    }

    async obtenerHitos(proyectoId = null) {
        if (proyectoId) {
            return await this.hitoRepository.buscarPorFiltro({
                proyecto: proyectoId
            });
        }

        return await this.hitoRepository.obtenerTodos();
    }

    async obtenerPorId(id) {
        const hito = await this.hitoRepository.buscarPorId(id);

        if (!hito) {
            throw new NotFoundError(`no existe el hito con id ${id}`);
        }

        return hito;
    }

    async actualizar(id, request, colectivoId) {
        const hito = await this.hitoRepository.buscarPorId(id);

        if (!hito) {
            throw new NotFoundError(`no existe el hito con id ${id}`);
        }

        await this.proyectoPropioDelHito(hito, colectivoId);

        if (request.fecha !== undefined) {
            hito.fecha = request.fecha;
        }

        if (request.porcentajeConcrecion !== undefined) {
            hito.porcentajeConcrecion = request.porcentajeConcrecion;
        }

        if (request.descripcion !== undefined) {
            hito.descripcion = request.descripcion;
        }

        return await this.hitoRepository.actualizar(hito);
    }

    async eliminar(id, colectivoId) {
        const hito = await this.hitoRepository.buscarPorId(id);

        if (!hito) {
            throw new NotFoundError(`no existe el hito con id ${id}`);
        }

        const proyecto = await this.proyectoPropioDelHito(hito, colectivoId);

        proyecto.hitos = proyecto.hitos.filter(
            (hitoProyecto) => hitoProyecto.id !== hito.id
        );
        await this.proyectoRepository.actualizar(proyecto);

        return await this.hitoRepository.eliminar(id);
    }

    async proyectoPropioDelHito(hito, colectivoId) {
        const proyectoId = idDeReferencia(hito.proyecto);
        const proyecto = proyectoId ? await this.proyectoRepository.buscarPorId(proyectoId) : null;

        if (!proyecto) {
            throw new NotFoundError(`no existe el proyecto del hito con id ${hito.id}`);
        }

        verificarProyectoPropio(proyecto, colectivoId);

        return proyecto;
    }
}
