import { Colectivo } from "../Models/colectivo.js";
import { NotFoundError } from "../errors/AppError.js";

export class ColectivoService {

    constructor(colectivoRepository, paisService, provinciaService, tipoColectivoService, postulacionRepository) {
        this.colectivoRepository = colectivoRepository;
        this.paisService = paisService;
        this.provinciaService = provinciaService;
        this.tipoColectivoService = tipoColectivoService;
        this.postulacionRepository = postulacionRepository;
    }

    async crear(request) {

        const tipoColectivoExistente = await this.tipoColectivoService.buscarPorNombre(request.tipoColectivo);
        
        if (!tipoColectivoExistente) {
            throw new NotFoundError(`El tipo de colectivo '${request.tipoColectivo}' no existe.`);
        }

        let paisExistente = null;
        if (request.pais) {
            paisExistente = await this.paisService.buscarPorNombre(request.pais);
            if (!paisExistente) {
                throw new NotFoundError(`El país '${request.pais}' no existe.`);
            }
        }

        let provinciaExistente = null;
        if (request.provincia) {
            provinciaExistente = await this.provinciaService.buscarPorNombre(request.provincia);
            if (!provinciaExistente) {
                throw new NotFoundError(`La provincia '${request.provincia}' no existe.`);
            }
        }

        const colectivo = new Colectivo(
            request.nombre,
            request.descripcion,
            tipoColectivoExistente,
            paisExistente,
            provinciaExistente,
            request.ciudad ?? null,
        );

        return await this.colectivoRepository.crear(colectivo);
    }

    async obtenerColectivos() {
        return await this.colectivoRepository.obtenerTodos();
    }

    async obtenerPostulaciones(id) {
        const colectivo = await this.colectivoRepository.buscarPorId(id);

        if (!colectivo) throw new NotFoundError(`No existe colectivo con id '${id}'`);

        // Extrae los IDs de los perfiles asociados a los proyectos del colectivo
        const proyectos = colectivo.proyectos || [];
        const perfilesIds = proyectos.flatMap(proyecto => 
            (proyecto.perfiles || []).map(perfil => perfil._id || perfil)
        );

        // Consulta al postulacionRepository filtrando directamente por los perfiles
        return await this.postulacionRepository.buscarPorFiltro({
            perfilId: { $in: perfilesIds }
        });
    }
}
