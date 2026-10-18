import { Perfil } from "../Models/perfil.js";
import { NotFoundError } from "../errors/AppError.js";

export class PerfilService {

    constructor(perfilRepository, habilidadRepository, personaColaboradoraRepository) {
        this.perfilRepository = perfilRepository;
        this.habilidadRepository = habilidadRepository;
        this.personaColaboradoraRepository = personaColaboradoraRepository;
    }

    async crear(request) {

        const habilidadesRequeridas = await Promise.all(request.habilidadesRequeridas.map(async (id) => {
            const habilidad = await this.habilidadRepository.buscarPorId(id);
            if (!habilidad) throw new NotFoundError(`no existe la habilidad con id ${id}`);
            return habilidad;
        }));

        const habilidadesOpcionales = await Promise.all(request.habilidadesOpcionales.map(async (id) => {
            const habilidad = await this.habilidadRepository.buscarPorId(id);
            if (!habilidad) throw new NotFoundError(`no existe la habilidad con id ${id}`);
            return habilidad;
        }));

        const perfil = new Perfil(
            request.nombre,
            request.descripcion,
            request.unidadCompromiso,
            request.cantidadHoras,
            request.modalidadesColaboracion,
            habilidadesRequeridas,
            habilidadesOpcionales
        );

        return await this.perfilRepository.crear(perfil);
    }

    async obtenerPerfiles() {
        return await this.perfilRepository.obtenerTodos();
    }

    async obtenerColaboradoresCompatibles(perfilId) {
        const perfil = await this.perfilRepository.buscarPorId(perfilId);
        if (!perfil) throw new NotFoundError(`no existe el perfil con id ${perfilId}`);

        const personasColaboradoras = await this.personaColaboradoraRepository.obtenerTodos();
        return personasColaboradoras.filter((persona) => persona.cumplePerfil(perfil));
    }
}
