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

    obtenerPorId(id) {
        const perfil = this.perfilRepository.buscarPorId(Number(id));

        if (!perfil) {
            throw new NotFoundError(`no existe el perfil con id ${id}`);
        }

        return perfil;
    }

    actualizar(id, request) {
        const perfil = this.perfilRepository.buscarPorId(Number(id));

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

        return this.perfilRepository.actualizar(perfil);
    }

    eliminar(id) {
        const perfil = this.perfilRepository.buscarPorId(Number(id));

        if (!perfil) {
            throw new NotFoundError(`no existe el perfil con id ${id}`);
        }

        const proyecto = perfil.proyecto;

        proyecto.perfiles = proyecto.perfiles.filter(
            (perfilProyecto) => perfilProyecto.id !== perfil.id
        );

        return this.perfilRepository.eliminar(Number(id));
    }
}