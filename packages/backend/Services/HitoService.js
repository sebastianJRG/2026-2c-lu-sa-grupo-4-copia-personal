import { Hito } from "../Models/hito.js";
import { NotFoundError } from "../errors/AppError.js";

export class HitoService {

    constructor(hitoRepository, proyectoRepository) {
        this.hitoRepository = hitoRepository;
        this.proyectoRepository = proyectoRepository;
    }

    async crear(request) {
        const proyecto = await this.proyectoRepository.buscarPorId(request.proyectoId);

        if (!proyecto) {
            throw new NotFoundError(
                `no existe el proyecto con id ${request.proyectoId}`
            );
        }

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

    async actualizar(id, request) {
        const hito = await this.hitoRepository.buscarPorId(id);

        if (!hito) {
            throw new NotFoundError(`no existe el hito con id ${id}`);
        }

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

    async eliminar(id) {
        const hito = await this.hitoRepository.buscarPorId(id);

        if (!hito) {
            throw new NotFoundError(`no existe el hito con id ${id}`);
        }

        const proyecto = await this.proyectoRepository.buscarPorId(hito.proyecto.id);

        if (proyecto) {
            proyecto.hitos = proyecto.hitos.filter(
                (hitoProyecto) => hitoProyecto.id !== hito.id
            );
            await this.proyectoRepository.actualizar(proyecto);
        }

        return await this.hitoRepository.eliminar(id);
    }
}
