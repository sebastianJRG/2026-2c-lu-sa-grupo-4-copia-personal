import { Perfil } from "../Models/perfil.js";
import { NotFoundError } from "../errors/AppError.js";
import { idDeReferencia, verificarPerfilPropio } from "../utils/propiedad.js";

export class PerfilService {
    constructor(perfilRepository, habilidadRepository, proyectoRepository, personaColaboradoraRepository) {
        this.perfilRepository = perfilRepository;
        this.habilidadRepository = habilidadRepository;
        this.proyectoRepository = proyectoRepository;
        this.personaColaboradoraRepository = personaColaboradoraRepository;
    }

    async crear(request, colectivoId) {
        const habilidadesRequeridas = await Promise.all(
            request.habilidadesRequeridas.map(async id => {
                const habilidad = await this.habilidadRepository.buscarPorId(id);
                if (!habilidad) throw new NotFoundError(`no existe la habilidad con id ${id}`);
                return habilidad;
            }),
        );

        const habilidadesOpcionales = await Promise.all(
            request.habilidadesOpcionales.map(async id => {
                const habilidad = await this.habilidadRepository.buscarPorId(id);
                if (!habilidad) throw new NotFoundError(`no existe la habilidad con id ${id}`);
                return habilidad;
            }),
        );

        const perfil = new Perfil(
            request.nombre,
            request.descripcion,
            request.unidadCompromiso,
            request.cantidadHoras,
            request.modalidadesColaboracion,
            habilidadesRequeridas,
            habilidadesOpcionales,
            request.limiteColaboraciones ?? null,
        );
        perfil.colectivo = colectivoId;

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

    async actualizar(id, request, colectivoId) {
        const perfil = await this.perfilRepository.buscarPorId(id);

        if (!perfil) {
            throw new NotFoundError(`no existe el perfil con id ${id}`);
        }

        await this.verificarPropiedad(perfil, colectivoId);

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

    async eliminar(id, colectivoId) {
        const perfil = await this.perfilRepository.buscarPorId(id);

        if (!perfil) {
            throw new NotFoundError(`no existe el perfil con id ${id}`);
        }

        await this.verificarPropiedad(perfil, colectivoId);

        await this.proyectoRepository.modelo.updateMany({ perfiles: id }, { $pull: { perfiles: id } });

        return await this.perfilRepository.eliminar(id);
    }

    async verificarPropiedad(perfil, colectivoId) {
        const proyecto = !perfil.colectivo && perfil.proyectoId
            ? await this.proyectoRepository.buscarPorId(idDeReferencia(perfil.proyectoId))
            : null;

        verificarPerfilPropio(perfil, colectivoId, proyecto);
    }

    async obtenerColaboradoresCompatibles(perfilId) {
        const perfil = await this.perfilRepository.buscarPorId(perfilId);
        if (!perfil) throw new NotFoundError(`no existe el perfil con id ${perfilId}`);

        const personasColaboradoras = await this.personaColaboradoraRepository.obtenerTodos();
        return personasColaboradoras.filter(persona => persona.cumplePerfil(perfil));
    }
}
