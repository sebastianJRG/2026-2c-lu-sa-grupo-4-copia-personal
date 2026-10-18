import { Hito } from "../Models/hito.js";
import { NotFoundError } from "../errors/AppError.js";

export class HitoService {

    constructor(hitoRepository, proyectoRepository) {
        this.hitoRepository = hitoRepository;
        this.proyectoRepository = proyectoRepository;
    }

    crear(request) {
        const proyecto = this.proyectoRepository.buscarPorId(request.proyectoId);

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

        const hitoCreado = this.hitoRepository.crear(hito);

        proyecto.agregarHito(hitoCreado);

        return hitoCreado;
    }

    obtenerHitos() {
        return this.hitoRepository.obtenerTodos();
    }

    obtenerPorId(id) {
        const hito = this.hitoRepository.buscarPorId(Number(id));

        if (!hito) {
            throw new NotFoundError(`no existe el hito con id ${id}`);
        }

        return hito;
    }

    actualizar(id, request) {
        const hito = this.hitoRepository.buscarPorId(Number(id));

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

        return this.hitoRepository.actualizar(hito);
    }

    eliminar(id) {
        const hito = this.hitoRepository.buscarPorId(Number(id));

        if (!hito) {
            throw new NotFoundError(`no existe el hito con id ${id}`);
        }

        const proyecto = hito.proyecto;

        proyecto.hitos = proyecto.hitos.filter(
            (hitoProyecto) => hitoProyecto.id !== hito.id
        );

        return this.hitoRepository.eliminar(Number(id));
    }
}