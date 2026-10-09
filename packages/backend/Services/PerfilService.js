import { Perfil } from "../Models/perfil.js";
import { NotFoundError } from "../errors/AppError.js";

export class PerfilService {

    constructor(perfilRepository, habilidadRepository) {
        this.perfilRepository = perfilRepository;
        this.habilidadRepository = habilidadRepository;
    }

    crear(request) {

        const habilidadesRequeridas = request.habilidadesRequeridas.map((id) => {
            const habilidad = this.habilidadRepository.buscarPorId(id);
            if (!habilidad) throw new NotFoundError(`no existe la habilidad con id ${id}`);
            return habilidad;
        });

        const habilidadesOpcionales = request.habilidadesOpcionales.map((id) => {
            const habilidad = this.habilidadRepository.buscarPorId(id);
            if (!habilidad) throw new NotFoundError(`no existe la habilidad con id ${id}`);
            return habilidad;
        });

        const perfil = new Perfil(
            request.nombre,
            request.descripcion,
            request.unidadCompromiso,
            request.cantidadHoras,
            request.modalidadesColaboracion,
            habilidadesRequeridas,
            habilidadesOpcionales
        );

        return this.perfilRepository.crear(perfil);
    }

    obtenerPerfiles() {
        return this.perfilRepository.obtenerTodos();
    }
}