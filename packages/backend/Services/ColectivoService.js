import { Colectivo } from "../Models/colectivo.js";
import { EstadoPostulacion } from "../Models/estadoPostulacion.js";
import { ConflictError, NotFoundError } from "../errors/AppError.js";
import { OrigenBaja } from "../Models/origenBaja.js";

export class ColectivoService {

    constructor(colectivoRepository, 
        paisService, 
        provinciaService, 
        tipoColectivoService, 
        postulacionRepository, 
        personaColaboradoraRepository) {
        this.colectivoRepository = colectivoRepository;
        this.paisService = paisService;
        this.provinciaService = provinciaService;
        this.tipoColectivoService = tipoColectivoService;
        this.postulacionRepository = postulacionRepository;
        this.personaColaboradoraRepository = personaColaboradoraRepository;
    }

    async crear(request) {

        const tipoColectivoExistente = await this.tipoColectivoService.buscarPorNombre(request.tipoColectivo);
        
        if (!tipoColectivoExistente) {
            throw new NotFoundError(`El tipo de colectivo '${request.tipoColectivo}' no existe.`);
        }

        const paisExistente = await this.paisService.buscarPorNombre(request.pais);
        if (!paisExistente) {
            throw new NotFoundError(`El país '${request.pais}' no existe.`);
        }

        const provinciaExistente = await this.provinciaService.buscarPorNombre(request.provincia);
        if (!provinciaExistente) {
            throw new NotFoundError(`La provincia '${request.provincia}' no existe.`);
        }

        const colectivo = new Colectivo(
            request.nombre,
            request.descripcion,
            tipoColectivoExistente,
            paisExistente,
            provinciaExistente,
            request.ciudad,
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

    async desanotarColaborador(request) {

        const colaborador = await this.personaColaboradoraRepository.buscarPorId(request.personaColaboradoraId);
        if (!colaborador) throw new NotFoundError(`No existe colaborador con id '${request.personaColaboradoraId}'`);

        const postulacion = await this.postulacionRepository.buscarPorId(request.postulacionId);
        if (!postulacion) throw new NotFoundError(`No existe postulacion con id '${request.postulacionId}'`);

        if (!postulacion.personaColaboradoraId || String(postulacion.personaColaboradoraId) !== String(request.personaColaboradoraId))
            throw new NotFoundError("No se encontró al colaborador en la postulación seleccionada")

        if (postulacion.estado !== EstadoPostulacion.ACEPTADA) 
            throw new ConflictError("Para dar de baja a un colaborador de un proyecto, el estado de su postulacion debe ser ACEPTADA")

        postulacion.estado = EstadoPostulacion.BAJA;
        postulacion.fechaBaja = new Date();
        postulacion.origenBaja = OrigenBaja.COLECTIVO;

        return await this.postulacionRepository.actualizar(postulacion);
    }
}
