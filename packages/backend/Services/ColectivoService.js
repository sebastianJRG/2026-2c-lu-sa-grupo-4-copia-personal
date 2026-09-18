import { Colectivo } from "../Models/colectivo.js";
import { TipoColectivo } from "../Models/tipoColectivo.js";
import { Pais } from "../Models/pais.js";
import { Provincia } from "../Models/provincia.js";
import { NotFoundError } from "../errors/AppError.js";

export class ColectivoService {

    constructor(colectivoRepository, paisService, proviciaService, tipoColectivoService) {
        this.colectivoRepository = colectivoRepository;
        this.paisService = paisService;
        this.proviciaService = proviciaService;
        this.tipoColectivoService = tipoColectivoService;
    }

    crear(request) {

        const tipoColectivoExistente = this.tipoColectivoService.buscarPorNombre(request.tipoColectivo);
        
        if (!tipoColectivoExistente) {
            throw new NotFoundError(`El tipo de colectivo '${request.tipoColectivo}' no existe.`);
        }

        const paisExistente = this.paisService.buscarPorNombre(request.pais);
        if (!paisExistente) {
            throw new NotFoundError(`El país '${request.pais}' no existe.`);
        }

        const provinciaExistente = this.provinciaService.buscarPorNombre(request.provincia);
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

        return this.colectivoRepository.crear(colectivo);
    }

    obtenerColectivos() {
        return this.colectivoRepository.obtenerTodos();
    }
}
