import { ConflictError } from "../errors/AppError.js";
import { TipoColectivo } from "../Models/tipoColectivo.js";

export class TipoColectivoService {
    constructor(tipoColectivoRepository) {
        this.tipoColectivoRepository = tipoColectivoRepository;
    }

    crear(request) {
        const tipoColectivoAGuardar = request.nombre.toUpperCase();
        const existe = this.tipoColectivoRepository.obtenerTodos().some(tipoColectivo => tipoColectivo.nombre == tipoColectivoAGuardar);
        if (existe) {
            throw new ConflictError("tipoColectivo ya existe");
        }
        const nuevoTipoColectivo = new TipoColectivo(tipoColectivoAGuardar);
        return this.tipoColectivoRepository.crear(nuevoTipoColectivo);
    }

    obtenerTipoColectivos() {
        return this.tipoColectivoRepository.obtenerTodos();
    }

    buscarPorNombre(tipoColectivoBuscado) {
        const nombreAFiltrar = tipoColectivoBuscado.toUpperCase();
        
        const tipoColectivoEncontrado = this.tipoColectivoRepository.obtenerTodos().find(
            tipoColectivo => tipoColectivo.nombre.toUpperCase() === nombreAFiltrar
        );

        return tipoColectivoEncontrado || null; 
    }
}