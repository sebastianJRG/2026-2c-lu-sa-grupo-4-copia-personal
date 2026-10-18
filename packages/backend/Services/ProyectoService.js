import { NotFoundError } from "../errors/AppError.js";
import { Proyecto } from "../Models/proyecto.js";

export class ProyectoService {

    constructor(proyectoRepository, colectivoRepository, perfilRepository) {
        this.proyectoRepository = proyectoRepository;
        this.colectivoRepository = colectivoRepository;
        this.perfilRepository = perfilRepository;
    }

    crear(request) {
        const colectivo = this.colectivoRepository.buscarPorId(request.colectivoId);
        if (!colectivo) throw new NotFoundError(`no existe el colectivo con id ${request.colectivoId}`);

        const perfiles = request.perfiles.map((id) => {
            const perfil = this.perfilRepository.buscarPorId(id);
            if (!perfil) throw new NotFoundError(`no existe el perfil con id ${id}`);
            return perfil;
        });

        const proyecto = new Proyecto(
            request.titulo,
            request.descripcion,
            request.fechaAlta,
            request.fechaCierre,
            colectivo,
            perfiles
        );

        colectivo.proyectos.push(proyecto);
        perfiles.forEach((perfil) => {
            perfil.agregarProyecto(proyecto);
        })
        return this.proyectoRepository.crear(proyecto);
    }

    obtenerProyectos() {
        return this.proyectoRepository.obtenerTodos();
    }

    cerrar(id) {
        const proyecto = this.proyectoRepository.buscarPorId(Number(id));

        if(!proyecto) {
            throw new NotFoundError(`no existe el proyecto con id: ${id}`);
        }

        proyecto.cerrar();

        return proyecto;
    }
}
