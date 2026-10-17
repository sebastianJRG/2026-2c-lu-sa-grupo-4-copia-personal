import { ConflictError } from "../errors/AppError.js";
import { Habilidad } from "../Models/habilidad.js";

export class HabilidadService {

    constructor(habilidadRepository) {
        this.habilidadRepository = habilidadRepository;
    }

    async crear(request) {
        if (await this.habilidadRepository.buscarPorCodigo(request.codigo)) {
            throw new ConflictError(`ya existe una habilidad con el codigo ${request.codigo}`);
        }

        const habilidad = new Habilidad(
            request.titulo,
            request.codigo,
            request.descripcion,
        );

        return await this.habilidadRepository.crear(habilidad);
    }

    async obtenerHabilidades() {
        return await this.habilidadRepository.obtenerTodos();
    }
}
