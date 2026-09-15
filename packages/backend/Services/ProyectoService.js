import { NotFoundError } from "../errors/AppError.js";
import { Proyecto } from "../Models/proyecto.js";

export class ProyectoService {

    constructor(proyectoRepository, colectivoRepository, habilidadRepository) {
        this.proyectoRepository = proyectoRepository;
        this.colectivoRepository = colectivoRepository;
        this.habilidadRepository = habilidadRepository;
    }

    crear(request) {
        const colectivo = this.colectivoRepository.buscarPorId(request.colectivoId);
        if (!colectivo) throw new NotFoundError(`no existe el colectivo con id ${request.colectivoId}`);

        const habilidadesRequeridas = request.habilidadesRequeridasIds.map((id) => {
            const habilidad = this.habilidadRepository.buscarPorId(id);
            if (!habilidad) throw new NotFoundError(`no existe la habilidad con id ${id}`);
            return habilidad;
        });

        const proyecto = new Proyecto(
            request.titulo,
            request.descripcion,
            request.unidadCompromiso,
            request.cantidadHoras,
            request.modalidadesColaboracion,
            request.fechaAlta,
            request.fechaCierre,
            colectivo,
            habilidadesRequeridas,
        );

        colectivo.proyectos.push(proyecto);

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
