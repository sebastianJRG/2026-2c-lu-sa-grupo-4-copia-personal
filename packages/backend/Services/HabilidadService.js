import { ConflictError } from "../errors/AppError.js";
import { Habilidad } from "../Models/habilidad.js";

export class HabilidadService {

    constructor(habilidadRepository) {
        this.habilidadRepository = habilidadRepository;
    }

    crear(request) {
        if (this.habilidadRepository.buscarPorCodigo(request.codigo)) {
            throw new ConflictError(`ya existe una habilidad con el codigo ${request.codigo}`);
        }

        const habilidad = new Habilidad(
            request.titulo,
            request.codigo,
            request.descripcion,
        );

        return this.habilidadRepository.crear(habilidad);
    }

    obtenerHabilidades() {
        return this.habilidadRepository.obtenerTodos();
    }
}
