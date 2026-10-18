import { Perfil } from "../Models/perfil.js";
import { NotFoundError } from "../errors/AppError.js";

export class PerfilService {

    constructor(perfilRepository, habilidadRepository, proyectoRepository, personaColaboradoraRepository) {
        this.perfilRepository = perfilRepository;
        this.habilidadRepository = habilidadRepository;
        this.proyectoRepository = proyectoRepository;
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

    async obtenerPorId(id) {
        const perfil = await this.perfilRepository.buscarPorId(id);

        if (!perfil) {
            throw new NotFoundError(`no existe el perfil con id ${id}`);
        }

        return perfil;
    }

    async actualizar(id, request) {
        const perfil = await this.perfilRepository.buscarPorId(id);

        if (!perfil) {
            throw new NotFoundError(`no existe el perfil con id ${id}`);
        }

        if (request.nombre !== undefined) {
            perfil.nombre = request.nombre;
        }

        if (request.descripcion !== undefined) {
            perfil.descripcion = request.descripcion;
        }

        if (request.unidadCompromiso !== undefined) {
            perfil.unidadCompromiso = request.unidadCompromiso;
        }

        if (request.cantidadHoras !== undefined) {
            perfil.cantidadHoras = request.cantidadHoras;
        }

        if (request.modalidadesColaboracion !== undefined) {
            perfil.modalidadesColaboracion = request.modalidadesColaboracion;
        }

        if (request.habilidadesRequeridas !== undefined) {
            perfil.habilidadesRequeridas = request.habilidadesRequeridas;
        }

        if (request.habilidadesOpcionales !== undefined) {
            perfil.habilidadesOpcionales = request.habilidadesOpcionales;
        }

        return await this.perfilRepository.actualizar(perfil);
    }

    async eliminar(id) {
        const perfil = await this.perfilRepository.buscarPorId(id);

        if (!perfil) {
            throw new NotFoundError(`no existe el perfil con id ${id}`);
        }

        if (perfil.proyecto) {
            const proyectoId = perfil.proyecto.id ?? perfil.proyecto;
            const proyecto = await this.proyectoRepository.buscarPorId(proyectoId);

            if (proyecto) {
                proyecto.perfiles = proyecto.perfiles.filter(
                    (perfilProyecto) => String(perfilProyecto.id ?? perfilProyecto) !== String(perfil.id)
                );
                await this.proyectoRepository.actualizar(proyecto);
            }
        }

        return await this.perfilRepository.eliminar(id);
    }

    async obtenerColaboradoresCompatibles(perfilId) {
        const perfil = await this.perfilRepository.buscarPorId(perfilId);
        if (!perfil) throw new NotFoundError(`no existe el perfil con id ${perfilId}`);

        const personasColaboradoras = await this.personaColaboradoraRepository.obtenerTodos();
        return personasColaboradoras.filter((persona) => persona.cumplePerfil(perfil));
    }
}
